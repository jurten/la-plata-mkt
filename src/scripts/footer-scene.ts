import type { Box, SceneArt, SceneLayout } from '../lib/footer/grain';
import type { createFooterRenderer as CreateRenderer, SceneColors } from '../lib/footer/renderer';
import cathedral from '../assets/footer/cathedral.svg?url';
import museum from '../assets/footer/museum.svg?url';
import tree from '../assets/footer/tree.svg?url';

// The closing landscape. Everything readable is in the HTML; without WebGL or
// scripts the footer keeps its solid sky, its links and its title.
const footer = document.querySelector<HTMLElement>('[data-footer-scene]');
const canvas = footer?.querySelector<HTMLCanvasElement>('.footer-landscape');
const forced = matchMedia('(forced-colors: active)');

if (footer && canvas) {
  const nearby = new IntersectionObserver(entries => {
    if (forced.matches || !entries.some(entry => entry.isIntersecting)) return;
    nearby.disconnect();
    // A failed drawing must never affect the footer's content.
    start(footer, canvas).catch(() => { canvas.hidden = true; });
  }, { rootMargin: '120% 0px' });
  nearby.observe(footer);
}

function measure(footer: HTMLElement): SceneLayout {
  const base = footer.getBoundingClientRect();
  const local = (box: DOMRect): Box => [box.left - base.left, box.top - base.top, box.width, box.height];
  const title = footer.querySelector<HTMLElement>('#contact-title')!;
  const titleBox = local(title.getBoundingClientRect());
  const style = getComputedStyle(title);
  const size = parseFloat(style.fontSize);
  const metrics = document.createElement('canvas').getContext('2d')!;
  metrics.font = `700 ${size}px ${style.fontFamily}`;
  const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = metrics.measureText('H');

  const range = document.createRange();
  const texts = (root: Node) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), found: Text[] = [];
    while (walker.nextNode()) if (walker.currentNode.textContent?.trim()) found.push(walker.currentNode as Text);
    return found;
  };
  const letters = texts(title).flatMap(node => [...node.data].flatMap((text, i) => {
    range.setStart(node, i); range.setEnd(node, i + 1);
    return text.trim() ? [{ text, x: range.getBoundingClientRect().left - base.left }] : [];
  }));

  const clear: Box[] = [];
  for (const node of texts(footer)) {
    if (title.contains(node) || node.parentElement!.closest('.sr-only')) continue;
    // While a heading is still rising into view, use the mask it will fill.
    const mask = node.parentElement!.closest('.text-reveal-line')?.parentElement?.getBoundingClientRect();
    range.selectNodeContents(node);
    for (const box of range.getClientRects()) clear.push(local(mask ? new DOMRect(box.x, mask.y, box.width, mask.height) : box));
  }
  for (const icon of footer.querySelectorAll('svg')) clear.push(local(icon.getBoundingClientRect()));

  const [left, top, width] = local(footer.querySelector('.footer-direct')!.getBoundingClientRect());
  const explore = local(footer.querySelector('.footer-explore')!.getBoundingClientRect());
  const directory = local(footer.querySelector('.footer-directory')!.getBoundingClientRect());
  const columns = explore[0] > left + width;
  return {
    width: Math.round(base.width), height: Math.round(base.height), edge: parseFloat(getComputedStyle(footer).paddingTop),
    word: { family: style.fontFamily, size, baseline: titleBox[1] + (titleBox[3] - ascent - descent) / 2 + ascent, letters },
    clear,
    sky: columns ? { left: left + width + 16, right: explore[0] - 16, top: top - 18 } : { left: 0, right: base.width, top: directory[1] + directory[3] + 20 },
    cathedral: titleBox[0] + Number(title.dataset.cathedral) * size,
    museum: titleBox[0] + Number(title.dataset.museum) * size,
  };
}

async function start(footer: HTMLElement, canvas: HTMLCanvasElement) {
  const load = async (source: string) => { const image = new Image(); image.src = source; await image.decode(); return image; };
  const [{ composeGrain }, { createFooterRenderer }, { parseColor }, ...images] = await Promise.all([
    import('../lib/footer/grain'), import('../lib/footer/renderer'), import('../lib/grain/gl'), load(cathedral), load(museum), load(tree),
    document.fonts.load('700 100px "Radio Canada Big"'),
  ]);
  await document.fonts.ready;
  const art: SceneArt = { cathedral: images[0], museum: images[1], tree: images[2] };
  let renderer: ReturnType<typeof CreateRenderer> = createFooterRenderer(canvas);
  if (!renderer) { canvas.hidden = true; return; }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  let paused = false, visible = false, ready = false, frame = 0, last = 0, time = 0, build = 0;
  let edge = 0, city = 0, edgeArrived = false, cityArrived = false;
  let layout = measure(footer);
  let colors: SceneColors;
  const cursor = { clientX: 0, clientY: 0, moved: -1e6, x: 0, y: 0, force: 0, sweep: 0 };
  // Read once and follow the event: Chrome drops a change that a frame reads first.
  let still = reduced.matches;
  const moving = () => !still && !paused;

  const readColors = () => {
    const style = getComputedStyle(footer);
    const color = (name: string) => parseColor(style.getPropertyValue(name).trim());
    colors = { sky: color('--footer-sky'), lawn: color('--footer-lawn'), deep: color('--footer-deep') };
  };

  function draw(now: number) {
    frame = 0;
    if (!ready || !renderer) return;
    const step = Math.min((now - (last || now)) / 1000, .05);
    last = now;
    if (moving()) {
      const box = canvas.getBoundingClientRect();
      time += step;
      // The page dissolves as its edge arrives; the city waits until it can be seen.
      edgeArrived ||= box.top + layout.edge * .6 < innerHeight;
      cityArrived ||= box.top + layout.word.baseline - layout.word.size * .5 < innerHeight;
      if (edgeArrived) edge = Math.min(1, edge + step / 1.9);
      if (cityArrived) city = Math.min(1, city + step / 2.4);
      const x = cursor.clientX - box.left, y = cursor.clientY - box.top;
      const active = now - cursor.moved < 1400;
      const follow = 1 - Math.exp(-step * 14);
      if (cursor.force < .02) { cursor.x = x; cursor.y = y; }
      const travelled = x - cursor.x;
      cursor.x += travelled * follow; cursor.y += (y - cursor.y) * follow;
      cursor.force += ((active ? 1 : 0) - cursor.force) * (1 - Math.exp(-step * (active ? 9 : 2.4)));
      cursor.sweep += ((active ? Math.max(-.7, Math.min(.7, travelled / 90)) : 0) - cursor.sweep) * (1 - Math.exp(-step * 7));
    } else {
      edge = city = 1; cursor.force = cursor.sweep = 0;
    }
    renderer.draw({ time, edge, city, pointer: { x: cursor.x, y: cursor.y, force: cursor.force, sweep: cursor.sweep } }, colors);
    if (moving() && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  const wake = () => {
    footer.dataset.footerMotion = moving() ? 'animated' : 'static';
    if (!frame && ready && !document.hidden) { last = 0; frame = requestAnimationFrame(draw); }
  };

  async function compose() {
    const mine = ++build;
    layout = measure(footer);
    const grain = await composeGrain(layout, art, () => mine !== build);
    if (!grain || mine !== build || !renderer) return;
    renderer.load(grain, {
      width: layout.width, height: layout.height, edge: layout.edge, left: layout.sky.left, right: layout.sky.right,
      plants: Math.min(1.35, Math.max(.46, layout.word.size / 417)),
    });
    ready = true;
    footer.dataset.footerScene = 'ready';
    wake();
  }

  readColors();
  new IntersectionObserver(entries => { visible = entries.at(-1)!.isIntersecting; if (visible) wake(); }).observe(canvas);
  let settle = 0;
  new ResizeObserver(() => {
    const box = footer.getBoundingClientRect();
    if (Math.round(box.width) === layout.width && Math.round(box.height) === layout.height) return;
    clearTimeout(settle);
    settle = window.setTimeout(() => void compose(), 180);
  }).observe(footer);
  const repaint = () => { readColors(); wake(); };
  dark.addEventListener('change', repaint);
  new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  reduced.addEventListener('change', event => { still = event.matches; wake(); });
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('lpm:transmission-pause', ((event: CustomEvent<boolean>) => { paused = event.detail; wake(); }) as EventListener);
  window.addEventListener('pointermove', event => {
    cursor.clientX = event.clientX; cursor.clientY = event.clientY; cursor.moved = performance.now();
  }, { passive: true });
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); cancelAnimationFrame(frame); frame = 0; ready = false; renderer = undefined; });
  canvas.addEventListener('webglcontextrestored', () => { renderer = createFooterRenderer(canvas); void compose(); });
  await compose();
}
