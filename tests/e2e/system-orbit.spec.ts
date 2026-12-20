import { expect, test } from '@playwright/test';

for (const edge of ['top', 'bottom']) {
test(`la escena ocupa todo el ancho y el borde ${edge} respeta la pausa global y movimiento reducido`, async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#sistema');
  const scene = page.locator('[data-system-orbit]');
  const transition = scene.locator('.system-orbit-transition').nth(edge === 'top' ? 0 : 1);
  const blob = transition.locator('[data-orbit-blob]');
  await transition.scrollIntoViewIfNeeded();
  const box = (await scene.boundingBox())!;
  expect(box.x).toBe(0);
  expect(box.width).toBe(1920);
  await expect(scene).toHaveCSS('border-radius', '0px');
  await expect(scene.locator('.system-orbit-stars span')).toHaveCount(170);
  const initial = await blob.getAttribute('d');
  await expect.poll(() => blob.getAttribute('d')).not.toBe(initial);
  await expect(scene.locator('[data-orbit-toggle]')).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('lpm:transmission-pause', { detail: true })));
  await transition.scrollIntoViewIfNeeded();
  const frozen = await blob.getAttribute('d');
  await page.waitForTimeout(180);
  expect(await blob.getAttribute('d')).toBe(frozen);
  // Reduced motion restores the static contour once the media change arrives, then holds it.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // The static contour uses whole-number coordinates; the animated one has decimals.
  await expect.poll(() => blob.getAttribute('d')).not.toContain('.');
  const reduced = await blob.getAttribute('d');
  await page.waitForTimeout(180);
  expect(await blob.getAttribute('d')).toBe(reduced);
  await page.screenshot({ path: `artifacts/system-orbit/full-width-stars-${edge}.png` });
});
}

const ringAngle = (orbit: import('@playwright/test').Locator) =>
  orbit.locator('.system-orbit-concepts').evaluate(el => Number(/rotateY\(([-\d.e]+)deg\)/.exec(el.style.transform)?.[1] ?? NaN));

test('el cilindro horizontal sale por ambos bordes y sigue girando al pasar el cursor', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#sistema');
  const orbit = page.locator('[data-system-orbit]');
  await orbit.scrollIntoViewIfNeeded();
  await expect(orbit.locator('[data-orbit-stage]')).toHaveAttribute('data-orbit-ready', '');
  const originals = orbit.locator('[data-orbit-item]:not([data-orbit-clone])');
  await expect(originals.locator('strong')).toHaveText(['Publicidad', 'Web', 'Consulta', 'Comunicación', 'CRM', 'Proceso', 'Venta']);
  // The second lap is decorative: hidden from assistive tech and out of the tab order.
  const clones = orbit.locator('[data-orbit-clone]');
  await expect(clones).toHaveCount(7);
  for (const clone of await clones.all()) {
    await expect(clone).toHaveAttribute('aria-hidden', 'true');
    expect(await clone.evaluate(el => (el as HTMLElement).inert)).toBe(true);
  }
  await expect(orbit.locator('[id^="system-orbit-description-"]')).toHaveCount(7);
  await expect(orbit.locator('.system-cylinder-track path')).toHaveAttribute('d', /^M /);
  const edges = await orbit.evaluate(root => {
    const boxes = [...root.querySelectorAll('[data-orbit-item]')].map(el => el.getBoundingClientRect());
    return { left: boxes.some(box => box.left < 0 && box.right > 0), right: boxes.some(box => box.left < innerWidth && box.right > innerWidth) };
  });
  expect(edges).toEqual({ left: true, right: true });
  const before = await ringAngle(orbit);
  // Hovering the cards must not slow the ring down.
  const stageBox = (await orbit.locator('[data-orbit-stage]').boundingBox())!;
  await page.mouse.move(stageBox.x + stageBox.width / 2, stageBox.y + stageBox.height / 2);
  await expect.poll(() => ringAngle(orbit)).toBeLessThan(before - 1);
  await page.screenshot({ path: 'artifacts/system-orbit/cylinder-desktop.png' });
});

test('arrastre horizontal con inercia y clic para traer un concepto al frente', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1600 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#sistema');
  const orbit = page.locator('[data-system-orbit]');
  await orbit.scrollIntoViewIfNeeded();
  const stage = orbit.locator('[data-orbit-stage]');
  await expect(stage).toHaveAttribute('data-orbit-ready', '');
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + box.width * .3, box.y + box.height * .5);
  const grab = /url\([^)]*\/cursors\/retro-grab\.png[^)]*\) 16 16, grab/;
  const grabbing = /url\([^)]*\/cursors\/retro-grabbing\.png[^)]*\) 16 16, grabbing/;
  await expect(stage).toHaveCSS('cursor', grab);
  await expect(orbit.locator('.system-orbit-card').first()).toHaveCSS('cursor', grab);
  const start = await ringAngle(orbit);
  await page.mouse.down();
  await expect(stage).toHaveCSS('cursor', grabbing);
  await page.mouse.move(box.x + box.width * .65, box.y + box.height * .5, { steps: 16 });
  await expect(stage).toHaveAttribute('data-dragging', '');
  await expect(stage).toHaveCSS('cursor', grabbing);
  await expect(orbit.locator('.system-orbit-card').first()).toHaveCSS('cursor', grabbing);
  // Dragging right turns the ring with the pointer, against the leftward drift.
  expect(await ringAngle(orbit)).toBeGreaterThan(start + 10);
  const released = await ringAngle(orbit);
  await page.mouse.up();
  await expect(stage).not.toHaveAttribute('data-dragging');
  await expect(stage).toHaveCSS('cursor', grab);
  await expect.poll(() => ringAngle(orbit)).toBeGreaterThan(released + .5);
  const cursorResponse = await page.request.get('/cursors/retro-grabbing.png');
  expect(cursorResponse.ok()).toBe(true);
  const cursorBytes = await cursorResponse.body();
  expect(cursorBytes.readUInt32BE(16)).toBe(32);
  expect(cursorBytes.readUInt32BE(20)).toBe(32);
  // Reduced motion makes deliberate click-to-front instant and measurable.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(300);
  // Dispatch on the button itself: a back-facing card can sit behind others at its own coordinates.
  await orbit.getByRole('button', { name: 'Traer CRM al frente' }).dispatchEvent('click');
  const crmItem = orbit.locator('[data-orbit-item="4"]:not([data-orbit-clone])');
  await expect(crmItem).toHaveAttribute('data-front', '');
  await expect(orbit.locator('[data-front]')).toHaveCount(1);
  const crm = (await crmItem.boundingBox())!;
  expect(Math.abs(crm.x + crm.width / 2 - 720)).toBeLessThan(4);
  // Keyboard focus brings the focused concept forward too.
  await orbit.getByRole('button', { name: 'Traer Venta al frente' }).focus();
  await expect(orbit.locator('[data-orbit-item="6"]:not([data-orbit-clone])')).toHaveAttribute('data-front', '');
  await expect(orbit.locator('[data-orbit-toggle]')).toHaveCount(0);
});

for (const width of [320, 390, 701, 768, 820, 1024, 1250, 1280, 1440, 1920]) {
  test(`mantiene el contenido disponible a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#sistema');
    const orbit = page.locator('[data-system-orbit]');
    await orbit.scrollIntoViewIfNeeded();
    const strongs = orbit.locator('[data-orbit-item]:not([data-orbit-clone]) strong');
    await expect(strongs).toHaveCount(7);
    // On the desktop cylinder, cards turned away hide their text until they come round.
    if (width <= 1250) for (const item of await strongs.all()) await expect(item).toBeVisible();
    else await expect(orbit.locator('[data-front] strong')).toBeVisible();
    for (const card of await orbit.locator('.system-orbit-card').all()) {
      expect(await card.evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(orbit.locator('[data-orbit-plane]')).toHaveCount(0);
    if (width === 390) await page.screenshot({ path: 'artifacts/system-orbit/supplied-engine-mobile.png' });
  });
}

test('las tarjetas del frente nunca tapan el título durante una vuelta completa', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  // Reduced motion makes every position deterministic: focus snaps, drags don't coast.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#sistema');
  const orbit = page.locator('[data-system-orbit]');
  await orbit.scrollIntoViewIfNeeded();
  const stage = orbit.locator('[data-orbit-stage]');
  await expect(stage).toHaveAttribute('data-orbit-ready', '');
  const overlaps = () => orbit.evaluate(root => {
    const lines = [...root.querySelectorAll('.system-title-line')].map(el => el.getBoundingClientRect());
    const collisions: string[] = [];
    root.querySelectorAll<HTMLElement>('[data-orbit-item]:not([data-back])').forEach(item => {
      const card = item.getBoundingClientRect();
      if (Math.abs(card.left + card.width / 2 - innerWidth / 2) > innerWidth * .2) return;
      if (item.querySelector('.system-orbit-card')!.scrollHeight > item.clientHeight + 1) collisions.push(`texto ${item.dataset.orbitItem}`);
      lines.forEach((line, index) => {
        if (card.left < line.right && card.right > line.left && card.top < line.bottom && card.bottom > line.top) collisions.push(`${item.dataset.orbitItem} / línea ${index}`);
      });
    });
    return collisions;
  });
  const box = (await stage.boundingBox())!;
  for (const name of ['Publicidad', 'Web', 'Consulta', 'Comunicación', 'CRM', 'Proceso', 'Venta']) {
    await orbit.getByRole('button', { name: `Traer ${name} al frente` }).focus();
    await expect(orbit.locator('[data-front] strong')).toHaveText(name);
    expect(await overlaps(), `${name} al frente`).toEqual([]);
    // Half a slot further on, two cards share the front.
    const half = await orbit.evaluate(root => {
      const radius = parseFloat(getComputedStyle(root.querySelector('[data-orbit-stage]')!).getPropertyValue('--cylinder-radius'));
      return (360 / 14 / 2) * Math.PI * radius / 180;
    });
    await page.locator('body').focus();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - half, box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
    expect(await overlaps(), `entre ${name} y la siguiente`).toEqual([]);
  }
  await page.screenshot({ path: 'artifacts/system-orbit/cylinder-title-clearance.png' });
});

test('el título acompaña al cilindro y cada tarjeta conserva su información', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#sistema');
  const orbit = page.locator('[data-system-orbit]');
  await orbit.scrollIntoViewIfNeeded();
  await expect(orbit.locator('[data-orbit-stage] #system-title')).toHaveText('El sistema completo');
  await expect(orbit.locator('[data-orbit-detail]')).toHaveCount(0);
  const [top, bottom] = await orbit.locator('.system-title-line').all();
  const front = (await orbit.locator('[data-front]').boundingBox())!;
  const topBox = (await top.boundingBox())!;
  const bottomBox = (await bottom.boundingBox())!;
  expect(topBox.y + topBox.height).toBeLessThanOrEqual(front.y);
  expect(bottomBox.y).toBeGreaterThanOrEqual(front.y + front.height);
  for (const card of await orbit.locator('[data-orbit-item]:not([data-orbit-clone]) .system-orbit-card').all()) {
    await expect(card.locator('.system-orbit-description')).toHaveText(/\S/);
    await expect(card.locator('.system-orbit-points > span')).toHaveCount(3);
  }
});

test('sin JavaScript conserva el recorrido completo en orden', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/#sistema');
  const orbit = page.locator('[data-system-orbit]');
  await expect(orbit.locator('li')).toHaveCount(7);
  for (const item of await orbit.locator('strong').all()) await expect(item).toBeVisible();
  await expect(orbit.locator('[data-orbit-toggle]')).toHaveCount(0);
  await context.close();
});
