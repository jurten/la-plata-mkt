import { expect, test } from '@playwright/test';

for (const viewport of [{ width: 390, height: 844 }, { width: 820, height: 1180 }]) {
  test(`el recorrido baja en vertical y responde al toque a ${viewport.width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto('/#sistema');
    const journey = page.locator('.system-journey');
    await journey.scrollIntoViewIfNeeded();
    await expect(journey).toHaveAttribute('data-journey-ready', '');
    const height = (await journey.boundingBox())!.height;
    const tops = await journey.locator('[data-band]').evaluateAll(bands => bands.map(band => band.getBoundingClientRect().top));
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    expect(new Set(tops).size).toBe(7);
    await journey.locator('[data-band="3"]').tap({ position: { x: viewport.width * .6, y: 12 } });
    await expect(journey.locator('#system-stage-3')).toBeVisible();
    await expect(journey).toHaveAttribute('data-journey', 'resting');
    await expect(journey.locator('[data-node][data-reached]')).toHaveCount(4);
    // Opening a stage never moves the rest of the page.
    expect((await journey.boundingBox())!.height).toBeCloseTo(height, 0);
    await page.screenshot({ path: `artifacts/system-journey/touch-${viewport.width}.png` });
    await context.close();
  });
}

test('el gesto vertical sobre las etapas desplaza la página', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto('/#sistema');
  const journey = page.locator('.system-journey');
  await journey.scrollIntoViewIfNeeded();
  await expect(journey).toHaveAttribute('data-journey-ready', '');
  await page.waitForTimeout(500);
  const top = await page.evaluate(() => scrollY);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Input.synthesizeScrollGesture', { x: 195, y: 500, yDistance: -260, speed: 1200 });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(top + 120);
  await context.close();
});

test('girar la pantalla cambia entre filas y bandas sin perder la etapa', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto('/#sistema');
  const journey = page.locator('.system-journey');
  await journey.scrollIntoViewIfNeeded();
  await expect(journey).toHaveAttribute('data-journey-ready', '');
  await journey.getByRole('button', { name: 'Consulta' }).click();
  await page.setViewportSize({ width: 1366, height: 820 });
  await expect(journey.locator('#system-stage-2')).toBeVisible();
  await expect.poll(() => journey.locator('[data-band]').evaluateAll(bands => new Set(bands.map(band => Math.round(band.getBoundingClientRect().top))).size)).toBe(1);
});
