import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`el botón de WhatsApp del hero es de vidrio líquido a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const button = page.locator('.hero .liquid-glass-button');
    await expect(button).toHaveAttribute('href', 'https://wa.me/5491158861954');
    await expect(button).toHaveAccessibleName('Hablemos por WhatsApp');
    await expect(button).toHaveCSS('border-radius', '999px');
    const filterId = await button.locator('filter').getAttribute('id');
    expect(filterId).toBeTruthy();
    await expect(button.locator('.liquid-glass-lens')).toHaveCSS('backdrop-filter', `url("#${filterId}")`);
    await expect(button.locator('.liquid-glass-frost')).toHaveCSS('backdrop-filter', /blur/);
    await button.hover();
    await expect(button).toHaveCSS('transform', /matrix\(1\.05/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${process.env.SHOT_DIR ?? 'test-results'}/hero-${width}.png` });
  });
}
