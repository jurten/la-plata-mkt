import { expect, test, type Page } from '@playwright/test';

// Tracing stores every film frame at every step, which slows the page to a crawl.
test.use({ trace: 'off' });

const forms = ['marketing', 'technology', 'method'];
const panels = ['#enfoque-marketing', '#enfoque-tecnologia', '#enfoque-metodo'];

async function open(page: Page, path = '/') {
  await page.route('https://js.hs-scripts.com/**', route => route.fulfill({ body: '' }));
  await page.goto(path);
  // Playwright scrolls the page itself if the opening transition still covers its target.
  await expect(page.locator('[data-page-transition]')).toBeHidden();
  await page.evaluate(() => document.fonts.ready);
  const root = page.locator('[data-approach]');
  await expect(root).toHaveAttribute('data-approach-enabled', '');
  return root;
}

async function reach(page: Page) {
  await page.locator('[data-approach-metal]').evaluate(element => {
    const box = element.getBoundingClientRect();
    window.scrollTo({ top: box.top + scrollY + box.height / 2 - innerHeight / 2, behavior: 'instant' });
  });
}

for (const viewport of [{ width: 1440, height: 1000 }, { width: 1440, height: 620 }, { width: 390, height: 844 }, { width: 320, height: 780 }]) {
  test(`el metal cambia de forma con cada pestaña a ${viewport.width}×${viewport.height}`, async ({ page }) => {
    test.setTimeout(75_000); // Five complete changes, some of them drawn without a GPU.
    await page.setViewportSize(viewport);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const root = await open(page, '/#soluciones');
    // Otherwise the timer could reach the next form before the test picks it.
    await root.locator('[data-approach-playback-toggle]').click();
    await reach(page);
    await expect(root).toHaveAttribute('data-approach-films', '3', { timeout: 20_000 });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const scroll = await page.evaluate(() => scrollY);
    // Includes a backwards film and the jump between the first and last forms.
    for (const index of [1, 2, 1, 0, 2]) {
      await root.locator('[data-approach-step]').nth(index).evaluate((link: HTMLElement) => link.click());
      await expect(root).toHaveAttribute('data-approach-morphing', '');
      await expect(root).toHaveAttribute('data-approach-state', forms[index]);
      await expect(root).not.toHaveAttribute('data-approach-morphing', '', { timeout: 6_000 });
      await expect(root.locator(`[data-form="${forms[index]}"]`)).toHaveCSS('opacity', '1');
      await expect(root.locator('[data-approach-canvas]')).toHaveCSS('opacity', '0');
      for (const [other, panel] of panels.entries()) {
        if (other === index) await expect(page.locator(panel)).toBeVisible();
        else await expect(page.locator(panel)).toBeHidden();
      }
      await expect(root.locator('[data-approach-step]').nth(index)).toHaveAttribute('aria-current', 'true');
    }
    // Changing form never moves the page.
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
    expect(await page.evaluate(() => scrollY)).toBe(scroll);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    expect(errors).toEqual([]);
  });
}

for (const path of ['/', '/en/']) {
  for (const viewport of [{ width: 1920, height: 947 }, { width: 1366, height: 650 }, { width: 768, height: 1024 }]) {
    test(`metal y texto llenan mitades iguales a ${viewport.width}×${viewport.height} en ${path}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const root = await open(page, path);
      const stage = (await root.locator('[data-approach-stage]').boundingBox())!;
      const metal = (await root.locator('[data-approach-metal]').boundingBox())!;
      const nav = (await root.locator('.approach-nav').boundingBox())!;
      const middle = stage.x + stage.width / 2;
      expect(stage.height).toBeLessThanOrEqual(viewport.height);
      expect(metal.x + metal.width * .95).toBeLessThanOrEqual(middle);
      expect(metal.width * .9).toBeGreaterThan(stage.width / 2 * .75);
      for (const index of [0, 1, 2]) {
        const copy = root.locator('.approach-copy').nth(index);
        const box = (await copy.boundingBox())!;
        expect(box.x).toBeGreaterThan(middle);
        expect(box.x + box.width).toBeCloseTo(stage.x + stage.width, 0);
        expect(box.y + box.height).toBeLessThanOrEqual(nav.y);
        expect(await copy.locator('h3').evaluate(title => title.scrollWidth <= title.clientWidth)).toBe(true);
        // One line per justified sentence, so none wraps or leaves a stranded word.
        for (const sentence of await copy.locator('.approach-sentence').all()) {
          expect(await sentence.evaluate(line => line.getBoundingClientRect().height / parseFloat(getComputedStyle(line).lineHeight))).toBeCloseTo(1, 1);
        }
        expect(Math.abs(box.y + box.height / 2 - metal.y - metal.height / 2)).toBeLessThan(20);
      }
    });
  }
}

test('el scroll no fija la sección ni cambia la forma', async ({ page }) => {
  const root = await open(page, '/#soluciones');
  await reach(page);
  await root.locator('[data-approach-playback-toggle]').click();
  await expect(root).toHaveAttribute('data-approach-playback', 'paused');
  const stage = root.locator('[data-approach-stage]');
  expect((await stage.boundingBox())!.height).toBeLessThan(1000);
  const before = (await stage.boundingBox())!.y;
  await page.evaluate(() => window.scrollBy({ top: 300, behavior: 'instant' }));
  expect((await stage.boundingBox())!.y).toBeCloseTo(before - 300, 0);
  await page.waitForTimeout(300);
  await expect(root).toHaveAttribute('data-approach-state', 'marketing');
  await expect(root).not.toHaveAttribute('data-approach-morphing', '');
});

test('un cambio de idea a mitad de la transformación termina en la última forma elegida', async ({ page }) => {
  const root = await open(page, '/#soluciones');
  await root.locator('[data-approach-playback-toggle]').click();
  await reach(page);
  await expect(root).toHaveAttribute('data-approach-films', '3', { timeout: 20_000 });
  const pick = (index: number) => root.locator('[data-approach-step]').nth(index).evaluate((link: HTMLElement) => link.click());
  await pick(1);
  await page.waitForTimeout(500);
  await pick(2);
  await page.waitForTimeout(200);
  await pick(0);
  await expect(root).not.toHaveAttribute('data-approach-morphing', '', { timeout: 8_000 });
  await expect(root).toHaveAttribute('data-approach-state', 'marketing');
  await expect(root.locator('canvas')).toHaveAttribute('data-frame', /^(marketing-technology:0|method-marketing:43)$/);
});

test('las direcciones directas abren su servicio', async ({ page }) => {
  for (const [index, panel] of panels.entries()) {
    const root = await open(page, `/${panel}`);
    await expect(root).toHaveAttribute('data-approach-state', forms[index]);
    await expect(page.locator(`${panel} h3`)).toBeInViewport();
    await page.goto('about:blank');
  }
});

test('sin las películas las formas se funden entre sí', async ({ page }) => {
  await page.route(/\/approach\/[a-z]+-[a-z]+-\d+\//, route => route.abort());
  const root = await open(page, '/#soluciones');
  await reach(page);
  await expect(root).toHaveAttribute('data-approach-films', '0');
  await root.locator('[data-approach-step]').nth(1).click();
  await expect(root.locator('[data-form="technology"]')).toHaveCSS('opacity', '1');
  await expect(root.locator('[data-form="marketing"]')).toHaveCSS('opacity', '0');
  await expect(page.locator('#enfoque-tecnologia')).toBeVisible();
});

test('movimiento reducido, pausa del sitio y colores forzados muestran los tres servicios', async ({ page }) => {
  const films: string[] = [];
  page.on('request', request => { if (/\/approach\/[a-z]+-[a-z]+-\d+\//.test(request.url())) films.push(request.url()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://js.hs-scripts.com/**', route => route.fulfill({ body: '' }));
  await page.goto('/#soluciones');
  const root = page.locator('[data-approach]');
  const all = async () => {
    await expect(root).not.toHaveAttribute('data-approach-enabled');
    for (const panel of panels) await expect(page.locator(panel)).toBeVisible();
    for (const panel of panels) await expect(page.locator(panel)).not.toHaveAttribute('inert');
  };
  await page.waitForTimeout(1_500);
  await all();
  expect(films).toEqual([]);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(root).toHaveAttribute('data-approach-enabled', '');
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('lpm:transmission-pause', { detail: true })));
  await all();
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('lpm:transmission-pause', { detail: false })));
  await expect(root).toHaveAttribute('data-approach-enabled', '');
  await page.emulateMedia({ forcedColors: 'active' });
  await all();
});

test('sin JavaScript los tres servicios siguen disponibles', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } });
  const page = await context.newPage();
  await page.goto('/#soluciones');
  for (const panel of panels) {
    await expect(page.locator(`${panel} h3`)).toBeVisible();
    await expect(page.locator(`${panel} .approach-static-art`)).toBeVisible();
  }
  await expect(page.locator('#enfoque-marketing .button')).toHaveAttribute('href', /^https:/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await context.close();
});
