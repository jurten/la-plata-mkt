import { expect, test, type Page } from '@playwright/test';

// One role, one look: the inner pages share title, margin, image corner and effects.
const pages = ['/trabajos/', '/trabajos/brios-veterinaria/', '/trabajos/laumann-asociados/', '/nosotros/', '/contacto/', '/privacidad/', '/no-existe/'];
const scrollable = ['/trabajos/', '/trabajos/brios-veterinaria/', '/nosotros/'];

test.beforeEach(async ({ page }) => {
  await page.route(/hubspot|hs-scripts|hs-analytics|hs-banner|hscollectedforms/, route => route.abort());
});

const centre = (page: Page, selector: string) => page.locator(selector).first().evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));

for (const viewport of [{ width: 1366, height: 650 }, { width: 1920, height: 757 }, { width: 390, height: 844 }]) {
  test(`las páginas internas comparten título, margen y esquinas a ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const titles = new Set<string>(), blocks = new Set<string>(), corners = new Set<string>();
    for (const path of pages) {
      await page.goto(path);
      const found = await page.evaluate(() => {
        const look = (el: Element) => { const s = getComputedStyle(el); return [s.fontFamily, s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing].join(); };
        const title = document.querySelector('main h1')!;
        return {
          title: `${look(title)} x${Math.round(title.getBoundingClientRect().left)}`,
          visible: title.getBoundingClientRect().bottom < innerHeight,
          blocks: [...document.querySelectorAll('main .block-title')].map(look),
          corners: [...document.querySelectorAll('main :is(img:not([data-work-puzzle-piece], .about-value__still), video)')].map(el => getComputedStyle(el).borderRadius),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      titles.add(found.title);
      found.blocks.forEach(look => blocks.add(look));
      found.corners.forEach(corner => corners.add(corner));
      expect(found.visible, path).toBe(true);
      expect(found.overflow, path).toBeLessThanOrEqual(0);
    }
    expect([...titles]).toHaveLength(1);
    expect([...blocks]).toHaveLength(1);
    expect([...corners]).toEqual(['4px']);
  });
}

for (const viewport of [{ width: 1366, height: 650 }, { width: 1920, height: 757 }]) {
  test(`cada apertura entra en la ventana a ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/trabajos/');
    for (const name of await page.locator('.work-project-caption').all()) await expect(name).toBeInViewport({ ratio: 1 });
    await page.goto('/nosotros/');
    for (const value of await page.locator('.about-value').all()) await expect(value).toBeInViewport({ ratio: .99 });
  });
}

test('los enlaces del pie llegan a una sección que existe', async ({ page }) => {
  for (const path of ['/trabajos/', '/en/work/']) {
    await page.goto(path);
    const links = await page.locator('footer nav a').evaluateAll(items => items.map(item => item.getAttribute('href')!));
    expect(links).toHaveLength(7);
    for (const href of links) {
      const [target, id] = href.split('#');
      const response = await page.request.get(target);
      expect(response.status(), href).toBe(200);
      if (id) expect(await response.text(), href).toContain(`id="${id}"`);
    }
  }
});

for (const path of scrollable) {
  test(`las imágenes se curvan solo mientras ${path} se mueve`, async ({ page }) => {
    await page.goto(path);
    const image = path === '/nosotros/' ? '.about-person img' : path === '/trabajos/' ? '.work-project-image img' : '.work-piece img';
    const bent = page.locator('[data-lens-bent]');
    await centre(page, image);
    await expect(page.locator('.image-lens-canvas')).toHaveCount(1);
    await expect(bent).toHaveCount(0);
    await page.waitForTimeout(700);
    await page.mouse.move(700, 400);
    // The marks last only while moving, so they are recorded as they happen.
    await page.evaluate(() => new MutationObserver(() => {
      const canvas = document.querySelector<HTMLElement>('.image-lens-canvas')!;
      if (document.querySelector('[data-lens-bent]') && !canvas.hidden) document.documentElement.dataset.sawBend = '';
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-lens-bent', 'hidden'] }));
    await page.mouse.wheel(0, path === '/trabajos/' ? 160 : -160);
    await expect(page.locator('html')).toHaveAttribute('data-saw-bend', '');
    await expect(bent).toHaveCount(0);
    await expect(page.locator('.image-lens-canvas')).toBeHidden();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => { delete document.documentElement.dataset.sawBend; });
    await page.mouse.wheel(0, 160);
    await page.waitForTimeout(400);
    await expect(page.locator('html')).not.toHaveAttribute('data-saw-bend');
    // Losing the GPU context leaves the ordinary images.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.locator('.image-lens-canvas').dispatchEvent('webglcontextlost');
    await page.mouse.wheel(0, -160);
    await page.waitForTimeout(400);
    await expect(page.locator('html')).not.toHaveAttribute('data-saw-bend');
  });
}

for (const path of scrollable) {
  test(`en una pantalla táctil las imágenes de ${path} siguen al dedo sin redibujarse`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.route(/hubspot|hs-scripts|hs-analytics|hs-banner|hscollectedforms/, route => route.abort());
    await page.goto(path);
    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
    await centre(page, '[data-lens-image]');
    await page.waitForTimeout(700);
    await page.evaluate(() => new MutationObserver(() => {
      if (document.querySelector('[data-lens-bent]')) document.documentElement.dataset.sawBend = '';
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-lens-bent'] }));
    const start = await page.evaluate(() => scrollY);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 600 }] });
    for (let y = 580; y >= 300; y -= 20) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y }] });
      await page.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start + 150);
    await expect(page.locator('html')).not.toHaveAttribute('data-saw-bend');
    await expect(page.locator('.image-lens-canvas')).toHaveCount(0);
    await context.close();
  });
}

for (const viewport of [{ width: 1366, height: 650 }, { width: 1920, height: 757 }]) {
  test(`las piezas de Brios entran en la ventana y no mueven la página al elegir a ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/trabajos/brios-veterinaria/');
    const section = page.locator('#alcance');
    const shown = section.locator('figure:visible');
    await section.evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }));
    const size = () => section.evaluate(el => [el.getBoundingClientRect().height, document.documentElement.scrollHeight, scrollY].map(Math.round));
    const before = await size();
    expect(before[0]).toBeLessThanOrEqual(viewport.height);
    for (const [index, name] of ['Servicios y atención a domicilio', 'Urgencias 24 h', 'Galería de pacientes', 'Alimento y productos', 'Contacto por WhatsApp'].entries()) {
      await page.getByRole('radio', { name, exact: true }).check();
      await expect(shown).toHaveCount(1);
      const image = shown.locator('img');
      await expect(image).toHaveAttribute('src', new RegExp(`piece-${index + 1}\\.webp$`));
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
      await expect(image).toBeInViewport({ ratio: .99 });
      expect(await size()).toEqual(before);
      // Every name stays on one line, inside its column.
      expect(await section.locator('label').evaluateAll(items => items.every(item => item.scrollWidth <= item.clientWidth))).toBe(true);
    }
    await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('radio', { name: 'Alimento y productos' })).toBeChecked();
    await expect(section.getByText('Fotos de muestra')).toBeHidden();
  });
}

for (const width of [320, 390]) test(`en un teléfono de ${width}px cada pieza se abre bajo su nombre, que queda en su lugar`, async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto('/trabajos/brios-veterinaria/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  for (const name of ['Galería de pacientes', 'Contacto por WhatsApp', 'Urgencias 24 h']) {
    const label = page.locator('.work-piece label', { hasText: name });
    await label.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(300);
    const top = () => label.evaluate(el => Math.round(el.getBoundingClientRect().top));
    const before = await top();
    await label.tap();
    await page.waitForTimeout(300);
    expect(Math.abs(await top() - before), name).toBeLessThanOrEqual(1);
    const image = page.locator('.work-piece', { hasText: name }).locator('img');
    await expect(page.locator('.work-piece figure:visible')).toHaveCount(1);
    expect(await image.evaluate(async (img: HTMLImageElement) => { await img.decode(); return img.currentSrc; })).toMatch(/-phone\.webp$/);
    expect(await image.evaluate(img => img.getBoundingClientRect().top)).toBeGreaterThan(before);
    expect(await label.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await context.close();
});

test('el rompecabezas se arma solo al llegar, sin seguir el scroll', async ({ page }) => {
  await page.goto('/trabajos/laumann-asociados/');
  const pieces = page.locator('[data-work-puzzle-piece]');
  await expect(pieces).toHaveCount(5);
  await expect(page.locator('[data-work-puzzle-label]')).toHaveCount(5);
  const whole = () => pieces.evaluateAll(items => items.every(item => getComputedStyle(item).opacity === '1' && Math.abs(new DOMMatrix(getComputedStyle(item).transform).m42) < .5));
  expect(await whole()).toBe(false);
  await centre(page, '.work-puzzle-board');
  const at = await page.evaluate(() => scrollY);
  await expect.poll(whole).toBe(true);
  expect(await page.evaluate(() => scrollY)).toBe(at);
  // Scrolling back does not take it apart.
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
  expect(await whole()).toBe(true);
});

test('el zoom queda para la misma imagen y la cortina para el resto', async ({ page }) => {
  await page.goto('/trabajos/brios-veterinaria/');
  await expect(page.locator('.work-case-end a[data-no-transition]')).toHaveCount(1);
  const phase = page.waitForEvent('console', message => message.text() === 'phase:covering');
  await page.evaluate(() => new MutationObserver(() => console.log('phase:' + document.documentElement.dataset.navigationPhase)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-navigation-phase'] }));
  await page.locator('.work-case-end a[href="/trabajos/laumann-asociados/"]').click();
  await phase;
  await expect(page).toHaveURL('/trabajos/laumann-asociados/');
  await expect(page.locator('h1')).toHaveText('Laumann & Asociados');
});

test('WhatsApp flotante espera al primer scroll y falta donde ya hay otra acción', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 650 });
  await page.goto('/nosotros/');
  const button = page.locator('[data-floating-whatsapp]');
  await expect(button).toBeHidden();
  await page.mouse.move(600, 400);
  await page.mouse.wheel(0, 200);
  await expect(button).toBeVisible();
  for (const path of ['/contacto/', '/privacidad/', '/no-existe/']) {
    await page.goto(path);
    await expect(button).toHaveCount(0);
  }
});

test('los valores son objetos de cromo, completos aun sin movimiento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/nosotros/');
  const stills = page.locator('.about-value__still');
  await expect(stills).toHaveCount(3);
  for (const still of await stills.all()) {
    await expect(still).toBeVisible();
    expect(await still.evaluate(async (el: HTMLImageElement) => { await el.decode(); return el.naturalWidth; })).toBe(1000);
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('[data-value-warp-ready]')).toHaveCount(3);
  // Without the shape of an object there is no metal, but the object itself stays.
  await page.route('**/about/focus-shape.png', route => route.abort());
  await page.reload();
  await expect(page.locator('[data-value-failed]')).toHaveCount(1);
  await expect(stills.nth(1)).toBeVisible();
  await expect(page.locator('[data-value-warp-ready]')).toHaveCount(2);
});

for (const viewport of [{ width: 1366, height: 650 }, { width: 1920, height: 757 }, { width: 390, height: 844 }]) {
  test(`la landing comparte enlaces, esquinas, margen y títulos a ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.locator('[data-team-ready]')).toHaveCount(1);
    const found = await page.evaluate(() => {
      const css = (selector: string) => getComputedStyle(document.querySelector(selector)!);
      const blue = document.body.appendChild(document.createElement('i'));
      blue.style.color = 'var(--blue-text)';
      const text = document.createRange();
      text.selectNodeContents(document.querySelector('#experience-title')!);
      return {
        link: [css('.concept-body .featured-text-link').textTransform, css('.concept-body .featured-text-link').color === getComputedStyle(blue).color],
        corner: css('.featured-shot').borderRadius,
        margin: [css('.featured-opening').paddingLeft, css('.team-roster').getPropertyValue('--page-gutter') && `${document.querySelector('.team-roster')!.getBoundingClientRect().left}px`].map(value => Math.round(parseFloat(value))),
        team: [css('#team-title').fontWeight, parseFloat(css('#team-title').fontSize)] as const,
        room: document.querySelector('.featured-opening')!.getBoundingClientRect().right - text.getBoundingClientRect().right,
        roster: document.querySelector('.team-roster')!.getBoundingClientRect().height,
      };
    });
    expect(found.link).toEqual(['none', true]);
    expect(found.corner).toBe('4px');
    expect(found.margin[0]).toBe(found.margin[1]);
    expect(found.team[0]).toBe('700');
    expect(found.team[1]).toBeGreaterThanOrEqual(40);
    expect(found.room).toBeGreaterThanOrEqual(24);
    expect(found.roster).toBeLessThanOrEqual(viewport.height);
  });
}

test('cada acción es un botón y las listas de servicios no lo parecen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/trabajos/laumann-asociados/', '/contacto/', '/no-existe/']) {
    await page.goto(path);
    const scope = path === '/' ? '.approach-copy' : 'main';
    const shapes = await page.locator(`${scope} .button:visible`).evaluateAll(items => items.map(item => {
      const style = getComputedStyle(item);
      const boxed = style.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(style.borderTopWidth) > 0;
      return { boxed, corner: style.borderRadius };
    }));
    expect(shapes.length, path).toBeGreaterThan(0);
    for (const shape of shapes) expect(shape, path).toEqual({ boxed: true, corner: '8px' });
    // Underlined links are only addresses, never actions.
    for (const link of await page.locator(`${scope} .text-link`).all()) await expect(link).toHaveAttribute('href', /^mailto:/);
  }
  await page.goto('/');
  for (const item of await page.locator('.approach-service-list li').all()) await expect(item).toHaveCSS('border-top-width', '0px');
});
