import { createValueSound } from './about-value-sound';
import { Renderer, Program, Mesh, Triangle, RenderTarget, Texture } from 'ogl';
import { vertex, fragment as heroWarpFragment } from './warp-text-shaders';

// Map each shader's last visible change to the same end-of-motion frame.
const finalPhase = [.62, .65, .75];

// Drops of liquid chrome that become the object each value stands for. The metal
// takes the object's outline and relief from its shape map, then settles into the
// rendered object. The second pass keeps the hero's optical material.
const sculptureFragment = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uResolution;
uniform float uKind;
uniform float uSceneTime;
uniform sampler2D uObject;
uniform sampler2D uShape;
const float SIZE=.83;
// A sphere's profile: distance at the rim, level at the centre so no point shows.
float drop(vec2 p,vec2 center,float radius) {
  float d=length(p-center);
  return d>radius?radius-d:(radius*radius-d*d)/(2.0*radius);
}
float join(float a,float b,float k) {
  float h=clamp(.5+.5*(a-b)/k,0.0,1.0);
  return mix(b,a,h)+k*h*(1.0-h);
}
float ripple(vec2 p) {
  return sin(p.x*9.0+uSceneTime*1.7)*sin(p.y*8.0-uSceneTime*1.3)+.5*sin((p.x+p.y)*15.0+uSceneTime*2.3);
}
// Two perspectives meet.
float combine(vec2 p,float phase) {
  float approach=smoothstep(.10,.46,phase);
  float apart=mix(.27,.11,approach);
  float drift=.028*sin(uSceneTime*.9)*(1.0-approach);
  return join(drop(p,vec2(-apart,drift),.20),drop(p,vec2(apart,-drift),.20),.10);
}
// One closed drop opens into a lens.
float discover(vec2 p,float phase) {
  float spread=smoothstep(.12,.44,phase);
  vec2 center=mix(vec2(0.0),vec2(-.10,.10),spread);
  return drop(p,center,mix(.22,.27,spread));
}
// Three parts find their place, already in the positions of the gears.
float articulate(vec2 p,float phase) {
  float approach=smoothstep(.12,.52,phase);
  vec2 a=mix(vec2(-.27,-.15),vec2(-.129,-.133),approach);
  vec2 b=mix(vec2(.05,.27),vec2(.042,.228),approach);
  vec2 c=mix(vec2(.34,-.10),vec2(.232,-.029),approach);
  return join(join(drop(p,a,.21),drop(p,b,.14),.04),drop(p,c,.145),.04);
}
// Depth inside the metal, positive within it.
float metal(vec2 p,float phase) {
  return uKind<.5?combine(p,phase):(uKind<1.5?discover(p,phase):articulate(p,phase));
}
float relief(float depth) {
  if(depth<0.0) return depth*3.0;
  return sqrt(.4*depth);
}
// A studio of white softboxes and black flags, in neutral silver.
vec3 chrome(vec3 n) {
  vec3 r=reflect(vec3(0.0,0.0,-1.0),n);
  float sweep=r.y+r.x*.28;
  float light=mix(.24,.66,smoothstep(-.7,.7,sweep));
  light+=.52*smoothstep(.22,.42,sweep)*(1.0-smoothstep(.62,.84,sweep));
  light-=.36*smoothstep(-.56,-.38,sweep)*(1.0-smoothstep(-.24,-.10,sweep));
  light+=.34*smoothstep(-.90,-.78,sweep)*(1.0-smoothstep(-.70,-.58,sweep));
  light+=.26*smoothstep(.55,.80,r.x)*(1.0-smoothstep(.88,.98,r.x));
  light*=mix(.22,1.0,smoothstep(.04,.42,n.z));
  return vec3(.985,.99,1.0)*clamp(light,.04,1.0);
}
void main() {
  vec2 p=(vUv-.5)*vec2(uResolution.x/uResolution.y,1.0)*.86;
  float phase=mod(uSceneTime,11.0)/11.0;
  float envelope=smoothstep(0.0,.045,phase)*(1.0-smoothstep(.89,.995,phase));
  float finish=uKind<.5?${finalPhase[0]}:(uKind<1.5?${finalPhase[1]}:${finalPhase[2]});
  float form=smoothstep(finish-.24,finish-.055,phase);
  float settle=smoothstep(finish-.13,finish,phase);

  vec2 uv=p/SIZE+.5;
  vec2 inside=step(vec2(0.0),uv)*step(uv,vec2(1.0));
  float within=inside.x*inside.y;
  vec4 shape=texture(uShape,clamp(uv,0.0,1.0));
  float objectDepth=(shape.r-.5)*.4*SIZE-(1.0-within)*length(uv-clamp(uv,0.0,1.0));

  // The surface is restless only while it changes form.
  float restless=.25+form*(1.0-form)*4.0;
  float wave=ripple(p)*.0065*restless*(1.0-settle);
  float free=metal(p,phase);
  float depth=mix(free,objectDepth,form)+wave;

  const vec2 e=vec2(.004,0.0);
  float hx=relief(metal(p+e.xy,phase)+ripple(p+e.xy)*.0065*restless)-relief(metal(p-e.xy,phase)+ripple(p-e.xy)*.0065*restless);
  float hy=relief(metal(p+e.yx,phase)+ripple(p+e.yx)*.0065*restless)-relief(metal(p-e.yx,phase)+ripple(p-e.yx)*.0065*restless);
  vec3 liquid=normalize(vec3(-hx,-hy,e.x*2.0));
  vec2 tilt=shape.gb*2.0-1.0;
  vec3 solid=vec3(tilt,sqrt(max(.02,1.0-dot(tilt,tilt))));
  vec3 n=normalize(mix(liquid,solid,form));

  float pixel=.86/uResolution.y;
  float cover=smoothstep(-pixel,pixel,depth);
  vec4 poured=vec4(chrome(n)*cover,cover);

  // The finished object surfaces through the metal, from the upper left.
  vec4 object=texture(uObject,clamp(uv+tilt*.03*(1.0-settle),0.0,1.0))*within;
  float front=dot(p,vec2(.55,-.55))+ripple(p)*.03+.5;
  float surfaced=smoothstep(front-.16,front+.16,settle*1.5-.25);
  fragColor=mix(poured,object,surfaced)*envelope;
}`;

const playTime = 3.3;
const cycle = 11;
const stagger = 2.2;

function createValueBlob(host: HTMLElement, kind: number, onReady: () => void, onFailure: () => void) {
  const endTime = finalPhase[kind] * cycle;
  let renderer: Renderer | undefined, target: RenderTarget | undefined;
  let objectTexture: Texture | undefined, shapeTexture: Texture | undefined;
  let geometry: Triangle | undefined, sculpture: Program | undefined, warp: Program | undefined;
  let sculptureMesh: Mesh | undefined, warpMesh: Mesh | undefined, canvas: HTMLCanvasElement | undefined;
  let failed = false, inactive = true, slot = 0, sceneTime = .88;
  // The still image doubles as the texture, so the object is downloaded once.
  const object = host.querySelector<HTMLImageElement>('.about-value__still')!;
  const shape = new Image();
  let loaded = false;
  shape.src = host.dataset.valueShape!;
  Promise.all([object.decode(), shape.decode()]).then(() => { loaded = true; onReady(); }, () => onContextLost());
  let previous = -1;
  const resolution = new Float32Array([1, 1]);
  const clicks = Array.from({ length: 4 }, () => [0.5, 0.5, 0, 0]);
  const pointer = { x: .5, y: .5, tx: .5, ty: .5, active: 0, target: 0 };
  const fallback = () => {
    inactive = true;
    host.removeAttribute('data-value-warp-ready');
    if (canvas) canvas.hidden = true;
  };
  const onContextLost = () => {
    failed = true;
    host.setAttribute('data-value-failed', '');
    fallback();
    onFailure();
  };
  function updateStage() {
    const phase = sceneTime / 11;
    const stages = kind === 0 ? ['separate', 'merging', 'created'] : kind === 1 ? ['blurred', 'revealing', 'clear'] : ['parts', 'connecting', 'whole'];
    if (canvas) canvas.dataset.sceneStage = phase < .2 ? stages[0] : sceneTime < endTime ? stages[1] : stages[2];
  }
  function render() {
    if (!renderer || !warpMesh || !sculptureMesh || !target || !canvas || failed || inactive) return;
    renderer.render({ scene: sculptureMesh, target });
    renderer.render({ scene: warpMesh });
    canvas.hidden = false;
    host.setAttribute('data-value-warp-ready', '');
  }
  function resize() {
    if (!renderer || !target || !sculptureMesh || !warp) return;
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height);
    resolution.set([width, height]);
    target.setSize(renderer.gl.canvas.width, renderer.gl.canvas.height);
    render();
  }
  function createRenderer() {
    if (failed) return false;
    if (renderer) return true;
    try {
      renderer = new Renderer({ webgl: 2, alpha: true, depth: false, stencil: false, premultipliedAlpha: true, dpr: Math.min(devicePixelRatio || 1, 1.5), powerPreference: 'low-power' });
      if (!renderer.isWebgl2) throw Error('Static fallback');
      const gl = renderer.gl;
      canvas = gl.canvas;
      canvas.className = 'about-value__canvas';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.addEventListener('webglcontextlost', onContextLost);
      host.append(canvas);
      gl.clearColor(0, 0, 0, 0);
      target = new RenderTarget(gl, { width: 1, height: 1, depth: false, premultiplyAlpha: true });
      geometry = new Triangle(gl);
      objectTexture = new Texture(gl, { image: object, premultiplyAlpha: true, minFilter: gl.LINEAR_MIPMAP_LINEAR });
      shapeTexture = new Texture(gl, { image: shape, generateMipmaps: false, minFilter: gl.LINEAR });
      sculpture = new Program(gl, { vertex, fragment: sculptureFragment, depthTest: false, depthWrite: false, uniforms: { uResolution: { value: resolution }, uKind: { value: kind }, uSceneTime: { value: sceneTime }, uObject: { value: objectTexture }, uShape: { value: shapeTexture } } });
      warp = new Program(gl, { vertex, fragment: heroWarpFragment, transparent: true, depthTest: false, depthWrite: false, uniforms: {
        uTextTexture: { value: target.texture }, uResolution: { value: resolution }, uPointer: { value: new Float32Array([.5, .5]) }, uPointerActive: { value: 0 },
        uTime: { value: kind * 2.7 }, uWarpStrength: { value: .45 }, uWarpScale: { value: 1 }, uSpeed: { value: .55 },
        uPointerInfluence: { value: .43 }, uPointerStrength: { value: .42 }, uRefraction: { value: .012 }, uChromatic: { value: .25 }, uLensSplit: { value: 1.65 },
        uRipple: { value: .6 }, uMotion: { value: 0 }, uLens: { value: 0 }, uIntro: { value: 0 }, uReveal: { value: 1 }, uBackdrop: { value: 0 }, uClicks: { value: clicks },
      } });
      if (![sculpture, warp].every(program => gl.getProgramParameter(program.program, gl.LINK_STATUS))) throw Error('Static fallback');
      sculptureMesh = new Mesh(gl, { geometry, program: sculpture });
      warpMesh = new Mesh(gl, { geometry, program: warp });
      resize();
      if (canvas) canvas.dataset.animationState = 'idle';
      updateStage();
      return true;
    } catch { onContextLost(); return false; }
  }
  function draw(seconds: number, dt: number) {
    inactive = false;
    if (!createRenderer() || !canvas || !warp || !sculpture) return;
    const progress = Math.min(playTime, Math.max(0, seconds));
    // The final half second fades the object out and the drops back in.
    const reset = Math.max(0, (seconds - (cycle - .55)) / .55);
    const next = reset ? (8.8 + reset * 3.08) % cycle : .88 + (endTime - .88) * (progress / playTime);
    const interactive = pointer.active > .001 || pointer.target || clicks.some(click => click[3]);
    if (next === previous && !interactive && !canvas.hidden) return;
    previous = sceneTime = next;
    canvas.dataset.animationState = seconds < 0 ? 'waiting' : seconds < playTime ? 'playing' : reset ? 'resetting' : 'holding';
    updateStage();
    sculpture.uniforms.uSceneTime.value = sceneTime;
    const follow = 1 - Math.exp(-dt / .13);
    pointer.x += (pointer.tx - pointer.x) * follow;
    pointer.y += (pointer.ty - pointer.y) * follow;
    pointer.active += (pointer.target - pointer.active) * follow;
    warp.uniforms.uPointer.value.set([pointer.x, pointer.y]);
    warp.uniforms.uPointerActive.value = pointer.active;
    warp.uniforms.uTime.value = kind * 2.7 + progress;
    warp.uniforms.uMotion.value = 1;
    clicks.forEach(click => { if (click[3]) { click[2] += dt; if (click[2] > 1.6) click[3] = 0; } });
    render();
  }
  const locate = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    pointer.tx = (event.clientX - rect.left) / rect.width;
    pointer.ty = 1 - (event.clientY - rect.top) / rect.height;
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    locate(event);
    pointer.target = 1;
  };
  const leave = () => { pointer.target = 0; };
  const ripple = (event: PointerEvent) => {
    if (event.button !== 0 || !canvas || canvas.hidden) return;
    locate(event);
    const click = clicks[slot++ % clicks.length];
    click[0] = pointer.tx; click[1] = pointer.ty; click[2] = 0; click[3] = 1;
  };
  const layout = new ResizeObserver(resize);
  layout.observe(host);
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerleave', leave);
  host.addEventListener('pointercancel', leave);
  host.addEventListener('pointerdown', ripple);
  return {
    draw, fallback, available: () => !failed, ready: () => loaded,
    destroy() {
      layout.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('pointercancel', leave);
      host.removeEventListener('pointerdown', ripple);
      canvas?.removeEventListener('webglcontextlost', onContextLost);
      geometry?.remove(); sculpture?.remove(); warp?.remove();
      for (const texture of [objectTexture, shapeTexture]) if (renderer && texture) renderer.gl.deleteTexture(texture.texture);
      if (renderer && target) {
        renderer.gl.deleteFramebuffer(target.buffer);
        target.textures.forEach(texture => renderer!.gl.deleteTexture(texture.texture));
      }
      renderer?.gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas?.remove();
    },
  };
}

export function initValueBlobs(root: HTMLElement) {
  const staticMode = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const stacked = matchMedia('(max-width: 760px)');
  const hosts = [...root.querySelectorAll<HTMLElement>('[data-value-visual]')];
  const sound = createValueSound();
  const scenes = hosts.map((host, i) => createValueBlob(host, i, refresh, refresh));
  const visible = hosts.map(() => false);
  // Time since each scene started. Negative while it waits for its turn or
  // fades back to the start before a replay. Null until it first plays.
  const clocks = hosts.map<number | null>(() => null);
  const replaying = hosts.map(() => false);
  // Reuses the shader's own fade back to the first frame.
  const rewind = .55;
  let nextStartAt = 0;
  let frame = 0, last = 0, elapsed = 0;
  const page = document.documentElement;
  const active = (i: number) => visible[i] && scenes[i].available();
  // The visible scenes start together once their metal has loaded, so their order holds.
  const loading = () => scenes.some((scene, i) => active(i) && !scene.ready());
  // Marks a finished scene so the cursor shows it can be replayed.
  const setReplayable = (i: number, value: boolean) => {
    if (hosts[i].hasAttribute('data-value-replayable') !== value) hosts[i].toggleAttribute('data-value-replayable', value);
  };

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (last && now - last < 1000 / 30 - 1) return;
    const dt = last ? (now - last) / 1000 : 0;
    last = now;
    elapsed += dt;
    scenes.forEach((scene, i) => {
      if (!active(i)) return;
      // Stagger simultaneous mobile starts so the endings stay distinct,
      // even if audio is unlocked halfway through the animation.
      if (clocks[i] === null) {
        if (stacked.matches) {
          if (elapsed < nextStartAt) { scene.draw(-1, dt); return; }
          nextStartAt = elapsed + .6;
        }
        // On desktop the three play once as a staggered sequence.
        clocks[i] = stacked.matches ? 0 : -i * stagger;
      } else clocks[i]! += dt;
      const position = clocks[i]!;
      if (position >= 0) replaying[i] = false;
      setReplayable(i, position >= playTime);
      // Play once and hold the final shape. Only a click or tap replays it.
      scene.draw(replaying[i] ? cycle + position : Math.min(position, playTime + .5), dt);
      // Each sound spans the whole movement and resolves with the shape. It
      // follows the animation clock, so it can join after a pause or click.
      if (position >= 0 && position < playTime && scene.available()) sound.play(i, position);
    });
  }

  function refresh() {
    const available = !staticMode.matches && scenes.some(scene => scene.available());
    if (!available) {
      scenes.forEach(scene => scene.fallback());
      hosts.forEach((_, i) => setReplayable(i, false));
    }
    const run = available && !document.hidden && !root.closest('[inert]') &&
      !page.dataset.navArrival && !page.dataset.navigationPhase && !loading() && visible.some((_, i) => active(i));
    if (!run) {
      cancelAnimationFrame(frame);
      last = frame = 0;
      sound.silence();
    } else if (!frame) frame = requestAnimationFrame(tick);
    visible.forEach((_, i) => { if (!active(i)) sound.stop(i); });
  }
  const events = new AbortController();
  const options = { signal: events.signal };
  // Same-origin navigation can carry the visitor's click into this document.
  // If the browser requires a fresh gesture, retry within the next real click.
  const unlock = () => { if (!staticMode.matches) sound.unlock(); };
  // A click or tap on a finished illustration replays it with its sound.
  // Interacting while it waits or moves never restarts it.
  hosts.forEach((host, i) => host.addEventListener('pointerdown', event => {
    if (!event.isTrusted || event.button !== 0 || !active(i) || staticMode.matches) return;
    const position = clocks[i];
    if (position === null || position < playTime) return;
    unlock();
    sound.rearm(i);
    clocks[i] = -rewind;
    replaying[i] = true;
  }, options));
  if (navigator.userActivation?.hasBeenActive) unlock();
  document.addEventListener('click', event => {
    if (event.isTrusted) unlock();
  }, { ...options, capture: true, passive: true });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) visible[hosts.indexOf(entry.target as HTMLElement)] = entry.intersectionRatio >= .25;
    refresh();
  }, { threshold: .25 });
  hosts.forEach(host => observer.observe(host));
  const state = new MutationObserver(refresh);
  state.observe(page, { attributes: true, attributeFilter: ['data-nav-arrival', 'data-navigation-phase'] });
  state.observe(root.closest('main')!, { attributes: true, attributeFilter: ['inert'] });
  staticMode.addEventListener('change', refresh, options);
  stacked.addEventListener('change', refresh, options);
  document.addEventListener('visibilitychange', refresh, options);
  window.addEventListener('pageshow', refresh, options);
  refresh();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    state.disconnect();
    events.abort();
    scenes.forEach(scene => scene.destroy());
    sound.destroy();
  };
}
