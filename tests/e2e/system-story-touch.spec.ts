import { expect, test } from '@playwright/test';

for (const viewport of [{ width: 390, height: 844 }, { width: 820, height: 1180 }]) {
  test(`las marcas de avance responden al toque a ${viewport.width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto('/#sistema');
    const story = page.locator('.story');
    await story.scrollIntoViewIfNeeded();
    await expect(story).toHaveAttribute('data-story-ready', '');
    const height = (await story.boundingBox())!.height;
    const mark = story.getByRole('button', { name: 'Comunicación' });
    expect((await mark.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await mark.tap();
    await expect(story.locator('#system-stage-3')).toBeVisible();
    await expect(story.locator('#system-stage-0')).toBeHidden();
    await expect(story.getByRole('button', { name: 'Reproducir' })).toBeVisible();
    // Opening a stage never moves the rest of the page.
    expect((await story.boundingBox())!.height).toBeCloseTo(height, 0);
    await context.close();
  });
}

test('el gesto vertical sobre la escena desplaza la página', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto('/#sistema');
  const story = page.locator('.story');
  await story.scrollIntoViewIfNeeded();
  await expect(story).toHaveAttribute('data-story-ready', '');
  await page.waitForTimeout(500);
  const top = await page.evaluate(() => scrollY);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Input.synthesizeScrollGesture', { x: 195, y: 500, yDistance: -260, speed: 1200 });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(top + 120);
  await context.close();
});

test('girar la pantalla conserva la etapa elegida', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto('/#sistema');
  const story = page.locator('.story');
  await story.scrollIntoViewIfNeeded();
  await expect(story).toHaveAttribute('data-story-ready', '');
  await story.getByRole('button', { name: 'Consulta' }).click();
  await page.setViewportSize({ width: 1366, height: 820 });
  await expect(story).toHaveAttribute('data-stage', '2');
  await expect(story.locator('#system-stage-2')).toBeVisible();
});
