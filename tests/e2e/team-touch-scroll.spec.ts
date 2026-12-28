import { expect, test } from '@playwright/test';

for (const [width, height] of [[390, 844], [768, 1024], [1024, 768]]) {
  test(`el indicador activa las bandas por scroll en una pantalla táctil de ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('[data-team-scroll-mobile]')).toHaveCount(1);
    const roster = page.locator('[data-team-roster]');
    await expect(roster).toHaveAttribute('data-team-ready');
    await page.evaluate(() => document.fonts.ready);

    const range = await page.evaluate(() => {
      const about = document.querySelector<HTMLElement>('.featured-about')!;
      const content = about.querySelector<HTMLElement>('.featured-about__content')!;
      return { start: about.getBoundingClientRect().top + scrollY, length: about.offsetHeight - content.offsetHeight };
    });
    expect(range.length).toBeGreaterThan(height * 2);
    await expect(page.locator('.team-roster__scroll')).toBeVisible();
    for (const [progress, selected] of [[0,0], [.1,0], [.5,1], [.9,2], [1,2], [.5,1], [.1,0], [0,0]]) {
      await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), Math.ceil(range.start + range.length * progress));
      await expect(roster).toHaveAttribute('data-team-selected', String(selected));
      const track = page.locator('[data-team-track]').nth(selected);
      await expect.poll(() => track.getAttribute('style')).toContain('translate3d');
      const initial = await track.getAttribute('style');
      await expect.poll(() => track.getAttribute('style')).not.toBe(initial);
    }
    for (const index of [2, 0, 1]) {
      await page.locator('[data-team-choice]').nth(index).tap();
      await expect(roster).toHaveAttribute('data-team-selected', String(index));
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.team-roster__scroll')).toBeHidden();
    await context.close();
  });
}

test('en escritorio siempre hay una persona destacada y el clic la elige', async ({ page }) => {
  await page.goto('/#nosotros');
  // Playwright scrolls the page itself if the opening transition still covers its target.
  await expect(page.locator('[data-page-transition]')).toBeHidden();
  const roster = page.locator('[data-team-roster]');
  const choices = page.locator('[data-team-choice]');
  await expect(page.locator('.featured-about')).not.toHaveAttribute('data-team-locked');
  await expect(roster).toHaveAttribute('data-team-selected', '0');
  await expect(page.locator('[data-team-band]').first()).toHaveCSS('visibility', 'visible');
  for (const index of [2, 0, 1]) {
    await choices.nth(index).click();
    await expect(roster).toHaveAttribute('data-team-selected', String(index));
    await expect(choices.nth(index)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-team-status]')).toContainText(await choices.nth(index).locator('.flowing-team__name').innerText());
  }
  await page.keyboard.press('ArrowDown');
  await expect(choices.nth(2)).toBeFocused();
  await expect(roster).toHaveAttribute('data-team-selected', '2');
  // Scrolling still drives the selection after a click.
  await page.mouse.wheel(0, -900);
  await expect(roster).not.toHaveAttribute('data-team-selected', '2');
});
