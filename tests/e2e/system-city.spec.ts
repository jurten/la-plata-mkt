import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://js.hs-scripts.com/**', route => route.fulfill({ body: '' }));
});

const scene = (page: Page) => page.locator('[data-system-orbit]');
const centre = (page: Page) => scene(page).evaluate(node => {
  const box = node.getBoundingClientRect();
  scrollTo({ top: scrollY + box.top + (box.height - innerHeight) / 2, behavior: 'instant' });
});
const arrive = async (page: Page, path = '/') => {
  await page.goto(path);
  await centre(page);
  await expect(scene(page)).toHaveAttribute('data-city', 'ready', { timeout: 15_000 });
  await expect(page.locator('.story')).toHaveAttribute('data-story-ready', '');
  await centre(page);
};
/** The right margin holds only the city: no device, no text. */
const margin = (page: Page) => page.screenshot({ clip: { x: 1720, y: 330, width: 110, height: 260 } });

for (const [path, width, height] of [['/', 2560, 1300], ['/', 1920, 757], ['/en/', 1366, 650], ['/', 390, 844], ['/en/', 320, 640]] as const) {
  test(`el polvo no toca las secciones vecinas en ${path} a ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height });
    await arrive(page, path);
    const state = await scene(page).evaluate(node => {
      const canvas = node.querySelector('canvas')!, box = canvas.getBoundingClientRect(), own = node.getBoundingClientRect();
      const touched = [...document.querySelectorAll('#main p, #main h2, #main h3, #main li, #main img, main p, main h2, main h3, main li, main img')].filter(item => {
        if (node.contains(item)) return false;
        const other = item.getBoundingClientRect();
        return other.width && other.height && getComputedStyle(item).visibility !== 'hidden' && other.bottom > box.top && other.top < box.bottom;
      }).map(item => item.textContent);
      return { left: own.left, wide: own.width, canvasWide: box.width, pointer: getComputedStyle(canvas).pointerEvents, touched, scroll: document.documentElement.scrollWidth };
    });
    expect(state).toEqual({ left: 0, wide: width, canvasWide: width, pointer: 'none', touched: [], scroll: width });
    expect(errors).toEqual([]);
  });
}

test('la ciudad se mueve, y queda quieta con la pausa global y con movimiento reducido', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 757 });
  await arrive(page);
  await expect(scene(page)).toHaveAttribute('data-city-motion', 'animated');
  const first = await margin(page);
  await page.waitForTimeout(400);
  expect((await margin(page)).equals(first)).toBe(false);

  await page.evaluate(() => window.dispatchEvent(new CustomEvent('lpm:transmission-pause', { detail: true })));
  await expect(scene(page)).toHaveAttribute('data-city-motion', 'static');
  await page.waitForTimeout(200);
  const paused = await margin(page);
  await page.waitForTimeout(400);
  expect((await margin(page)).equals(paused)).toBe(true);

  await page.evaluate(() => window.dispatchEvent(new CustomEvent('lpm:transmission-pause', { detail: false })));
  await expect(scene(page)).toHaveAttribute('data-city-motion', 'animated');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(scene(page)).toHaveAttribute('data-city-motion', 'static');
  await page.waitForTimeout(200);
  const still = await margin(page);
  await page.mouse.move(1770, 450);
  await page.waitForTimeout(400);
  expect((await margin(page)).equals(still)).toBe(true);
});

test('cada etapa enciende más ciudad, hasta la venta', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1920, height: 757 });
  await arrive(page);
  const light = async (stage: number) => {
    await page.locator('.story-stages button').nth(stage).click();
    await expect(page.locator('.story')).toHaveAttribute('data-stage', String(stage));
    await page.mouse.move(2, 2);
    await centre(page);
    await page.waitForTimeout(300);
    const image = (await margin(page)).toString('base64');
    return page.evaluate(async source => {
      const picture = new Image(); picture.src = `data:image/png;base64,${source}`; await picture.decode();
      const canvas = document.createElement('canvas'); canvas.width = picture.width; canvas.height = picture.height;
      const context = canvas.getContext('2d')!; context.drawImage(picture, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      let sum = 0; for (let i = 0; i < data.length; i += 4) sum += data[i];
      return sum / (data.length / 4);
    }, image);
  };
  const first = await light(0), last = await light(6);
  expect(last).toBeGreaterThan(first * 1.2);
});

test('sin WebGL la sección conserva su cielo y su historia', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto('/#sistema');
  await centre(page);
  await expect(page.locator('.system-city')).toBeHidden();
  await expect(page.locator('.story-title')).toBeVisible();
  await expect(scene(page)).toHaveCSS('background-image', /rgb\(21, 54, 241\)/);
});
