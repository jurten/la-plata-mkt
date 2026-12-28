import { expect, test, type Locator, type Page } from '@playwright/test';

for (const edge of ['top', 'bottom']) {
test(`la escena ocupa todo el ancho y el borde ${edge} respeta la pausa global y movimiento reducido`, async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#sistema');
  const scene = page.locator('[data-system-orbit]');
  const transition = scene.locator('.system-orbit-transition').nth(edge === 'top' ? 0 : 1);
  const blob = transition.locator('[data-orbit-blob]');
  await transition.scrollIntoViewIfNeeded();
  const box = (await scene.boundingBox())!;
  expect(box.x).toBe(0);
  expect(box.width).toBe(1920);
  await expect(scene).toHaveCSS('border-radius', '0px');
  await expect(scene.locator('.system-orbit-stars span')).toHaveCount(170);
  const initial = await blob.getAttribute('d');
  await expect.poll(() => blob.getAttribute('d')).not.toBe(initial);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('lpm:transmission-pause', { detail: true })));
  await transition.scrollIntoViewIfNeeded();
  const frozen = await blob.getAttribute('d');
  await page.waitForTimeout(180);
  expect(await blob.getAttribute('d')).toBe(frozen);
  // Reduced motion restores the static contour once the media change arrives, then holds it.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // The static contour uses whole-number coordinates; the animated one has decimals.
  await expect.poll(() => blob.getAttribute('d')).not.toContain('.');
  const reduced = await blob.getAttribute('d');
  await page.waitForTimeout(180);
  expect(await blob.getAttribute('d')).toBe(reduced);
  await page.screenshot({ path: `artifacts/system-story/full-width-stars-${edge}.png` });
});
}

const stages = ['Publicidad', 'Web', 'Consulta', 'Comunicación', 'CRM', 'Proceso', 'Venta'];
async function openStory(page: Page, path = '/') {
  await page.goto(`${path}#sistema`);
  const story = page.locator('.story');
  await story.scrollIntoViewIfNeeded();
  await expect(story).toHaveAttribute('data-story-ready', '');
  // Centre the story so it counts as seen.
  await story.evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - (innerHeight - el.clientHeight) / 2, behavior: 'instant' }));
  return story;
}
const progress = (story: Locator) => story.evaluate(el => Number(getComputedStyle(el).getPropertyValue('--story-progress')));

test('la historia avanza sola y abre la etapa siguiente', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (/hydrat|did not match/i.test(message.text())) errors.push(message.text()); });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const story = await openStory(page);
  await expect(story.locator('h3')).toHaveText(stages);
  await expect(story).toHaveAttribute('data-story', 'running');
  const before = await progress(story);
  await expect.poll(() => progress(story)).toBeGreaterThan(before + .05);
  await expect(story).toHaveAttribute('data-stage', '1', { timeout: 12_000 });
  await expect(story.locator('button[aria-expanded="true"]')).toHaveText('Web');
  await expect(story.locator('#system-stage-1')).toBeVisible();
  expect(errors).toEqual([]);
});

test('el teléfono se transforma en la pantalla del negocio con el mismo mensaje', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const story = await openStory(page);
  const frame = story.locator('.story-frame');
  await story.getByRole('button', { name: 'Comunicación' }).click();
  const phone = (await frame.boundingBox())!;
  expect(phone.height).toBeGreaterThan(phone.width);
  await expect(story.locator('.story-face-message')).toBeVisible();
  await story.getByRole('button', { name: 'CRM' }).click();
  const screen = (await frame.boundingBox())!;
  expect(screen.width).toBeGreaterThan(screen.height);
  await expect(story.locator('.story-face-person blockquote')).toHaveText('Quiero renovar mi cocina. ¿Hacen visitas?');
  await story.getByRole('button', { name: 'Venta' }).click();
  await expect(story.locator('.story-face-sale')).toBeVisible();
});

test('elegir una etapa la sostiene sin necesitar un botón de pausa', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const story = await openStory(page);
  await story.getByRole('button', { name: 'Publicidad' }).click();
  // The chosen stage plays its own events once and then rests.
  await expect(story).toHaveAttribute('data-b2', '', { timeout: 8_000 });
  await expect(story).toHaveAttribute('data-story', 'resting', { timeout: 8_000 });
  await expect(story).toHaveAttribute('data-stage', '0');
  // The seven stages are the only controls.
  await expect(story.getByRole('button')).toHaveCount(7);
});

test('tocar el botón del anuncio lleva a la web', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const story = await openStory(page);
  await story.locator('.story-token').click();
  await expect(story).toHaveAttribute('data-stage', '1');
});

test('el desplazamiento no mueve la historia y la pausa global la detiene', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const story = await openStory(page);
  await expect(story).toHaveAttribute('data-story', 'running');
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('lpm:transmission-pause', { detail: true })));
  await expect(story).toHaveAttribute('data-story', 'resting');
  const frozen = await progress(story);
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(300);
  expect(await progress(story)).toBe(frozen);
  // Choosing a stage while paused shows how it ends.
  await story.getByRole('button', { name: 'Venta' }).click();
  await expect(story).toHaveAttribute('data-b5', '');
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('lpm:transmission-pause', { detail: false })));
  await expect(story).toHaveAttribute('data-stage', '6');
});

test('el teclado recorre y abre las siete etapas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const story = await openStory(page);
  await story.getByRole('button').first().focus();
  for (const [index, name] of stages.entries()) {
    await expect(story.getByRole('button', { name })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(story.locator(`#system-stage-${index}`)).toBeVisible();
    await expect(story.locator(`#system-stage-${index} li`)).toHaveCount(3);
    await page.keyboard.press('Tab');
  }
});

for (const path of ['/', '/en/']) {
  test(`cada etapa entra completa y no mueve la página en ningún ancho: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const story = await openStory(page, path);
    const problems: Record<string, string[]> = {};
    for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [899, 1000], [900, 800], [1024, 768], [1199, 900], [1200, 800], [1280, 720], [1440, 900], [1920, 1080], [2560, 1300]]) {
      await page.setViewportSize({ width, height });
      const found = await story.evaluate(async el => {
        const found: string[] = [];
        const heights = new Set<number>();
        const text = (node: Element) => { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect(); };
        // Tight headings draw their glyph box a little above their line, in proportion to their size.
        const above = Math.max(6, parseFloat(getComputedStyle(el.querySelector('.story-heading')!).fontSize) * .2);
        const inside = (inner: DOMRect, outer: DOMRect) => inner.left >= outer.left - 1 && inner.right <= outer.right + 1 && inner.top >= outer.top - above && inner.bottom <= outer.bottom + 1;
        for (let at = 0; at < 7; at++) {
          el.querySelectorAll<HTMLButtonElement>('.story-stages button')[at].click();
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          heights.add(Math.round(el.getBoundingClientRect().height));
          const detail = el.querySelector(`#system-stage-${at}`)!;
          if (!inside(text(detail.querySelector('div')!), detail.getBoundingClientRect())) { const [a, b] = [text(detail.querySelector('div')!), detail.getBoundingClientRect()]; found.push(`text ${at}: ${[a.left - b.left, b.right - a.right, a.top - b.top, b.bottom - a.bottom].map(Math.round)}`); }
          const token = el.querySelector('.story-token')!.getBoundingClientRect();
          const over = (a: DOMRect, b: DOMRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
          const caption = text(el.querySelector('.story-moment [data-on]')!);
          for (const part of el.querySelectorAll('.story-frame, .story-token, .story-reply, .story-reminder')) {
            if (part.checkVisibility({ visibilityProperty: true }) && over(caption, part.getBoundingClientRect())) found.push(`caption ${at} under ${part.className}`);
          }
          const heading = el.querySelector('.story-title')!.getBoundingClientRect();
          if (over(heading, caption) || over(heading, el.querySelector('.story-frame')!.getBoundingClientRect())) found.push(`title covered ${at}`);
          if (caption.left < 0 || caption.right > innerWidth) found.push(`caption off screen ${at}`);
          if (token.left < 0 || token.right > innerWidth) found.push(`token off screen ${at}`);
          // Everything said or pressed stays inside the device's screen.
          const glass = el.querySelector('.story-glass')!.getBoundingClientRect();
          for (const part of el.querySelectorAll('.story-token, .story-reply, .story-reminder')) {
            const box = part.getBoundingClientRect();
            if (part.checkVisibility({ visibilityProperty: true }) && (box.left < glass.left - 1 || box.right > glass.right + 1 || box.top < glass.top - 1 || box.bottom > glass.bottom + 1)) found.push(`${part.className} outside the screen ${at}`);
          }
          const face = el.querySelector('.story-face[data-on]')!;
          for (const part of face.querySelectorAll('strong, dd, li, blockquote, .story-typed, span')) {
            if (part.checkVisibility({ opacityProperty: true }) && !inside(text(part), token)) found.push(`token ${at}: ${part.textContent}`);
          }
        }
        // The title holds one line across the section, and the names are large.
        const title = el.querySelector<HTMLElement>('.story-title')!;
        const line = text(title);
        const box = el.getBoundingClientRect();
        if (title.offsetHeight > parseFloat(getComputedStyle(title).fontSize) * 1.2 || line.right > box.right + 1) found.push('title wraps or overflows');
        if (line.width < box.width * (innerWidth < 1200 ? .9 : .48)) found.push(`title ${Math.round(line.width)} of ${Math.round(box.width)}`);
        const names = [...el.querySelectorAll('.story-name')].map(name => ({ size: parseFloat(getComputedStyle(name).fontSize), right: text(name).right }));
        if (innerWidth >= 900) {
          const scene = el.querySelector('.story-scene')!.getBoundingClientRect();
          if (names.some(name => name.size < 32 || name.right > scene.left)) found.push(`names ${names[0].size}`);
          // The sky fills its column, so no side of the scene stays empty.
          if (el.querySelector('.story-blob')!.getBoundingClientRect().width < scene.width - 1) found.push('scene has empty sides');
        }
        if (heights.size > 1) found.push(`heights ${[...heights]}`);
        return found;
      });
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) found.push('page scrolls sideways');
      if (found.length) problems[`${width}x${height}`] = found;
    }
    expect(problems).toEqual({});
  });
}

for (const path of ['/', '/en/']) {
  test(`el recordatorio contiene su texto y no tapa el tablero: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const story = await openStory(page, path);
    await story.locator('.story-stages button').nth(5).click();
    await expect(story).toHaveAttribute('data-b4', '');
    // The reminder only shows between the third and fourth events, which reduced motion skips.
    await story.evaluate(el => el.removeAttribute('data-b4'));
    const reminder = story.locator('.story-reminder');
    await expect(reminder).toBeVisible();
    for (const [width, height] of [[320, 640], [390, 844], [430, 932], [640, 900], [768, 1024], [1199, 900], [1200, 800], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      const problems = await reminder.evaluate(el => {
        const text = (node: Element) => { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect(); };
        const box = el.getBoundingClientRect();
        const glass = el.closest('.story')!.querySelector('.story-glass')!.getBoundingClientRect();
        const found: string[] = [];
        const padding = parseFloat(getComputedStyle(el).paddingRight);
        if (text(el).right > box.right - padding + 1) found.push('text spills out');
        if (box.left < glass.left || box.right > glass.right) found.push('outside the screen');
        for (const part of el.closest('.story')!.querySelectorAll('.story-screen-5 h4, .story-lanes strong, .story-lanes p, .story-token')) {
          if (!part.checkVisibility()) continue;
          const other = part.matches('strong, h4') ? text(part) : part.getBoundingClientRect();
          if (box.left < other.right && box.right > other.left && box.top < other.bottom && box.bottom > other.top) found.push(`covers ${part.textContent}`);
        }
        return found;
      });
      expect(problems, `${width}x${height}`).toEqual([]);
      if (width === 390 || width === 1440) await story.locator('.story-scene').screenshot({ path: `artifacts/system-story/reminder-${width}${path === '/' ? '' : '-en'}.png` });
    }
  });
}

// Browser windows on common monitors: 1366x768, 1536x864, 1440x900 and 1920x1080, with and without extra toolbars.
for (const [width, height] of [[1280, 650], [1366, 650], [1440, 780], [1536, 730], [1920, 757], [1920, 950], [2560, 1300]]) {
  test(`la historia completa entra en una ventana de ${width}×${height} al llegar por su enlace`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const story = await openStory(page);
    await page.locator('a[href="#sistema"]').first().evaluate(link => (link as HTMLAnchorElement).click());
    await expect.poll(() => page.locator('#sistema').evaluate(el => Math.abs(Math.round(el.getBoundingClientRect().top)))).toBeLessThanOrEqual(2);
    const header = await page.locator('header').first().evaluate(el => el.getBoundingClientRect().bottom);
    const box = (await story.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(header);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
  });
}

test('con colores forzados conserva las etapas y sus controles', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const story = await openStory(page);
  await expect(story.locator('.story-scene')).toBeHidden();
  await story.getByRole('button', { name: 'Proceso' }).click();
  await expect(story.locator('#system-stage-5')).toBeVisible();
  await expect(story).toHaveAttribute('data-story', 'resting');
});

for (const width of [390, 1440]) {
  test(`sin JavaScript conserva las siete etapas en orden a ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto('/#sistema');
    const story = page.locator('.story');
    await expect(story.locator('h3')).toHaveText(stages);
    for (let index = 0; index < 7; index++) await expect(story.locator(`#system-stage-${index}`)).toBeVisible();
    // Measured in one step, because the page may still be scrolling to the section.
    const boxes = await story.locator('.story-detail').evaluateAll(details => details.map(detail => detail.getBoundingClientRect().toJSON() as DOMRect));
    boxes.forEach((box, index) => {
      expect(box.height).toBeGreaterThan(60);
      if (index) expect(box.top).toBeGreaterThanOrEqual(boxes[index - 1].bottom);
    });
    await context.close();
  });
}
