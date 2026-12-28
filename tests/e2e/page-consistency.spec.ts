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
          corners: [...document.querySelectorAll('main :is(img:not([data-work-puzzle-piece]), video)')].map(el => getComputedStyle(el).borderRadius),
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
    const image = path === '/nosotros/' ? '.about-person img' : path === '/trabajos/' ? '.work-project-image img' : '.work-case-media-pair img';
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

test('el rompecabezas se arma solo al llegar, sin seguir el scroll', async ({ page }) => {
  await page.goto('/trabajos/brios-veterinaria/');
  const pieces = page.locator('[data-work-puzzle-piece]');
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
