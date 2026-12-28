import { expect, test } from '@playwright/test';

for (const width of [390, 820, 1440]) {
  test(`work gallery uses native vertical flow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/trabajos/');
    await expect(page.locator('[data-work-item]')).toHaveCount(2);
    expect(await page.locator('.work-index-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(width < 701 ? 1 : 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const image of await page.locator('img[data-work-media]').all()) expect(await image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  });
}

test('gallery lists only delivered client work, without filters that would not narrow it', async ({ page }) => {
  for (const route of ['/trabajos/', '/en/work/']) {
    await page.goto(route);
    await expect(page.locator('#brios-veterinaria')).toBeVisible();
    await expect(page.locator('#laumann-asociados')).toBeVisible();
    await expect(page.locator('[id^="proyecto-"]')).toHaveCount(0);
    await expect(page.locator('.work-filters')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(/estudio conceptual|concept stud/i);
  }
  expect((await page.request.get('/trabajos/proyecto-juridico/')).status()).toBe(404);
});

test('project opens a full case, retains its language and returns to its source', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/trabajos/');
  await page.locator('#laumann-asociados [data-work-link]').click();
  await expect(page).toHaveURL('/trabajos/laumann-asociados/');
  await expect(page.locator('h1')).toHaveText('Lo legal, en palabras simples');
  await expect(page.locator('.work-case-reel video[data-work-motion]')).toHaveAttribute('src', /legal-transition.mp4$/);
  await expect.poll(() => page.locator('.work-case-reel video').evaluate(v => !(v as HTMLVideoElement).paused)).toBe(true);
  await page.locator('.work-chapters a[href="#problema"]').click();
  await expect(page.locator('#problema')).toBeInViewport();
  await expect(page.locator('#alcance li')).toHaveCount(5);
  await expect(page.locator('#enlaces a')).toHaveAttribute('href', 'https://laumannasociados.com.ar/');
  await expect(page.locator('[data-language-switcher] a[lang="en"]')).toHaveAttribute('href', /\/en\/work\/laumann-asociados\//);
  await page.locator('[data-work-back]').first().click();
  await expect(page).toHaveURL('/trabajos/#laumann-asociados');
  await expect(page.locator('#laumann-asociados')).toBeInViewport();
  await page.goto('/en/work/laumann-asociados/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#problema h2')).toHaveText('The challenge');
  await expect(page.locator('h1')).toHaveText('Legal matters, in plain words');
  expect(errors).toEqual([]);
});

test('client cases are labelled as delivered work', async ({ page }) => {
  await page.goto('/trabajos/');
  await expect(page.locator('#brios-veterinaria .work-concept-label')).toHaveText('Caso de cliente');
  await page.locator('#brios-veterinaria [data-work-link]').click();
  await expect(page).toHaveURL('/trabajos/brios-veterinaria/');
  await expect(page.locator('h1')).toHaveText('Cuidado cercano, a un mensaje de distancia');
  await expect(page.locator('.work-case-toolbar')).toContainText('Caso de cliente');
  await expect(page.locator('.work-case > .work-case-reel:first-child video[data-work-motion]')).toHaveAttribute('src', /veterinary-transition.mp4$/);
  await expect(page.locator('#enlaces')).toHaveCount(0);
  await expect(page.locator('.work-case-media-pair img').first()).toHaveAttribute('src', /veterinary.webp$/);
  await expect.poll(() => page.locator('.work-case-reel video').evaluate(v => !(v as HTMLVideoElement).paused)).toBe(true);
  await expect(page.locator('#propuesta')).toHaveCount(0);
  // The pieces are a 3D puzzle that locks together on scroll; the labels stay plain text.
  await expect(page.locator('[data-work-puzzle-piece]')).toHaveCount(5);
  await expect(page.locator('.work-puzzle-labels li')).toHaveCount(5);
  await expect(page.locator('.work-puzzle-labels a, .work-puzzle-labels .icon')).toHaveCount(0);
  await page.locator('#alcance').scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollBy(0, 200));
  await expect.poll(() => page.locator('[data-work-puzzle-piece]').evaluateAll(pieces => pieces.every(p => (p as HTMLImageElement).naturalWidth > 0 && getComputedStyle(p).opacity === '1'))).toBe(true);
  await page.evaluate(() => scrollTo(0, 0));
  for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 150); await page.waitForTimeout(40); }
  await expect(page.locator('.television-nav')).toHaveAttribute('data-scroll-hidden', 'true');
  await expect.poll(() => page.locator('.work-chapters').evaluate(el => Math.round(el.getBoundingClientRect().top))).toBe(0);
  await page.goto('/en/work/brios-veterinaria/');
  await expect(page.locator('.work-case-toolbar')).toContainText('Client case');
  await expect(page.locator('[data-language-switcher] a[lang="es-AR"]')).toHaveAttribute('href', /\/trabajos\/brios-veterinaria\//);
});

test('native project zoom is enabled on supporting browsers', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Cross-document View Transitions support');
  await page.addInitScript(() => window.addEventListener('pageswap', event => {
    sessionStorage.setItem('test-work-transition', String(Boolean((event as Event & { viewTransition?: unknown }).viewTransition)));
  }));
  await page.goto('/trabajos/');
  await page.locator('[data-work-link]').first().click();
  await expect(page).toHaveURL('/trabajos/brios-veterinaria/');
  expect(await page.evaluate(() => sessionStorage.getItem('test-work-transition'))).toBe('true');
});

test('curve enhancement restores original media with reduced motion and context loss', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'WebGL support differs in headless Firefox');
  await page.goto('/trabajos/');
  // Only the images on screen are curved: the first row of two.
  await expect(page.locator('[data-work-curved]')).toHaveCount(2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.work-curve-canvas')).toHaveCount(0);
  await expect(page.locator('[data-work-curved]')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('[data-work-curved]')).toHaveCount(2);
  await page.locator('.work-curve-canvas').dispatchEvent('webglcontextlost');
  await expect(page.locator('[data-work-curved]')).toHaveCount(0);
  await expect(page.locator('.work-curve-canvas')).toHaveCount(0);
});

test('no-JavaScript visitors can read the gallery and open complete cases', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/trabajos/');
  await expect(page.locator('.work-filters')).toBeHidden();
  await expect(page.locator('[data-work-item]')).toHaveCount(2);
  await page.locator('[data-work-link]').last().click();
  await expect(page.locator('h1')).toHaveText('Lo legal, en palabras simples');
  await expect(page.locator('#alcance')).toContainText('Formulario de consulta');
  await expect(page.locator('[data-work-curved]')).toHaveCount(0);
  await context.close();
});

test('homepage retains its original portfolio and team behavior', async ({ page }) => {
  await page.goto('/#nosotros');
  await expect(page.locator('[data-portfolio-reveal]')).toHaveAttribute('data-enhanced', 'true');
  await expect(page.locator('#nosotros')).toBeInViewport();
  const content = page.locator('.featured-about__content');
  const scrollTo = async (progress: number) => page.locator('.featured-about').evaluate((el, progress) => {
    const child = el.firstElementChild as HTMLElement;
    const root = el.closest('[data-portfolio-reveal]') as HTMLElement;
    const exit = parseFloat(root.style.getPropertyValue('--featured-exit-distance'));
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + exit + (el.clientHeight - child.clientHeight - exit) * progress, behavior: 'instant' });
  }, progress);
  await scrollTo(.7);
  await expect.poll(() => content.evaluate(el => Number((el as HTMLElement).style.getPropertyValue('--team-scroll-progress')))).toBeCloseTo(.7, 1);
  await scrollTo(.2);
  await expect.poll(() => content.evaluate(el => Number((el as HTMLElement).style.getPropertyValue('--team-scroll-progress')))).toBeCloseTo(.2, 1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('[data-portfolio-reveal]')).not.toHaveAttribute('data-enhanced');
});
