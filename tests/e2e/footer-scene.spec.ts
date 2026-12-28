import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://js.hs-scripts.com/**', route => route.fulfill({ body: '' }));
});

const arrive = async (page: Page, path: string) => {
  await page.goto(path);
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('footer')).toHaveAttribute('data-footer-scene', 'ready', { timeout: 15_000 });
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
};
const lawn = (page: Page) => page.screenshot({ clip: { x: 0, y: 560, width: 1366, height: 90 } });

for (const [path, title] of [['/', 'Hablemos'], ['/en/', 'Let’s talk'], ['/trabajos/', 'Hablemos'], ['/nosotros/', 'Hablemos'], ['/en/contact/', 'Let’s talk'], ['/privacidad/', 'Hablemos']]) {
  test(`el paisaje cierra ${path} sin tapar los enlaces`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1366, height: 650 });
    await arrive(page, path);
    await expect(page.locator('#contact-title')).toHaveText(title);
    const state = await page.locator('footer').evaluate(footer => ({
      height: footer.querySelector('.wrap')!.getBoundingClientRect().height,
      // The painted lawn passes in front of the title but never in front of a link.
      covered: [...footer.querySelectorAll('a')].filter(link => {
        const box = link.getBoundingClientRect();
        return !link.contains(document.elementFromPoint(box.x + Math.min(20, box.width / 2), box.y + box.height / 2));
      }).map(link => link.textContent),
      overlaps: [...footer.querySelectorAll('.footer-directory p, .footer-directory a')]
        .filter(item => item.getBoundingClientRect().bottom > footer.querySelector('#contact-title')!.getBoundingClientRect().top + 2).map(item => item.textContent),
    }));
    expect(state).toEqual({ height: 650, covered: [], overlaps: [] });
    expect(errors).toEqual([]);
  });
}

test('el pasto se mueve, y queda quieto con movimiento reducido', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 650 });
  await arrive(page, '/contacto/');
  await expect(page.locator('footer')).toHaveAttribute('data-footer-motion', 'animated');
  const first = await lawn(page);
  await page.waitForTimeout(400);
  expect((await lawn(page)).equals(first)).toBe(false);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('footer')).toHaveAttribute('data-footer-motion', 'static');
  await page.waitForTimeout(200);
  const still = await lawn(page);
  await page.mouse.move(700, 600);
  await page.waitForTimeout(400);
  expect((await lawn(page)).equals(still)).toBe(true);
});

test('sin WebGL el pie conserva su cielo, su título y sus canales', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto('/privacidad/');
  await page.locator('.footer-bottom').scrollIntoViewIfNeeded();
  await expect(page.locator('.footer-landscape')).toBeHidden();
  await expect(page.locator('#contact-title')).toBeVisible();
  await expect(page.locator('.footer-email')).toBeInViewport();
  await expect(page.locator('footer')).toHaveCSS('background-image', /rgb\(21, 54, 241\)/);
});
