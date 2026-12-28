import { expect, test } from '@playwright/test';

test('el portfolio no publica identidades o resultados sin aprobación', async ({ page }) => {
  await page.goto('/');
  const portfolio = page.locator('#trabajo');
  await expect(portfolio.getByText('Caso de cliente', { exact: true })).toHaveCount(2);
  for (const [id, name] of [['brios-veterinaria', 'Brios Clínica Veterinaria'], ['laumann-asociados', 'Laumann & Asociados']]) {
    await expect(portfolio.locator(`#${id}`)).toContainText(name);
    await expect(portfolio.locator(`#${id} .featured-project-links a`).first()).toHaveAttribute('href', `/trabajos/${id}/`);
  }
  await expect(portfolio).not.toContainText(/conceptual|ejemplos ilustrativos/i);
  for (const name of ['Mirta Libera Propiedades', 'María Laumann Asociados', 'Señal verificada']) await expect(page.getByText(name, { exact: true })).toHaveCount(0);
});

test('el logo y los destinos de contacto directo siguen siendo reales', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('[data-contact-form]')).toHaveCount(0);
  await expect(page.locator('.hero .liquid-glass-button')).toHaveAttribute('href', 'https://wa.me/5491158861954');
  await expect(page.locator('[data-floating-whatsapp]')).toHaveCSS('position', 'fixed');
  const links = page.locator('a[href^="https://wa.me"]');
  expect(await links.count()).toBeGreaterThanOrEqual(3);
  for (const link of await links.all()) await expect(link).toHaveAttribute('href', 'https://wa.me/5491158861954');
  const favicon = await request.get('/favicon.svg');
  expect(favicon.ok()).toBe(true);
  expect(await favicon.text()).toContain('<title id="title">La Plata Marketing</title>');
});
