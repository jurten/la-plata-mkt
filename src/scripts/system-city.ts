import type { CityLayout } from '../lib/system-city/grain';
import type { createCityRenderer as CreateRenderer } from '../lib/system-city/renderer';
import type { Rgb } from '../lib/grain/gl';

// The city behind "El sistema completo". It only listens to the story: each stage
// lights more of the plan. Without WebGL or scripts the solid sky remains.
const scene = document.querySelector<HTMLElement>('[data-system-orbit]');
const canvas = scene?.querySelector<HTMLCanvasElement>('.system-city');

if (scene && canvas) {
  const forced = matchMedia('(forced-colors: active)');
  const nearby = new IntersectionObserver(entries => {
    if (forced.matches || !entries.some(entry => entry.isIntersecting)) return;
    nearby.disconnect();
    // A failed drawing must never affect the story.
    start(scene, canvas).catch(() => { canvas.hidden = true; });
  }, { rootMargin: '120% 0px' });
  nearby.observe(scene);
}

/** How much of the city each stage lights, up to all of it with the sale. */
const LIT = [.34, .46, .58, .7, .86, 1.1, 1.6];

async function start(scene: HTMLElement, canvas: HTMLCanvasElement) {
  const [{ composeCity }, { createCityRenderer, CLEAR_BOXES }, { parseColor }] = await Promise.all([
    import('../lib/system-city/grain'), import('../lib/system-city/renderer'), import('../lib/grain/gl'), document.fonts.ready,
  ]);
  let renderer: ReturnType<typeof CreateRenderer> = createCityRenderer(canvas);
  if (!renderer) { canvas.hidden = true; return; }
  const story = scene.querySelector<HTMLElement>('.story')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  // Read once and follow the event: Chrome drops a change that a frame reads first.
  let still = reduced.matches, paused = scene.dataset.orbitPaused === 'true', visible = false, ready = false;
  let frame = 0, last = 0, time = 0, build = 0;
  let top = 0, bottom = 0, city = 0, wave = 9;
  let topArrived = false, bottomArrived = false, cityArrived = false;
  let stage = Number(story.dataset.stage), lit = LIT[stage];
  let layout = measure();
  let colors: { sky: Rgb; deep: Rgb };
  const clear = new Float32Array(CLEAR_BOXES * 4), weight = new Float32Array(CLEAR_BOXES);
  let captions: number[][] = [];
  const cursor = { clientX: 0, clientY: 0, moved: -1e6, x: 0, y: 0, force: 0 };
  const moving = () => !still && !paused;

  function measure(): CityLayout {
    const base = canvas.getBoundingClientRect(), box = scene.getBoundingClientRect();
    const stagebox = scene.querySelector('.story-stagebox')!.getBoundingClientRect();
    const line = parseFloat(getComputedStyle(scene).getPropertyValue('--line-inset'));
    const wide = stagebox.width >= 640;
    return {
      width: Math.round(base.width), height: Math.round(base.height),
      top: box.top - base.top + line, bottom: box.bottom - base.top - line,
      // The phone stands on the central plaza.
      view: { x: stagebox.left - base.left + stagebox.width * (wide ? .6 : .5), y: stagebox.top - base.top + stagebox.height * .54, span: stagebox.width * (wide ? .72 : 1.15), drop: stagebox.height * .56 },
    };
  }

  /** Fixed text takes the first boxes; the last two are the caption arriving and the one leaving. */
  function measureText() {
    const base = canvas.getBoundingClientRect(), range = document.createRange();
    // The words themselves: their containers are often as wide as the column.
    const box = (node: Element) => {
      const { top, bottom } = node.getBoundingClientRect(), words = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      let left = Infinity, right = -Infinity;
      while (words.nextNode()) {
        range.selectNodeContents(words.currentNode);
        const line = range.getBoundingClientRect();
        if (line.width) { left = Math.min(left, line.left); right = Math.max(right, line.right); }
      }
      return [left - base.left, top - base.top, right - base.left, bottom - base.top];
    };
    captions = [...story.querySelectorAll('.story-moment > span')].map(box);
    [story.querySelector('.story-title')!, story.querySelector('.story-stages')!, story.querySelector('.story-note')!].forEach((node, i) => {
      clear.set(box(node), i * 4); weight[i] = 1;
    });
    clear.set(captions[stage], (CLEAR_BOXES - 2) * 4); weight[CLEAR_BOXES - 2] = 1; weight[CLEAR_BOXES - 1] = 0;
  }

  function readColors() {
    const style = getComputedStyle(scene);
    colors = { sky: parseColor(style.getPropertyValue('--city-sky').trim()), deep: parseColor(style.getPropertyValue('--city-deep').trim()) };
  }

  function draw(now: number) {
    frame = 0;
    if (!ready || !renderer) return;
    const step = Math.min((now - (last || now)) / 1000, .05);
    last = now;
    if (moving()) {
      const box = canvas.getBoundingClientRect();
      time += step;
      topArrived ||= box.top + layout.top * .6 < innerHeight;
      cityArrived ||= box.top + layout.view.y - layout.view.drop * .2 < innerHeight;
      bottomArrived ||= box.top + layout.bottom < innerHeight;
      if (topArrived) top = Math.min(1, top + step / 1.9);
      if (cityArrived) city = Math.min(1, city + step / 2.4);
      if (bottomArrived) bottom = Math.min(1, bottom + step / 1.9);
      wave += step * .85;
      // Light follows the wave outwards, and fades all at once when the story starts again.
      const goal = LIT[stage];
      lit = goal > lit ? Math.min(goal, Math.max(lit, wave)) : goal + (lit - goal) * Math.exp(-step * 3);
      const fade = 1 - Math.exp(-step * 7);
      weight[CLEAR_BOXES - 2] += (1 - weight[CLEAR_BOXES - 2]) * fade;
      weight[CLEAR_BOXES - 1] -= weight[CLEAR_BOXES - 1] * fade;
      const x = cursor.clientX - box.left, y = cursor.clientY - box.top;
      const active = now - cursor.moved < 1400, follow = 1 - Math.exp(-step * 12);
      if (cursor.force < .02) { cursor.x = x; cursor.y = y; }
      cursor.x += (x - cursor.x) * follow; cursor.y += (y - cursor.y) * follow;
      cursor.force += ((active ? 1 : 0) - cursor.force) * (1 - Math.exp(-step * (active ? 8 : 2.4)));
    } else {
      top = bottom = city = 1; lit = LIT[stage]; wave = 9; cursor.force = 0;
      weight[CLEAR_BOXES - 2] = 1; weight[CLEAR_BOXES - 1] = 0;
    }
    renderer.draw({ time, top, bottom, city, lit, wave, pointer: cursor, clear, clearWeight: weight }, colors);
    if (moving() && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  const wake = () => {
    scene.dataset.cityMotion = moving() ? 'animated' : 'static';
    if (!frame && ready && !document.hidden) { last = 0; frame = requestAnimationFrame(draw); }
  };

  async function compose() {
    const mine = ++build;
    const next = measure();
    const grain = await composeCity(next, () => mine !== build);
    if (!grain || mine !== build || !renderer) return;
    layout = next;
    measureText();
    renderer.load(grain, layout);
    ready = true;
    scene.dataset.city = 'ready';
    wake();
  }

  readColors();
  new IntersectionObserver(entries => { visible = entries.at(-1)!.isIntersecting; if (visible) wake(); }).observe(canvas);
  let settle = 0;
  new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    if (Math.round(box.width) === layout.width && Math.round(box.height) === layout.height) return;
    clearTimeout(settle);
    settle = window.setTimeout(() => void compose(), 180);
  }).observe(canvas);
  new MutationObserver(() => {
    const next = Number(story.dataset.stage);
    if (next === stage || !captions.length) { stage = next; return; }
    clear.copyWithin((CLEAR_BOXES - 1) * 4, (CLEAR_BOXES - 2) * 4, (CLEAR_BOXES - 1) * 4);
    weight[CLEAR_BOXES - 1] = weight[CLEAR_BOXES - 2]; weight[CLEAR_BOXES - 2] = 0;
    clear.set(captions[next], (CLEAR_BOXES - 2) * 4);
    stage = next; wave = 0;
    wake();
  }).observe(story, { attributes: true, attributeFilter: ['data-stage'] });
  const repaint = () => { readColors(); wake(); };
  dark.addEventListener('change', repaint);
  new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  reduced.addEventListener('change', event => { still = event.matches; wake(); });
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('lpm:transmission-pause', event => { paused = (event as CustomEvent<boolean>).detail; wake(); });
  window.addEventListener('pointermove', event => { cursor.clientX = event.clientX; cursor.clientY = event.clientY; cursor.moved = performance.now(); }, { passive: true });
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); cancelAnimationFrame(frame); frame = 0; ready = false; renderer = undefined; });
  canvas.addEventListener('webglcontextrestored', () => { renderer = createCityRenderer(canvas); void compose(); });
  await compose();
}
