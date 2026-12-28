import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://js.hs-scripts.com/**', route => route.fulfill({ body: '' }));
});

test('la información clave mantiene el texto estático y privacidad enlaza a contacto', async ({ page }) => {
  await page.goto('/#como-trabajamos');
  const context = page.locator('#como-trabajamos');
  await expect(context.locator('p').first()).toBeVisible();
  await expect(context.locator('p .text-reveal-line')).toHaveCount(0);
  await page.goto('/privacidad/');
  await expect(page.locator('main').getByRole('link', { name: 'Volver a contacto' })).toHaveAttribute('href', '/contacto/');
});

test('los trabajos de la landing conservan su texto estático', async ({ page }) => {
  await page.goto('/#trabajo');
  await expect(page.locator('#brios-veterinaria h3')).toBeVisible();
  // The rail moves these panels itself; splitting their text would fight it.
  await expect(page.locator('.featured-stage .text-reveal-line')).toHaveCount(0);
});

test('las máscaras conservan el título de contacto y sus enlaces', async ({ page }) => {
  await page.goto('/#contacto');
  const title = page.locator('#contact-title');
  await expect(title.locator('.text-reveal-line').first()).toBeAttached();
  const colors = await title.evaluate(el => ({
    base: getComputedStyle(el).color,
    firstLine: getComputedStyle(el.querySelector('.text-reveal-line')!).color,
  }));
  expect(colors.firstLine).toBe(colors.base);
  await expect(title).toHaveText('Hablemos');
  await expect(page.locator('footer .footer-email')).toHaveAttribute('href', 'mailto:ceo@laplatamarketing.com');
});
