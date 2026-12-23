import { expect, test } from '@playwright/test';

for (const route of ['/', '/en/', '/contacto/', '/en/contact/', '/trabajos/', '/en/work/',
  '/trabajos/proyecto-juridico/', '/en/work/proyecto-juridico/']) {
  test(`controls fit narrow screens on ${route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    const controls = page.locator('.button:visible, .liquid-glass-button:visible, .work-filters button:visible, .work-chapters a:visible');
    await expect(controls.first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    for (const control of await controls.all()) {
      await expect(control).toHaveCSS('white-space', 'nowrap');
      expect(await control.evaluate(el => {
        const rect = el.getBoundingClientRect();
        // The hero button's animated background deliberately extends past its edges.
        const label = document.createRange();
        label.selectNodeContents(el);
        const content = label.getBoundingClientRect();
        return rect.left >= 0 && rect.right <= innerWidth &&
          content.left >= rect.left - .5 && content.right <= rect.right + .5;
      })).toBe(true);
    }
  });
}
