import { expect, test } from '@playwright/test';

for (const route of ['/', '/privacidad/']) {
  test(route + ' mantiene texto y controles dentro del viewport', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
    for (const width of [320, 390, 560, 700, 768, 900, 1000, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const result = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        clipped: [...document.querySelectorAll('h1, h2, h3, h4, input, textarea')].filter((node) => {
          const element = node as HTMLElement;
          // Screen-reader headings are clipped on purpose. Stage names are scaled down,
          // which scrollWidth ignores; system-journey.spec.ts measures them as drawn.
          if (element.matches('.approach-sr-only, [data-system-journey] *')) return false;
          return element.scrollWidth > element.clientWidth + 1;
        }).map((node) => node.textContent),
      }));
      expect(result.document, route + ' @ ' + width).toBeLessThanOrEqual(result.viewport);
      expect(result.body, route + ' @ ' + width).toBeLessThanOrEqual(result.viewport);
      expect(result.clipped, route + ' @ ' + width).toEqual([]);
    }
  });
}

test('el footer mantiene el contacto directo dentro de las pantallas estrechas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 900]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#contacto');
    await expect(page.locator('#contact-title')).toHaveText('Hablemos');
    await expect(page.locator('[data-floating-whatsapp]')).toBeHidden();
    const contact = (await page.locator('.footer-direct').boundingBox())!;
    expect(contact.x).toBeGreaterThanOrEqual(0);
    expect(contact.x + contact.width).toBeLessThanOrEqual(width);
    await expect(page.locator('form, #faq')).toHaveCount(0);
  }
});
