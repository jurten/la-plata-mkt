// Astro lifecycle adapter for the user-supplied React Bits WarpText shader.
import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl';
import { vertex, fragment } from './warp-text-shaders';

type Tuning = Record<string, number>;
interface WarpOptions { source: HTMLElement; ready: string; canvas: string; tuning?: Tuning; hoverOnly?: boolean }

// Offset relative to the container's padding box, ignoring CSS transforms
// (hover scale, scroll exit) so rasterised text always matches layout.
function offsetWithin(el: HTMLElement, container: HTMLElement) {
 let x = 0, y = 0, node: HTMLElement | null = el;
 while (node && node !== container) { x += node.offsetLeft; y += node.offsetTop; node = node.offsetParent as HTMLElement | null; if (node && node !== container && node.contains(container)) break; }
 return { x, y };
}

function loadIcon(svg: SVGSVGElement, color: string) {
 const clone = svg.cloneNode(true) as SVGSVGElement;
 const box = svg.getBoundingClientRect();
 clone.setAttribute('width', String(svg.clientWidth || box.width));
 clone.setAttribute('height', String(svg.clientHeight || box.height));
 clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
 clone.setAttribute('stroke', color);
 const image = new Image();
 image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
 return image.decode().then(() => image, () => null);
}

function mountWarp(container: HTMLElement, { source, ready: readyAttr, canvas: canvasKey, tuning = {}, hoverOnly = false }: WarpOptions) {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const forced = matchMedia('(forced-colors: active)');
 let renderer: Renderer;
 try { renderer = new Renderer({ webgl: 2, alpha: true, premultipliedAlpha: true, antialias: true, dpr: Math.min(devicePixelRatio, 2) }); }
 catch { return; }
 const gl = renderer.gl;
 const canvas = gl.canvas as HTMLCanvasElement;
 canvas.setAttribute('aria-hidden', 'true');
 canvas.setAttribute(canvasKey, '');
 container.append(canvas);
 gl.clearColor(0,0,0,0);
 const texture = new Texture(gl, { generateMipmaps: false, premultiplyAlpha: true, minFilter: gl.LINEAR, magFilter: gl.LINEAR });
 const clicks = Array.from({ length: 4 }, () => [0.5,0.5,0,0]);
 const uniforms = {
  uTextTexture: { value: texture }, uResolution: { value: new Float32Array([1,1]) },
  uPointer: { value: new Float32Array([.5,.5]) }, uPointerActive: { value: 0 },
  uTime: { value: 0 }, uWarpStrength: { value: .08 }, uWarpScale: { value: 1.7 },
  uSpeed: { value: .55 }, uPointerInfluence: { value: .42 }, uPointerStrength: { value: .38 },
  uRefraction: { value: .018 }, uChromatic: { value: .35 }, uLensSplit: { value: 1.65 }, uRipple: { value: 1 },
  uMotion: { value: 1 }, uLens: { value: 0 }, uIntro: { value: 0 },
  uReveal: { value: 1 }, uBackdrop: { value: 0 }, uClicks: { value: clicks },
 };
 for (const [key, value] of Object.entries(tuning)) (uniforms as Record<string, { value: unknown }>)[key].value = value;
 // hoverOnly: the fringe and drift ease in while hovered or focused and settle
 // to plain, undistorted text at rest.
 const hoverKeys = ['uRefraction', 'uChromatic', 'uWarpStrength'] as const;
 const hoverBase = Object.fromEntries(hoverKeys.map(k => [k, uniforms[k].value])) as Record<typeof hoverKeys[number], number>;
 let hover = 0, hoverTarget = 0;
 const applyHover = () => { if (hoverOnly) for (const k of hoverKeys) uniforms[k].value = hoverBase[k] * hover; };
 applyHover();
 const program = new Program(gl, { vertex, fragment, transparent: true, depthTest: false, depthWrite: false, uniforms });
 const geometry = new Triangle(gl);
 const mesh = new Mesh(gl, { geometry, program });
 let frame = 0, visible = true, ready = false, lost = false, time = 0, last = 0, slot = 0;
 const pointer = { x: .5, y: .5, tx: .5, ty: .5, active: 0, target: 0 };
 const render = () => {
  if (!ready || lost) return;
  renderer.render({ scene: mesh });
  container.setAttribute(readyAttr, '');
 };
 async function rasterize() {
  await document.fonts.ready;
  if (lost) return;
  // Scroll exit scales/tilts the whole hero. Rasterise in layout coordinates,
  // so a resize or HMR update offscreen cannot bake that tiny pose into text.
  const width = container.clientWidth, height = container.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height);
  uniforms.uResolution.value.set([width, height]);
  const dpr = Math.min(devicePixelRatio,2);
  const image = document.createElement('canvas');
  image.width = Math.ceil(width*dpr); image.height = Math.ceil(height*dpr);
  const ctx = image.getContext('2d')!;
  ctx.scale(dpr,dpr);
  const color = getComputedStyle(container).color;
  ctx.fillStyle = color;
  ctx.textBaseline = 'alphabetic';
  // Rasterise each live DOM line, preserving the left/right/centre composition.
  for (const line of source.querySelectorAll<HTMLElement>(':scope > span')) {
   const style = getComputedStyle(line);
   const size = parseFloat(style.fontSize), tracking = parseFloat(style.letterSpacing) || 0;
   ctx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
   const text = line.textContent!.trim();
   const chars = Array.from(text);
   const textWidth = chars.reduce((sum,c)=>sum+ctx.measureText(c).width,0)+tracking*(chars.length-1);
   const origin = offsetWithin(line, container);
   let x = origin.x;
   if (style.textAlign==='right') x += line.offsetWidth-textWidth;
   if (style.textAlign==='center') x += (line.offsetWidth-textWidth)/2;
   const metrics = ctx.measureText(text);
   const y = origin.y+(line.offsetHeight+metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2;
   for (const char of chars) { ctx.fillText(char,x,y); x += ctx.measureText(char).width+tracking; }
  }
  for (const svg of source.querySelectorAll<SVGSVGElement>(':scope > svg')) {
   const icon = await loadIcon(svg, color);
   if (!icon) continue;
   // SVG has no offset box: measure against its HTML parent, undoing any transform scale.
   const base = offsetWithin(source, container), sourceBox = source.getBoundingClientRect(), box = svg.getBoundingClientRect();
   const unscale = source.offsetWidth / (sourceBox.width || 1);
   ctx.drawImage(icon, base.x + (box.left - sourceBox.left) * unscale, base.y + (box.top - sourceBox.top) * unscale, icon.width, icon.height);
  }
  texture.image=image; texture.needsUpdate=true; ready=true; render();
 }
 function loop(now: number) {
  frame=0;
  if (!visible || document.hidden || reduced.matches || forced.matches || lost) return;
  const dt = Math.min((now-last)/1000,.05); last=now; time+=dt;
  const engaged = pointer.target>0;
  const driftX=.5+Math.sin(time*.33)*.12, driftY=.5+Math.cos(time*.27)*.10;
  const follow=1-Math.exp(-dt/(engaged?.13:.47));
  pointer.x+=((engaged?pointer.tx:driftX)-pointer.x)*follow;
  pointer.y+=((engaged?pointer.ty:driftY)-pointer.y)*follow;
  pointer.active+=((engaged?1:hoverOnly?0:.2)-pointer.active)*(1-Math.exp(-dt/.27));
  hover+=(hoverTarget-hover)*(1-Math.exp(-dt/.18));applyHover();
  uniforms.uPointer.value.set([pointer.x,pointer.y]);
  uniforms.uPointerActive.value=pointer.active;
  uniforms.uTime.value=time;
  for (const click of clicks) { if(click[3]>0) {click[2]+=dt;if(click[2]>1.6)click[3]=0;} }
  render();frame=requestAnimationFrame(loop);
 }
 function resume() {
  cancelAnimationFrame(frame);frame=0;last=performance.now();
  if (reduced.matches || forced.matches) { uniforms.uMotion.value=0; uniforms.uPointerActive.value=0;uniforms.uTime.value=0;for(const c of clicks)c[3]=0;render();return; }
  uniforms.uMotion.value=1;
  if(visible&&!document.hidden&&!lost)frame=requestAnimationFrame(loop);
 }
 container.addEventListener('pointermove',e=>{if(reduced.matches)return;const r=container.getBoundingClientRect();pointer.tx=(e.clientX-r.left)/r.width;pointer.ty=1-(e.clientY-r.top)/r.height;pointer.target=1;});
 container.addEventListener('pointerleave',()=>{pointer.target=0;});
 if (hoverOnly) {
  container.addEventListener('pointerenter',()=>{hoverTarget=1;});
  container.addEventListener('pointerleave',()=>{if(!container.matches(':focus-visible'))hoverTarget=0;});
  container.addEventListener('focus',()=>{if(container.matches(':focus-visible'))hoverTarget=1;});
  container.addEventListener('blur',()=>{if(!container.matches(':hover'))hoverTarget=0;});
 }
 container.addEventListener('pointerdown',e=>{if(reduced.matches)return;const r=container.getBoundingClientRect();const c=clicks[slot++%4];c[0]=(e.clientX-r.left)/r.width;c[1]=1-(e.clientY-r.top)/r.height;c[2]=0;c[3]=1;});
 canvas.addEventListener('webglcontextlost',()=>{lost=true;cancelAnimationFrame(frame);container.removeAttribute(readyAttr);canvas.hidden=true;});
 const resize = new ResizeObserver(()=>{void rasterize();});resize.observe(container);
 const observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();});observer.observe(container);
 document.addEventListener('visibilitychange',resume);reduced.addEventListener('change',resume);forced.addEventListener('change',resume);
 void rasterize();resume();
}

for (const container of document.querySelectorAll<HTMLElement>('[data-warp-text]')) {
 mountWarp(container, { source: container.querySelector('h1')!, ready: 'data-warp-ready', canvas: 'data-warp-canvas' });
}

// Small labels (the hero WhatsApp button) need a stronger split to read the
// same fringe at a fraction of the headline size, and show it on hover only.
// UV offsets stretch across a wide pill, so the lens split and bulge are damped.
for (const container of document.querySelectorAll<HTMLElement>('[data-warp-label]')) {
 const source = container.querySelector<HTMLElement>('.liquid-glass-label');
 if (source) mountWarp(container, { source, ready: 'data-warp-label-ready', canvas: 'data-warp-label-canvas', tuning: { uRefraction: .09, uChromatic: .6, uLensSplit: .35, uPointerInfluence: .9, uPointerStrength: .03 }, hoverOnly: true });
}
