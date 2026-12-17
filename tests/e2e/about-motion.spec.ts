import { expect, test, type Page } from '@playwright/test';

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader', '--autoplay-policy=document-user-activation-required'] } });

type Cue = { time: number; offset: number; peak: number; duration: number; stages: string[] };
const cues = (page: Page): Promise<Cue[]> => page.locator('html').evaluate(el => JSON.parse(el.dataset.cues ?? '[]'));

test.beforeEach(async ({ page }) => {
  await page.route(/hubspot|hs-scripts|hs-analytics|hs-banner|hscollectedforms/, route => route.abort());
  // Observe actual playback and the visual state on that exact frame.
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
      if (this.context instanceof AudioContext && this.buffer) {
        const root = document.documentElement;
        const records = JSON.parse(root.dataset.cues ?? '[]');
        const stages = [...document.querySelectorAll<HTMLElement>('.about-value__canvas')].map(el =>
          el.dataset.animationState + ':' + el.dataset.sceneStage);
        const peak = this.buffer.getChannelData(0).reduce((v, sample) => Math.max(v, Math.abs(sample)), 0);
        records.push({ time: this.context.currentTime, offset: offset ?? 0, peak, duration: this.buffer.duration, stages });
        root.dataset.cues = JSON.stringify(records);
      }
      start.call(this, when, offset, duration);
    };
  });
});

test('las escenas suenan una vez y solo se repiten con un clic al terminar', async ({ page }) => {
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
  await expect.poll(() => cues(page), { timeout: 6500 }).toHaveLength(3);
  const firstPass = await cues(page);
  // Each sound starts with its scene and lasts the whole movement plus a tail.
  expect(firstPass.map((cue, index) => cue.stages[index].split(':')[0])).toEqual(['playing', 'playing', 'playing']);
  expect(firstPass.every(cue => cue.peak > .05 && cue.peak < .14)).toBeTruthy();
  // Every cue fades out; the closing one rings out longer.
  expect(firstPass.slice(0, 2).every(cue => cue.duration > 4.2 && cue.duration < 4.4)).toBeTruthy();
  expect(firstPass[2].duration).toBeGreaterThan(4.9);
  expect(firstPass[1].offset).toBeLessThan(.15);
  expect(firstPass[2].offset).toBeLessThan(.15);
  expect(firstPass[2].time - firstPass[2].offset - (firstPass[1].time - firstPass[1].offset)).toBeCloseTo(2.2, 0);
  await expect(visuals.last()).not.toHaveAttribute('data-value-replayable');
  await expect(scenes.last()).toHaveAttribute('data-animation-state', 'holding', { timeout: 6000 });
  await expect(visuals.last()).toHaveAttribute('data-value-replayable');
  for (const target of [visuals.last(), scenes.last()]) {
    expect(await target.evaluate(el => getComputedStyle(el).cursor)).toMatch(/retro-hand\.png.*pointer/);
  }
  expect(await visuals.first().evaluate(el => getComputedStyle(el).cursor)).toMatch(/retro-hand\.png/);
  await page.screenshot({ path: 'artifacts/optical/complete.png' });
  // No automatic loop: the final shapes stay and no sound repeats.
  await page.waitForTimeout(8000);
  for (const state of await scenes.evaluateAll(els => els.map(el => (el as HTMLElement).dataset.animationState))) expect(state).toBe('holding');
  expect(await cues(page)).toEqual(firstPass);
  // A click on a finished scene replays only that scene, with its sound.
  await visuals.nth(1).click();
  await expect(scenes.nth(1)).toHaveAttribute('data-animation-state', 'resetting');
  await expect(visuals.nth(1)).not.toHaveAttribute('data-value-replayable');
  await expect(scenes.first()).toHaveAttribute('data-animation-state', 'holding');
  await expect.poll(() => cues(page)).toHaveLength(4);
  const replayed = (await cues(page))[3];
  expect(replayed.offset).toBeLessThan(.15);
  expect(replayed.stages[1]).toMatch(/^(resetting|playing):/);
  await expect(scenes.nth(1)).toHaveAttribute('data-animation-state', 'playing');
  await visuals.nth(1).click();
  await expect(scenes.nth(1)).toHaveAttribute('data-animation-state', 'holding', { timeout: 5000 });
  expect(await cues(page)).toHaveLength(4);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(scenes.first()).toBeHidden();
  await expect(page.locator('.about-value__still').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('la visita directa espera un clic real y se une a la animación en curso', async ({ page }) => {
  await page.goto('/nosotros/');
  const scenes = page.locator('.about-value__canvas');
  await expect(scenes.first()).toHaveAttribute('data-animation-state', 'playing');
  await page.locator('main h1').dispatchEvent('click');
  await page.waitForTimeout(600);
  expect(await cues(page)).toHaveLength(0);
  // A real click unlocks audio without restarting the scenes.
  await page.locator('main h1').click();
  await expect.poll(() => cues(page)).not.toHaveLength(0);
  const [joined] = await cues(page);
  expect(joined.offset).toBeGreaterThan(.05);
  expect(joined.stages.some(stage => stage.startsWith('playing:'))).toBeTruthy();
  await expect(scenes.last()).toHaveAttribute('data-animation-state', 'holding', { timeout: 8000 });
  expect((await cues(page)).every(cue => cue.stages.some(stage => stage.startsWith('playing:')))).toBeTruthy();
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
  await page.goto('/nosotros/');
  await expect(page.locator('.about-value__canvas')).toHaveCount(2);
  await page.locator('main h1').click();
  await expect.poll(() => cues(page), { timeout: 6500 }).toHaveLength(2);
  const [first, second] = await cues(page);
  expect(first.stages[0]).toMatch(/^playing:/);
  // The canvas label can lag one frame behind the clock at the very start.
  expect(second.stages[1]).toMatch(/^(waiting|playing):/);
  expect(second.offset).toBeLessThan(.15);
  // Both sounds align with their own scene starts, which are 600 ms apart.
  expect(second.time - second.offset - (first.time - first.offset)).toBeGreaterThan(.35);
});
