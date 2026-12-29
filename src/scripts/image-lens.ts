import { Renderer, Program, Mesh, Triangle, Texture, Transform } from 'ogl';

// The one scroll effect for still images on the inner pages: a lens centred in the
// viewport bends them while the page moves and lets go when it stops. The radial
// falloff follows the Monopo reference. At rest the ordinary <img> is what shows,
// so nothing stays distorted, resampled or hidden. Native scrolling is untouched.
// Touch screens keep the ordinary images: they scroll the page ahead of scripts, so a
// redrawn image trails the finger and slides over the text around it.
const vertex = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;
const fragment = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uViewport;
uniform vec4 uRect;
uniform vec4 uFit;
uniform float uRadius;
uniform float uStrength;
void main() {
  vec2 point = vec2(vUv.x, 1.0 - vUv.y) * uViewport;
  vec2 fromCentre = point - uViewport * 0.5;
  float radial = min(length(fromCentre) / (uViewport.x * (2.0 / 3.0)), 1.0);
  float falloff = 1.0 - smoothstep(0.0, 1.0, radial * radial);
  vec2 source = uViewport * 0.5 + fromCentre * (1.0 - uStrength * 0.75 * falloff);
  // Rounded rectangle, so bent images keep the corners they have at rest.
  vec2 corner = abs(source - uRect.xy - uRect.zw * 0.5) - uRect.zw * 0.5 + uRadius;
  float edge = length(max(corner, 0.0)) + min(max(corner.x, corner.y), 0.0) - uRadius;
  float alpha = clamp(0.5 - edge, 0.0, 1.0);
  if (alpha <= 0.0) discard;
  vec2 uv = (source - uRect.xy) / uRect.zw * uFit.xy + uFit.zw;
  gl_FragColor = vec4(texture2D(uImage, vec2(uv.x, 1.0 - uv.y)).rgb * alpha, alpha);
}`;

function initImageLens(root: HTMLElement) {
  const images = [...root.querySelectorAll<HTMLImageElement>('img[data-lens-image]')];
  if (!images.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const touch = matchMedia('(pointer: coarse)');
  const viewport = new Float32Array(2);
  const visible = new Set<Element>();
  const entries = new Map<HTMLImageElement, { mesh: Mesh; program: Program }>();
  let renderer: Renderer | undefined, scene: Transform | undefined, geometry: Triangle | undefined;
  let failed = false, leaving = false;
  let frame = 0, lastTime = 0, smoothScroll = scrollY, strength = 0;
  const allowed = () => !failed && !leaving && !reduced.matches && !forced.matches && !touch.matches && !document.hidden;

  function rest() {
    cancelAnimationFrame(frame);
    frame = 0;
    smoothScroll = scrollY;
    strength = 0;
    images.forEach(image => image.removeAttribute('data-lens-bent'));
    if (renderer) renderer.gl.canvas.hidden = true;
  }
  function measure() {
    viewport.set([innerWidth, innerHeight]);
    renderer?.setSize(innerWidth, innerHeight);
  }
  function add(image: HTMLImageElement) {
    if (!renderer || entries.has(image) || !image.complete || !image.naturalWidth) return;
    const { gl } = renderer;
    const texture = new Texture(gl, { image, generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR });
    const program = new Program(gl, { vertex, fragment, transparent: true, depthTest: false, depthWrite: false, uniforms: {
      uImage: { value: texture }, uViewport: { value: viewport }, uRect: { value: new Float32Array(4) },
      uFit: { value: new Float32Array(4) }, uRadius: { value: 0 }, uStrength: { value: 0 },
    } });
    if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) throw new Error('Image lens unavailable');
    const mesh = new Mesh(gl, { geometry: geometry!, program });
    mesh.setParent(scene!);
    // Upload now, before the visitor scrolls, rather than on the first moving frame.
    texture.update();
    entries.set(image, { mesh, program });
  }
  // Called while an image is near the screen, so the first scroll has everything ready.
  function prepare() {
    if (!allowed()) return;
    try {
      if (!renderer) {
        renderer = new Renderer({ alpha: true, premultipliedAlpha: true, depth: false, dpr: Math.min(devicePixelRatio || 1, 1.5), powerPreference: 'low-power' });
        const { canvas } = renderer.gl;
        canvas.className = 'image-lens-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.hidden = true;
        canvas.addEventListener('webglcontextlost', () => { failed = true; rest(); });
        scene = new Transform();
        geometry = new Triangle(renderer.gl);
        root.append(canvas);
        measure();
      }
      images.forEach(image => { if (visible.has(image)) add(image); });
    } catch {
      failed = true;
      rest();
    }
  }
  function draw() {
    const shown: HTMLImageElement[] = [];
    entries.forEach(({ mesh, program }, image) => {
      const box = image.getBoundingClientRect();
      mesh.visible = box.width > 0 && box.height > 0 && box.bottom > -120 && box.top < innerHeight + 120;
      if (!mesh.visible) return;
      shown.push(image);
      const style = getComputedStyle(image);
      const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
      const x = box.width / (image.naturalWidth * scale), y = box.height / (image.naturalHeight * scale);
      const [left, top = left] = style.objectPosition.split(' ').map(value => parseFloat(value) / 100);
      program.uniforms.uRect.value.set([box.left, box.top, box.width, box.height]);
      program.uniforms.uFit.value.set([x, y, (1 - x) * left, (1 - y) * top]);
      program.uniforms.uRadius.value = parseFloat(style.borderTopLeftRadius) || 0;
      program.uniforms.uStrength.value = strength;
    });
    renderer!.render({ scene: scene! });
    renderer!.gl.canvas.hidden = false;
    images.forEach(image => image.toggleAttribute('data-lens-bent', shown.includes(image)));
  }
  function tick(now: number) {
    frame = 0;
    if (!allowed() || !visible.size) { rest(); return; }
    const dt = Math.min(Math.max(now - lastTime, 1), 64);
    lastTime = now;
    const follow = 1 - Math.exp(-dt / 158);
    smoothScroll += (scrollY - smoothScroll) * follow;
    strength += (Math.min(Math.abs(scrollY - smoothScroll) / 2000, .3) - strength) * follow;
    if (Math.abs(scrollY - smoothScroll) < .5 && strength < .0005) { rest(); return; }
    draw();
    frame = requestAnimationFrame(tick);
  }
  function onScroll() {
    if (frame) return;
    if (!allowed() || !visible.size || !entries.size) { smoothScroll = scrollY; return; }
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }
  const near = new IntersectionObserver(list => {
    for (const entry of list) if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
    if (visible.size) prepare(); else rest();
  }, { rootMargin: '120px 0px' });
  images.forEach(image => {
    near.observe(image);
    image.addEventListener('load', prepare);
  });
  const settle = () => { rest(); prepare(); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { rest(); measure(); });
  document.addEventListener('visibilitychange', settle);
  reduced.addEventListener('change', settle);
  forced.addEventListener('change', settle);
  touch.addEventListener('change', settle);
  // A project zoom photographs the real image, never the canvas.
  window.addEventListener('pageswap', () => { leaving = true; rest(); });
  window.addEventListener('pageshow', event => { if (event.persisted) { leaving = false; settle(); } });
}
document.querySelectorAll<HTMLElement>('[data-image-lens]').forEach(initImageLens);
