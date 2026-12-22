import { createValueSound } from './about-value-sound';
import { Renderer, Program, Mesh, Triangle, RenderTarget } from 'ogl';
import { vertex, fragment as heroWarpFragment } from './warp-text-shaders';

// Map each shader's last visible change to the same end-of-motion frame.
const finalPhase = [.62, .65, .75];

// Three light narratives. The second pass retains the hero's optical material.
const sculptureFragment = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uResolution;
uniform float uKind;
uniform float uSceneTime;
vec2 turn(vec2 p, float a) { return mat2(cos(a),-sin(a),sin(a),cos(a))*p; }
const vec3 blue=vec3(.10,.28,1.0);
const vec3 sky=vec3(.38,.73,1.0);
const vec3 ice=vec3(.82,.95,1.0);
const float PI=3.14159265359;
vec3 lineLight(float distance,vec3 color) {
  float d=abs(distance);
  return color*(exp(-d*36.0)*.40+exp(-d*110.0)*.75)+ice*exp(-d*520.0)*.9;
}
vec3 orb(vec2 p,float radius,vec3 color) {
  float distance=dot(p,p)/(radius*radius);
  return color*exp(-distance*1.25)*.8+color*exp(-distance*5.0)*.9+ice*exp(-distance*20.0);
}
float resultRadius(float angle) { return .25+.045*cos(angle*4.0); }
float aperture(vec2 p) {
  vec2 q=turn(p,.22);
  return (length(q/vec2(.30,.215))-1.0)*.215;
}
vec3 combine(vec2 p,float phase) {
  float approach=smoothstep(.20,.48,phase);
  float born=smoothstep(.47,${finalPhase[0]},phase);
  float separation=mix(.27,.018,approach);
  float floatY=.025*sin(uSceneTime*.9)*(1.0-approach);
  vec3 sources=orb(p-vec2(-separation,floatY),.105,blue);
  sources+=orb(p-vec2(separation,-floatY),.105,sky);
  float angle=atan(p.y,p.x);
  float outline=length(p)-resultRadius(angle);
  vec3 result=lineLight(outline,mix(blue,sky,.5+.5*sin(angle)));
  result+=orb(p,.13,blue)*.25;
  float contact=exp(-pow((phase-.49)/.04,2.0));
  vec3 flare=orb(p,.18,sky)*contact*.85;
  return sources*(1.0-born)+result*born+flare;
}
vec3 discover(vec2 p,float phase) {
  float reveal=smoothstep(.18,${finalPhase[1]},phase);
  float wipe=mix(-.48,.48,reveal);
  float clarity=1.0-smoothstep(wipe-.065,wipe+.065,p.x);
  float d=aperture(p);
  vec3 blurred=sky*exp(-pow(d/.075,2.0))*.7;
  blurred+=blue*exp(-dot(p,p)/.12)*.24;
  vec3 sharp=lineLight(d,mix(blue,sky,.5+.5*p.y));
  sharp+=orb(p,.045,sky)*.85;
  float scan=exp(-pow((p.x-wipe)/.025,2.0))*exp(-dot(p,p)/.11);
  scan*=smoothstep(.02,.15,reveal)*(1.0-smoothstep(.84,.99,reveal));
  return mix(blurred,sharp,clarity)+ice*scan*.32;
}
vec3 articulate(vec2 p,float phase) {
  float joined=smoothstep(.18,.64,phase);
  float separation=mix(.09,0.0,joined);
  vec3 light=vec3(0.0);
  for(int i=0;i<3;i++) {
    float orientation=PI*.5+float(i)*PI*2.0/3.0;
    vec2 direction=vec2(cos(orientation),sin(orientation));
    vec2 q=p-direction*separation;
    q=turn(q,(1.0-joined)*(float(i)-1.0)*.34);
    float angle=atan(q.y,q.x);
    float delta=atan(sin(angle-orientation),cos(angle-orientation));
    float mask=1.0-smoothstep(PI/3.0-.065,PI/3.0+.065,abs(delta));
    float radius=.26+.04*cos((angle-PI*.5)*3.0);
    vec3 color=i==0?sky:(i==1?blue:mix(blue,sky,.5));
    light+=lineLight(length(q)-radius,color)*mask;
  }
  float resolved=smoothstep(.60,${finalPhase[2]},phase);
  light+=orb(p,.095,sky)*resolved*.4;
  return light;
}
void main() {
  vec2 p=(vUv-.5)*vec2(uResolution.x/uResolution.y,1.0)*.86;
  float phase=mod(uSceneTime,11.0)/11.0;
  float envelope=smoothstep(0.0,.045,phase)*(1.0-smoothstep(.89,.995,phase));
  vec3 light=uKind<.5?combine(p,phase):(uKind<1.5?discover(p,phase):articulate(p,phase));
  vec3 background=vec3(.03137,.05490,.14118);
  // Soft exposure preserves luminous blue edges without blowing out the field.
  vec3 color=background+(1.0-exp(-light*1.35))*envelope;
  fragColor=vec4(color,1.0);
}`;

const playTime = 3.3;
const cycle = 11;
const stagger = 2.2;

function createValueBlob(host: HTMLElement, kind: number, onFailure: () => void) {
  const endTime = finalPhase[kind] * cycle;
  let renderer: Renderer | undefined, target: RenderTarget | undefined;
  let geometry: Triangle | undefined, sculpture: Program | undefined, warp: Program | undefined;
  let sculptureMesh: Mesh | undefined, warpMesh: Mesh | undefined, canvas: HTMLCanvasElement | undefined;
  let failed = false, inactive = true, slot = 0, sceneTime = .88;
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
      sculpture = new Program(gl, { vertex, fragment: sculptureFragment, depthTest: false, depthWrite: false, uniforms: { uResolution: { value: resolution }, uKind: { value: kind }, uSceneTime: { value: sceneTime } } });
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
    // The final half second fades through the shader's navy background.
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
    draw, fallback, available: () => !failed,
    destroy() {
      layout.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('pointercancel', leave);
      host.removeEventListener('pointerdown', ripple);
      canvas?.removeEventListener('webglcontextlost', onContextLost);
      geometry?.remove(); sculpture?.remove(); warp?.remove();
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
  const scenes = hosts.map((host, i) => createValueBlob(host, i, refresh));
  const visible = hosts.map(() => false);
  // Time since each scene started. Negative while it waits for its turn or
  // fades back to the start before a replay. Null until it first plays.
  const clocks = hosts.map<number | null>(() => null);
  const replaying = hosts.map(() => false);
  // Reuses the shader's own fade through navy back to the first frame.
  const rewind = .55;
  let nextStartAt = 0;
  let frame = 0, last = 0, elapsed = 0;
  const page = document.documentElement;
  const active = (i: number) => visible[i] && scenes[i].available();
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
      !page.dataset.navArrival && !page.dataset.navigationPhase && visible.some((_, i) => active(i));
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
