import { expect, test } from '@playwright/test';

for (const route of ['/', '/en/']) {
  for (const viewport of [{ width: 320, height: 780 }, { width: 390, height: 740 }, { width: 412, height: 850 }]) {
    test(`mobile approach separates artwork, reading and navigation at ${viewport.width}×${viewport.height} on ${route}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.route('https://js.hs-scripts.com/**', route => route.fulfill({ body: '' }));
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const root = page.locator('[data-approach]');
      await expect(root).toHaveAttribute('data-approach-enabled', '');
      for (const index of [0, 1, 2]) {
        await root.locator('[data-approach-step]').nth(index).evaluate((link: HTMLElement) => link.click());
        const copy = root.locator('.approach-copy').nth(index);
        await expect(copy).toBeVisible();
        const box = (await copy.boundingBox())!;
        const nav = (await root.locator('.approach-nav').boundingBox())!;
        const art = (await root.locator('[data-approach-metal]').boundingBox())!;
        expect(art.y + art.height).toBeLessThanOrEqual(box.y);
        expect(box.y + box.height).toBeLessThanOrEqual(nav.y);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
        for (const step of await root.locator('[data-approach-step]').all()) {
          const tab = (await step.boundingBox())!;
          expect(tab.height).toBeGreaterThanOrEqual(44);
          expect(tab.x + tab.width).toBeLessThanOrEqual(viewport.width);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    });
  }
}

test('mobile atmosphere remains continuous and falls back cleanly after graphics loss', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 412, height: 850 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.route('https://js.hs-scripts.com/**', route => route.fulfill({ body: '' }));
  await page.goto('/');
  const canvas = page.locator('[data-atmosphere]');
  await expect.poll(() => canvas.evaluate((canvas: HTMLCanvasElement) => canvas.width)).toBeGreaterThan(412);
  const maximumSeam = await canvas.evaluate((canvas: HTMLCanvasElement) => {
    const gl = canvas.getContext('webgl')!;
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    const { width, height } = canvas;
    const pixels = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    if (gl.getError() !== gl.NO_ERROR || !pixels.some((value, index) => index % 4 !== 3 && value > 20)) return Infinity;
    let maximum = 0;
    for (let x = 1; x < width; x++) {
      let difference = 0;
      for (let y = 0; y < height; y++) for (let c = 0; c < 3; c++) {
        const offset = (y * width + x) * 4 + c;
        difference += Math.abs(pixels[offset] - pixels[offset - 4]);
      }
      maximum = Math.max(maximum, difference / (height * 3));
    }
    for (let y = 1; y < height; y++) {
      let difference = 0;
      for (let x = 0; x < width; x++) for (let c = 0; c < 3; c++) {
        const offset = (y * width + x) * 4 + c;
        difference += Math.abs(pixels[offset] - pixels[offset - width * 4]);
      }
      maximum = Math.max(maximum, difference / (width * 3));
    }
    return maximum;
  });
  expect(maximumSeam).toBeLessThan(8);
  await canvas.evaluate((canvas: HTMLCanvasElement) => canvas.getContext('webgl')!.getExtension('WEBGL_lose_context')!.loseContext());
  await expect(canvas).toBeHidden();
  await expect(page.locator('.atmosphere')).toBeVisible();
  await expect(page.locator('#inicio a[href^="https://wa.me/"]')).toBeVisible();
  await context.close();
});

test.describe('phone toolbar changes during Enfoque', () => {
  test.use({ isMobile: true, hasTouch: true });

  for (const initial of [700, 785]) {
    test(`keeps the same layout in both directions from ${initial}px`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: initial });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      const root = page.locator('[data-approach]');
      await expect(page.locator('[data-hero-reveal]')).toHaveAttribute('data-reveal-enabled', '');
      await expect(root).toHaveAttribute('data-approach-enabled', '');
      const layout = () => page.evaluate(() => {
        const approach = document.querySelector('[data-approach]')!;
        return {
          height: document.documentElement.scrollHeight,
          enabled: approach.hasAttribute('data-approach-enabled'),
          positions: ['#soluciones', '#sistema', '.featured-work'].map(selector =>
            Math.round(document.querySelector(selector)!.getBoundingClientRect().top + scrollY)),
        };
      });
      const before = await layout();
      const middle = before.positions[0] + 900;
      for (const direction of [1, -1]) {
        await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), middle - direction * 200);
        await page.setViewportSize({ width: 390, height: direction === 1 ? 785 : 700 });
        await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), middle);
        // Let GSAP's debounced resize refresh run before comparing document coordinates.
        await page.waitForTimeout(400);
        expect(await layout()).toEqual(before);
        expect(await page.evaluate(() => scrollY)).toBe(middle);
      }
    });
  }
});
