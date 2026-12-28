import { expect, test, type Page } from '@playwright/test';

// The places that used to leave large empty areas, in the windows of common monitors.
const windows = [{ width: 1366, height: 650 }, { width: 1920, height: 757 }, { width: 1920, height: 950 }];
const box = (page: Page, selector: string) => page.locator(selector).first().evaluate(el => el.getBoundingClientRect().toJSON() as DOMRect);

for (const path of ['/', '/en/']) for (const viewport of windows) {
  test(`los proyectos llenan su panel sin pisar la línea de avance en ${path} a ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(path);
    await expect(page.locator('[data-portfolio-reveal]')).toHaveAttribute('data-enhanced', 'true');
    for (const step of [.5, 1]) {
      await page.evaluate(step => scrollTo({ top: document.querySelector('.featured-work')!.getBoundingClientRect().top + scrollY + step * innerWidth, behavior: 'instant' }), step);
      await expect.poll(() => page.locator('.featured-belt').evaluate(el => Math.round(-el.getBoundingClientRect().left / innerWidth * 100) / 100)).toBeCloseTo(step, 1);
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        const line = document.querySelector('.featured-progress')!.getBoundingClientRect();
        for (const block of document.querySelectorAll<HTMLElement>('.featured-project-inner, .featured-closing > div')) {
          const at = block.getBoundingClientRect();
          if (at.left < -1 || at.right > innerWidth + 1) continue;
          const name = block.querySelector('h3, p')!.textContent;
          if (at.width < innerWidth * .42) found.push(`${name}: narrow`);
          if (at.height < innerHeight * .7) found.push(`${name}: short`);
          for (const part of block.querySelectorAll('h3, p, a, img')) {
            const inner = part.getBoundingClientRect();
            if (inner.bottom > line.top + 1 || inner.bottom > at.bottom + 1 || inner.right > at.right + 1) found.push(`${name}: ${part.className || part.tagName} overflows`);
          }
          // The site capture stays the main thing in its panel.
          const shot = block.querySelector('.featured-shot');
          if (shot && shot.getBoundingClientRect().height < innerHeight * .4) found.push(`${name}: small capture`);
        }
        return found;
      });
      expect(problems, `${step}`).toEqual([]);
    }
  });
}

for (const viewport of windows) {
  test(`el pie y «Cómo trabajamos» ocupan el ancho y entran en ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const footer = await box(page, 'footer .wrap');
    expect(footer.height).toBeLessThanOrEqual(viewport.height);
    const talk = await page.locator('#contact-title').evaluate(el => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect().width; });
    expect(talk).toBeGreaterThan(footer.width * .35);
    // «Cómo trabajamos» answers its title with four steps in one row, each name in one line.
    const how = await page.locator('#como-trabajamos').evaluate(el => ({
      height: el.getBoundingClientRect().height,
      title: el.querySelector('h3')!.getBoundingClientRect().height / parseFloat(getComputedStyle(el.querySelector('h3')!).fontSize),
      tops: new Set([...el.querySelectorAll('.approach-method li')].map(step => Math.round(step.getBoundingClientRect().top))).size,
      steps: [...el.querySelectorAll('.approach-method h4')].map(step => step.textContent),
      cut: [...el.querySelectorAll('.approach-method h4')].filter(step => step.scrollWidth > step.clientWidth || step.clientHeight > parseFloat(getComputedStyle(step).fontSize) * 1.5).length,
    }));
    expect(how.steps).toEqual(['Conversamos', 'Diagnosticamos', 'Definimos', 'Trabajamos']);
    expect(how.tops).toBe(1);
    expect(how.cut).toBe(0);
    expect(how.title).toBeLessThan(1.3);
    expect(how.height).toBeLessThanOrEqual(viewport.height);
  });

  test(`los tres retratos comparten una fila que entra en ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/nosotros/');
    const people = await page.locator('.about-person').evaluateAll(items => items.map(item => item.getBoundingClientRect().toJSON() as DOMRect));
    expect(new Set(people.map(person => Math.round(person.top))).size).toBe(1);
    const heading = await box(page, '.about-team__heading');
    expect(Math.max(...people.map(person => person.bottom)) - heading.top).toBeLessThanOrEqual(viewport.height);
  });
}

for (const width of [820, 1366, 1920]) {
  test(`ningún trabajo queda solo en su fila a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/trabajos/');
    // Filters are offered only when one would narrow the list.
    const filters = page.locator('[data-work-filter]');
    for (let index = -1; index < await filters.count(); index++) {
      if (index >= 0) await filters.nth(index).click();
      const empty = await page.locator('.work-index-grid').evaluate(grid => {
        const rows = new Map<number, number>();
        for (const item of grid.querySelectorAll('[data-work-item]:not([hidden])')) {
          const at = item.getBoundingClientRect();
          rows.set(Math.round(at.top), Math.max(rows.get(Math.round(at.top)) ?? 0, at.right));
        }
        return [...rows.values()].filter(right => right < grid.getBoundingClientRect().right - 2).length;
      });
      expect(empty, `filter ${index}`).toBe(0);
    }
  });
}
