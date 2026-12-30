import { expect, test, type Page } from '@playwright/test';

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader'] } });

const audioContexts = (page: Page) => page.locator('html').evaluate(el => Number(el.dataset.audioContexts ?? 0));

test.beforeEach(async ({ page }) => {
  await page.route(/hubspot|hs-scripts|hs-analytics|hs-banner|hscollectedforms/, route => route.abort());
  // The page must stay silent: count every audio context it opens.
  await page.addInitScript(() => {
    window.AudioContext = new Proxy(window.AudioContext, {
      construct(target, args) {
        const root = document.documentElement;
        root.dataset.audioContexts = String(Number(root.dataset.audioContexts ?? 0) + 1);
        return Reflect.construct(target, args);
      },
    });
  });
});

test('las escenas se reproducen una vez en silencio y solo se repiten con un clic al terminar', async ({ page }) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await page.locator('.primary-nav a[href="/nosotros/"]').click();
  await expect(page).toHaveURL('/nosotros/');
  const scenes = page.locator('.about-value__canvas');
  const visuals = page.locator('[data-value-visual]');
  await expect(page.locator('[data-value-controls]')).toHaveCount(0);
  await expect(page.locator('.about-values button')).toHaveCount(0);
  await expect(scenes).toHaveCount(3);
  await expect(scenes.first()).toHaveAttribute('data-animation-state', 'playing');
  await expect(scenes.last()).toHaveAttribute('data-animation-state', 'waiting');
  // Interacting mid animation never restarts it.
  await visuals.first().click();
  await expect(scenes.first()).not.toHaveAttribute('data-animation-state', 'resetting');
  await page.screenshot({ path: 'artifacts/optical/desktop.png' });
  await expect(visuals.last()).not.toHaveAttribute('data-value-replayable');
  // The staggered sequence takes 7.7 s to finish.
  await expect(scenes.last()).toHaveAttribute('data-animation-state', 'holding', { timeout: 12000 });
  await expect(visuals.last()).toHaveAttribute('data-value-replayable');
  for (const target of [visuals.last(), scenes.last()]) {
    expect(await target.evaluate(el => getComputedStyle(el).cursor)).toMatch(/retro-hand\.png.*pointer/);
  }
  expect(await visuals.first().evaluate(el => getComputedStyle(el).cursor)).toMatch(/retro-hand\.png/);
  await page.screenshot({ path: 'artifacts/optical/complete.png' });
  // No automatic loop: the final shapes stay.
  await page.waitForTimeout(8000);
  for (const state of await scenes.evaluateAll(els => els.map(el => (el as HTMLElement).dataset.animationState))) expect(state).toBe('holding');
  // A click on a finished scene replays only that scene.
  await visuals.nth(1).click();
  await expect(scenes.nth(1)).toHaveAttribute('data-animation-state', 'resetting');
  await expect(visuals.nth(1)).not.toHaveAttribute('data-value-replayable');
  await expect(scenes.first()).toHaveAttribute('data-animation-state', 'holding');
  await expect(scenes.nth(1)).toHaveAttribute('data-animation-state', 'playing');
  await visuals.nth(1).click();
  await expect(scenes.nth(1)).toHaveAttribute('data-animation-state', 'holding', { timeout: 5000 });
  expect(await audioContexts(page)).toBe(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(scenes.first()).toBeHidden();
  await expect(page.locator('.about-value__still').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('mobile only plays visible illustrations and respects the menu and static preferences', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/about/');
  const images = page.locator('[data-value-visual]');
  await expect(page.getByRole('button', { name: 'Sound' })).toHaveCount(0);
  await expect(images.first().locator('canvas')).toHaveAttribute('data-animation-state', 'playing');
  await expect(images.last().locator('canvas')).toHaveCount(0);
  await page.screenshot({ path: 'artifacts/optical/mobile.png' });
  await page.locator('.menu-toggle').click();
  await page.waitForTimeout(3450);
  await expect(images.first().locator('canvas')).toHaveAttribute('data-animation-state', 'playing');
  await page.keyboard.press('Escape');
  await images.last().evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(images.last().locator('canvas')).toHaveAttribute('data-animation-state', 'playing');
  await expect(images.last().locator('canvas')).toHaveAttribute('data-scene-stage', 'whole');
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(images.last().locator('canvas')).toBeHidden();
  await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'reduce' });
  await page.goto('/nosotros/');
  await expect(page.locator('.about-value__canvas')).toHaveCount(0);
});

test('dos ilustraciones visibles en móvil siguen cada una su propio reloj', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 1040 });
  // Record when each scene starts, since polling is too slow to see the gap.
  await page.addInitScript(() => {
    const starts = new Map<Element, number>();
    new MutationObserver(records => {
      for (const { target } of records) {
        const scene = target as HTMLElement;
        if (scene.dataset.animationState !== 'playing' || starts.has(scene)) continue;
        starts.set(scene, performance.now());
        document.documentElement.dataset.sceneStarts = JSON.stringify([...starts.values()]);
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-animation-state'] });
  });
  await page.goto('/nosotros/');
  await expect(page.locator('.about-value__canvas')).toHaveCount(2);
  const starts = (): Promise<number[]> => page.locator('html').evaluate(el => JSON.parse(el.dataset.sceneStarts ?? '[]'));
  await expect.poll(starts, { timeout: 6500 }).toHaveLength(2);
  const [first, second] = await starts();
  // The starts are 600 ms apart.
  expect(second - first).toBeGreaterThan(350);
  await page.locator('main h1').click();
  expect(await audioContexts(page)).toBe(0);
});
