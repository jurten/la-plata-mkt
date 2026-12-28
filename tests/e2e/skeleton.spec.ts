import { expect, test } from '@playwright/test';

test('las imágenes con skeleton brillan mientras cargan y se limpian al terminar', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/team/**', async route => { await held; await route.continue(); });
  await page.goto('/nosotros/', { waitUntil: 'domcontentloaded' });
  const loading = page.locator('img[data-skeleton-loading]');
  await expect(loading.first()).toBeAttached();
  const image = await loading.first().elementHandle();
  release();
  await image!.scrollIntoViewIfNeeded();
  await expect.poll(() => image!.evaluate(img => img.hasAttribute('data-skeleton-loading'))).toBe(false);
});
