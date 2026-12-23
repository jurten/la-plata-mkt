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
  await page.screenshot({ path: `artifacts/system-journey/full-width-stars-${edge}.png` });
});
}

const stages = ['Publicidad', 'Web', 'Consulta', 'Comunicación', 'CRM', 'Proceso', 'Venta'];
const lightAt = (journey: Locator) => journey.locator('[data-light]').evaluate(el => {
  const { e, f } = (el as SVGGElement).transform.baseVal.consolidate()!.matrix;
  return { x: e, y: f };
});
async function openJourney(page: Page, path = '/') {
  await page.goto(`${path}#sistema`);
  const journey = page.locator('.system-journey');
  await journey.scrollIntoViewIfNeeded();
  await expect(journey).toHaveAttribute('data-journey-ready', '');
  // Centre the bands so they count as seen.
  await journey.evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - (innerHeight - el.clientHeight) / 2, behavior: 'instant' }));
  return journey;
}

test('la luz avanza sola, arrastra el líquido y abre la etapa siguiente', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (/hydrat/i.test(message.text())) errors.push(message.text()); });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const journey = await openJourney(page);
  await expect(journey.locator('h3')).toHaveText(stages);
  await expect(journey).toHaveAttribute('data-journey', 'running');
  const before = await lightAt(journey);
  await expect.poll(async () => (await lightAt(journey)).x).toBeGreaterThan(before.x + 40);
  await expect(journey.locator('[data-band="1"]')).toHaveAttribute('data-active', '', { timeout: 12_000 });
  await expect(journey.locator('[data-node][data-reached]')).toHaveCount(1);
  await expect(journey.locator('button[aria-expanded="true"]')).toHaveText('Web');
  expect(errors).toEqual([]);
});

test('elegir una etapa lleva la luz hasta ella y detiene el avance automático', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const journey = await openJourney(page);
  const width = (await journey.boundingBox())!.width;
  // Anywhere on the band works, not only its name.
  await journey.locator('[data-band="4"]').click({ position: { x: 60, y: 40 } });
  await expect(journey.locator('button[aria-expanded="true"]')).toHaveText('CRM');
  await expect(journey.locator('#system-stage-4')).toBeVisible();
  await expect(journey.locator('#system-stage-0')).toBeHidden();
  await expect(journey).toHaveAttribute('data-journey', 'resting');
  await expect(journey.locator('[data-node][data-reached]')).toHaveCount(5);
  const rest = await lightAt(journey);
  await page.waitForTimeout(400);
  expect(await lightAt(journey)).toEqual(rest);
  const total = await journey.locator('[data-band]').evaluateAll(bands => bands.reduce((sum, band) => sum + band.getBoundingClientRect().width, 0));
  expect(total).toBeCloseTo(width, 0);
  await page.screenshot({ path: 'artifacts/system-journey/desktop.png' });
});

test('el desplazamiento no mueve la luz y la pausa global la detiene', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const journey = await openJourney(page);
  await expect(journey).toHaveAttribute('data-journey', 'running');
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('lpm:transmission-pause', { detail: true })));
  await expect(journey).toHaveAttribute('data-journey', 'resting');
  const frozen = await lightAt(journey);
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(300);
  expect(await lightAt(journey)).toEqual(frozen);
  // Choosing a stage still works while paused, without travel.
  await journey.getByRole('button', { name: 'Venta' }).click();
  await expect(journey.locator('#system-stage-6')).toBeVisible();
  await expect(journey.locator('[data-node][data-reached]')).toHaveCount(7);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('lpm:transmission-pause', { detail: false })));
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(journey).toHaveAttribute('data-journey', 'resting');
});

test('el teclado recorre y abre las siete etapas', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const journey = await openJourney(page);
  await journey.getByRole('button').first().focus();
  for (const [index, name] of stages.entries()) {
    await expect(journey.getByRole('button', { name })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(journey.locator(`#system-stage-${index}`)).toBeVisible();
    await expect(journey.locator(`#system-stage-${index} li`)).toHaveCount(3);
    await page.keyboard.press('Tab');
  }
});

for (const path of ['/', '/en/']) {
  test(`mantiene cada etapa legible en todos los anchos: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    const journey = await openJourney(page, path);
    for (const [width, height] of [[320, 640], [390, 844], [701, 900], [768, 1024], [820, 1180], [1024, 768], [1250, 800], [1251, 700], [1280, 720], [1440, 900], [1920, 1080], [2560, 1300]]) {
      await page.setViewportSize({ width, height });
      // Sizes follow a ResizeObserver, so wait until the bands fill the section again.
      await expect.poll(() => journey.evaluate(el => {
        const last = el.querySelector('[data-band="6"]')!.getBoundingClientRect();
        const box = el.getBoundingClientRect();
        return Math.abs(last.right - box.right) + Math.abs(last.bottom - box.bottom);
      })).toBeLessThan(2);
      for (let index = 0; index < 7; index++) {
        const problems = await journey.evaluate(async (el, at) => {
          el.querySelector<HTMLButtonElement>(`[data-band="${at}"] button`)!.click();
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const found: string[] = [];
          const band = el.querySelector(`[data-band="${at}"]`)!.getBoundingClientRect();
          const text = document.createRange();
          text.selectNodeContents(el.querySelector(`#system-stage-${at}`)!);
          const detail = text.getBoundingClientRect();
          if (detail.bottom > band.bottom - 8 || detail.right > band.right - 8) found.push(`detail ${at}`);
          for (const item of el.querySelectorAll('[data-band]')) {
            const title = item.querySelector('button span')!.getBoundingClientRect();
            const box = item.getBoundingClientRect();
            if (title.right > box.right - 4 || title.bottom > box.bottom) found.push(`title ${item.textContent}`);
          }
          return found;
        }, index);
        expect(problems, `${width}x${height}`).toEqual([]);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}`).toBe(true);
    }
  });
}

test('con colores forzados conserva las etapas y sus controles', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const journey = await openJourney(page);
  await expect(journey.locator('.system-journey__liquid')).toBeHidden();
  await journey.getByRole('button', { name: 'Proceso' }).click();
  await expect(journey.locator('#system-stage-5')).toBeVisible();
  await expect(journey).toHaveAttribute('data-journey', 'resting');
});

test('sin JavaScript conserva el recorrido completo en orden', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/#sistema');
  const journey = page.locator('.system-journey');
  await expect(journey.locator('h3')).toHaveText(stages);
  for (let index = 0; index < 7; index++) await expect(journey.locator(`#system-stage-${index}`)).toBeVisible();
  await context.close();
});
