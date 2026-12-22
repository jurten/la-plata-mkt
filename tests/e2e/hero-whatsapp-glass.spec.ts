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

test('el botón de WhatsApp usa la aberración cromática del título', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const button = page.locator('.hero .liquid-glass-button');
  await expect(button).toHaveAttribute('data-warp-label-ready', '');
  await expect(button.locator('.liquid-glass-label')).toHaveCSS('opacity', '0');
  await expect(button).toHaveAccessibleName('Hablemos por WhatsApp');
  const canvas = button.locator('[data-warp-label-canvas]');
  await expect(canvas).toHaveAttribute('aria-hidden', 'true');
  // Fringe: some opaque pixels are clearly tinted (red ≠ blue), as in the headline.
  await button.hover();
  await page.waitForTimeout(400);
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => new Promise<number>(resolve => requestAnimationFrame(() => {
    const copy = document.createElement('canvas');
    copy.width = el.width; copy.height = el.height;
    const ctx = copy.getContext('2d')!;
    ctx.drawImage(el, 0, 0);
    const data = ctx.getImageData(0, 0, copy.width, copy.height).data;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 60 && Math.abs(data[i] - data[i + 2]) > 40) count++;
    resolve(count);
  })))).toBeGreaterThan(20);
});
