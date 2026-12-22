import { expect, test, type Page } from '@playwright/test';

// Tracing stores every film frame at every step, which slows the page to a crawl.
test.use({ trace: 'off' });

async function open(page: Page) {
  await page.route('https://js.hs-scripts.com/**', route => route.fulfill({ body: '' }));
  await page.goto('/#soluciones');
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(2, 2);
  const root = page.locator('[data-approach]');
  await page.locator('[data-approach-metal]').evaluate(element => {
    const box = element.getBoundingClientRect();
    window.scrollTo({ top: box.top + scrollY + box.height / 2 - innerHeight / 2, behavior: 'instant' });
  });
  await expect(root).toHaveAttribute('data-approach-playback', 'running');
  return root;
}

test('las formas avanzan solas sin mover la página y vuelven a empezar', async ({ page }) => {
  test.setTimeout(45_000);
  const root = await open(page);
  const scroll = await page.evaluate(() => scrollY);
  for (const form of ['technology', 'method', 'marketing']) {
    await expect(root).toHaveAttribute('data-approach-state', form, { timeout: 11_000 });
  }
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  expect(new URL(page.url()).hash).toBe('#soluciones');
});

test('se puede pausar, reanudar y tomar el control con una pestaña', async ({ page }) => {
  test.setTimeout(45_000);
  const root = await open(page);
  const playback = page.locator('[data-approach-playback-toggle]');
  await expect(playback).toHaveAttribute('aria-label', 'Pausar avance automático');
  await playback.click();
  await expect(playback).toHaveAttribute('aria-label', 'Reanudar avance automático');
  await page.waitForTimeout(8_600);
  await expect(root).toHaveAttribute('data-approach-state', 'marketing');
  await playback.click();
  await expect(root).toHaveAttribute('data-approach-playback', 'running');
  await root.locator('[data-approach-step]').nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(root).toHaveAttribute('data-approach-state', 'technology');
  await expect(root).toHaveAttribute('data-approach-playback', 'paused');
});

test('espera mientras alguien lee, con el menú abierto o fuera de pantalla', async ({ page }) => {
  const root = await open(page);
  await page.locator('#enfoque-marketing p').hover();
  await expect(root).toHaveAttribute('data-approach-playback', 'waiting');
  await expect(root.locator('[aria-current] [data-approach-clock]')).toHaveCSS('animation-play-state', 'paused');
  await page.mouse.move(2, 2);
  await expect(root).toHaveAttribute('data-approach-playback', 'running');
  await page.locator('#enfoque-marketing .inline-link').focus();
  await expect(root).toHaveAttribute('data-approach-playback', 'waiting');
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await expect(root).toHaveAttribute('data-approach-playback', 'running');
  await page.evaluate(() => { document.querySelector('main')!.inert = true; });
  await expect(root).toHaveAttribute('data-approach-playback', 'waiting');
  await page.evaluate(() => { document.querySelector('main')!.inert = false; });
  await expect(root).toHaveAttribute('data-approach-playback', 'running');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(root).toHaveAttribute('data-approach-playback', 'waiting');
});

test('el metal se inquieta y la etiqueta anuncia lo que sigue antes de cada cambio', async ({ page }) => {
  test.setTimeout(60_000);
  const root = await open(page);
  const label = page.locator('[data-approach-next]');
  await expect(root).toHaveAttribute('data-approach-films', '3', { timeout: 20_000 });
  for (const [form, next] of [['marketing', 'Tecnología'], ['technology', 'Nuestro método'], ['method', 'Marketing']]) {
    await expect(root).toHaveAttribute('data-approach-state', form, { timeout: 11_000 });
    await expect(label).toHaveText(`Sigue: ${next}`);
    await expect(root).toHaveAttribute('data-approach-hint', '', { timeout: 9_000 });
    await expect(root).toHaveAttribute('data-approach-restless', '');
    // Still the same form: the hint comes before the change, not with it.
    await expect(root).toHaveAttribute('data-approach-state', form);
  }
});

test('leer durante el aviso calma el metal y al volver sigue el cambio', async ({ page }) => {
  test.setTimeout(45_000);
  const root = await open(page);
  await expect(root).toHaveAttribute('data-approach-films', '3', { timeout: 20_000 });
  await expect(root).toHaveAttribute('data-approach-restless', '', { timeout: 9_000 });
  await page.locator('#enfoque-marketing p').hover();
  await expect(root).not.toHaveAttribute('data-approach-restless', '');
  await expect(root).not.toHaveAttribute('data-approach-hint', '');
  await expect(root.locator('[data-form="marketing"]')).toHaveCSS('opacity', '1');
  await page.waitForTimeout(2_500);
  await expect(root).toHaveAttribute('data-approach-state', 'marketing');
  await page.mouse.move(2, 2);
  await expect(root).toHaveAttribute('data-approach-state', 'technology', { timeout: 4_000 });
  await root.locator('[data-approach-step]').nth(0).click();
  await expect(page.locator('[data-approach-next]')).toBeHidden();
});
