// Desktop "El sistema completo": the seven concepts stand on a horizontal 3D
// cylinder that is wider than the viewport, so the side cards leave the screen.
// The title lives at the cylinder's centre depth: front cards pass before it
// and back cards behind it. Rendering is plain CSS 3D; this only sets angles.

export interface CylinderOptions {
  /** Whether the ring may drift and respond to scroll on its own. */
  motion: () => boolean;
  /** Global, off-screen or hidden-tab pause. */
  paused: () => boolean;
}

const LAPS = 2; // Each concept appears twice so the ring is dense enough to read as a cylinder.
const DRIFT = 360 / 80; // Degrees per second; one unique pass of seven concepts every 40 s.
const SCROLL_SPIN = .09; // Total degrees of spin per scrolled pixel, once momentum settles.
const FRICTION = 2.6; // Exponential decay per second for drag and scroll momentum.
const TILT = -7; // Seen slightly from above, so the far side rises behind the title.

export function createCylinder(stage: HTMLElement, options: CylinderOptions) {
  const list = stage.querySelector<HTMLOListElement>('.system-orbit-concepts')!;
  const originals = [...list.querySelectorAll<HTMLLIElement>('[data-orbit-item]')];
  const title = stage.querySelector<HTMLElement>('[data-orbit-center]')!;
  // The orbit line, projected in 2D and drawn on the title's plane at the ring's centre depth.
  const svgNS = 'http://www.w3.org/2000/svg';
  const track = document.createElementNS(svgNS, 'svg');
  track.classList.add('system-cylinder-track');
  track.setAttribute('aria-hidden', 'true');
  track.setAttribute('focusable', 'false');
  const trackPath = document.createElementNS(svgNS, 'path');
  track.append(trackPath);
  const clones = Array.from({ length: LAPS - 1 }, () => originals.map(item => {
    const clone = item.cloneNode(true) as HTMLLIElement;
    clone.setAttribute('aria-hidden', 'true');
    clone.inert = true;
    clone.dataset.orbitClone = '';
    clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    clone.querySelectorAll('[aria-describedby]').forEach(node => node.removeAttribute('aria-describedby'));
    return clone;
  })).flat();
  title.prepend(track);
  list.append(...clones);
  const items = [...originals, ...clones];
  const step = 360 / items.length;
  const geometry = { radius: 0, perspective: 0, width: 0, lift: 0 };
  const shown = items.map(() => ({ light: -1, back: false, front: false }));

  let angle = 0; // Ring rotation in degrees; card i faces the viewer when angle = -i * step.
  let velocity = 0;
  let target: number | null = null;
  let hold = 0;
  let last = 0;
  let frame = 0;
  let pointer: { id: number; x: number; moved: boolean; time: number } | null = null;
  let lastScroll = scrollY;
  const controller = new AbortController();
  const { signal } = controller;

  function measure() {
    // The ring's diameter is ~1.5 viewports; cards are sized from the arc between slots.
    const radius = Math.round(innerWidth * .74);
    const cardWidth = Math.round(Math.min(380, Math.max(250, (2 * Math.PI * radius / items.length) * .64)));
    geometry.radius = radius;
    geometry.perspective = Math.round(innerWidth * 2.2);
    geometry.width = cardWidth;
    stage.style.setProperty('--cylinder-radius', `${radius}px`);
    stage.style.setProperty('--cylinder-perspective', `${geometry.perspective}px`);
    stage.style.setProperty('--cylinder-card', `${cardWidth}px`);
    stage.style.setProperty('--cylinder-tilt', `${TILT}deg`);
    // Render the title at its designed size although it sits one radius back.
    stage.style.setProperty('--cylinder-title-scale', String((geometry.perspective + radius) / geometry.perspective));
    // Tilting pushes the front of the ring down; lift it so the front card sits mid-stage.
    geometry.lift = radius * Math.sin((-TILT * Math.PI) / 180);
    items.forEach((item, index) => { item.style.transform = `rotateY(${index * step}deg) translateZ(${radius}px)`; });
    drawTrack();
    render(true);
  }

  function drawTrack() {
    const { radius, perspective, lift } = geometry;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const tilt = (TILT * Math.PI) / 180;
    track.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const points: string[] = [];
    for (let i = 0; i <= 180; i++) {
      const theta = (i / 180) * Math.PI * 2;
      const x = radius * Math.sin(theta);
      const z = radius * Math.cos(theta);
      // Same order as the CSS: rotateX(tilt), then translateZ(-radius) and the lift.
      const y = -z * Math.sin(tilt) - lift;
      const depth = z * Math.cos(tilt) - radius;
      const scale = perspective / (perspective - depth);
      points.push(`${(width / 2 + x * scale).toFixed(1)} ${(height / 2 + y * scale).toFixed(1)}`);
    }
    trackPath.setAttribute('d', `M ${points.join(' L ')} Z`);
  }

  function render(force = false) {
    list.style.transform = `translate(-50%, -50%) translateY(${-geometry.lift}px) translateZ(${-geometry.radius}px) rotateX(${TILT}deg) rotateY(${angle}deg)`;
    const { radius, perspective } = geometry;
    let frontIndex = 0;
    let frontCos = -2;
    items.forEach((item, index) => {
      const phi = ((index * step + angle) * Math.PI) / 180;
      const cos = Math.cos(phi);
      // With perspective a card is seen from behind before it turns 90 degrees.
      const back = cos <= radius / (perspective + radius);
      // Dim with brightness, not opacity, so cards stay solid and nothing shows through them.
      const light = back ? .55 : Math.round((.45 + .55 * Math.max(0, cos) ** 1.6) * 100) / 100;
      if (cos > frontCos) { frontCos = cos; frontIndex = index % originals.length; }
      const state = shown[index];
      if (force || state.light !== light) { item.style.filter = light < 1 ? `brightness(${light})` : ''; state.light = light; }
      if (force || state.back !== back) { item.toggleAttribute('data-back', back); state.back = back; }
    });
    originals.forEach((item, index) => {
      const front = index === frontIndex;
      if (force || shown[index].front !== front) { item.toggleAttribute('data-front', front); shown[index].front = front; }
    });
  }

  function nearest(index: number) {
    const desired = -index * step;
    return desired + 360 * Math.round((angle - desired) / 360);
  }

  function bringToFront(index: number) {
    const destination = nearest(index);
    velocity = 0;
    hold = 4;
    if (!options.motion()) { angle = destination; target = null; render(); return; }
    target = destination;
    wake();
  }

  function tick(time: number) {
    frame = 0;
    const dt = last ? Math.min(.05, (time - last) / 1000) : 0;
    last = time;
    if (options.paused()) { last = 0; return; }
    const moving = options.motion();
    if (target !== null) {
      const delta = target - angle;
      angle += delta * (1 - Math.exp(-dt * 7));
      if (Math.abs(delta) < .05) { angle = target; target = null; }
    } else if (!pointer) {
      angle += velocity * dt;
      velocity *= Math.exp(-dt * FRICTION);
      if (Math.abs(velocity) < .01) velocity = 0;
      if (hold > 0) hold -= dt;
      else if (moving && !stage.matches(':focus-within')) angle -= DRIFT * dt;
    }
    render();
    if (moving || target !== null || velocity !== 0 || pointer || hold > 0) wake();
  }

  function wake() {
    if (!frame && !options.paused()) frame = requestAnimationFrame(tick);
  }

  const degreesPerPixel = () => 180 / (Math.PI * geometry.radius);

  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointer) return;
    pointer = { id: event.pointerId, x: event.clientX, moved: false, time: event.timeStamp };
    target = null;
    velocity = 0;
    wake();
  }, { signal });
  window.addEventListener('pointermove', event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x;
    if (!pointer.moved && Math.abs(dx) < 5) return;
    if (!pointer.moved) {
      pointer.moved = true;
      stage.dataset.dragging = '';
      stage.setPointerCapture?.(event.pointerId);
    }
    const dt = Math.max(1, event.timeStamp - pointer.time) / 1000;
    const delta = dx * degreesPerPixel();
    angle += delta;
    velocity = velocity * .6 + (delta / dt) * .4;
    pointer.x = event.clientX;
    pointer.time = event.timeStamp;
    render();
  }, { signal });
  const release = (event: PointerEvent) => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const dragged = pointer.moved;
    pointer = null;
    delete stage.dataset.dragging;
    if (stage.hasPointerCapture?.(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    if (dragged) {
      velocity = Math.max(-240, Math.min(240, velocity));
      if (!options.motion()) velocity = 0;
      hold = 1.5;
      // Swallow the click that follows a drag so it doesn't bring a card forward.
      const swallow = (stop: Event) => { stop.stopPropagation(); stop.preventDefault(); };
      stage.addEventListener('click', swallow, { capture: true, once: true, signal });
      setTimeout(() => stage.removeEventListener('click', swallow, { capture: true }), 0);
    }
    wake();
  };
  window.addEventListener('pointerup', release, { signal });
  window.addEventListener('pointercancel', release, { signal });

  originals.forEach((item, index) => {
    const button = item.querySelector<HTMLButtonElement>('.system-orbit-card')!;
    button.addEventListener('click', () => bringToFront(index), { signal });
    button.addEventListener('focus', () => bringToFront(index), { signal });
  });
  clones.forEach((item, index) => {
    item.addEventListener('click', () => bringToFront(index % originals.length), { signal });
  });

  window.addEventListener('scroll', () => {
    const dy = scrollY - lastScroll;
    lastScroll = scrollY;
    if (!options.motion() || pointer || target !== null || Math.abs(dy) > 400) return;
    velocity -= dy * SCROLL_SPIN * FRICTION;
    velocity = Math.max(-240, Math.min(240, velocity));
    wake();
  }, { passive: true, signal });

  const resize = new ResizeObserver(() => measure());
  resize.observe(stage);
  stage.dataset.orbitReady = '';
  measure();
  wake();

  return {
    wake,
    bringToFront,
    destroy() {
      controller.abort();
      resize.disconnect();
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      track.remove();
      clones.forEach(clone => clone.remove());
      originals.forEach(item => { item.removeAttribute('style'); item.removeAttribute('data-back'); item.removeAttribute('data-front'); });
      list.removeAttribute('style');
      ['--cylinder-radius', '--cylinder-perspective', '--cylinder-card', '--cylinder-tilt', '--cylinder-title-scale'].forEach(name => stage.style.removeProperty(name));
      delete stage.dataset.orbitReady;
      delete stage.dataset.dragging;
    },
  };
}
