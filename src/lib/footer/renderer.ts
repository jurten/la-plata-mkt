import { BLADE_FLOATS, DOT_BYTES, LAWN_DOT_BYTES, type SceneGrain } from './grain';

type Rgb = [number, number, number];
export interface SceneColors { sky: Rgb; lawn: Rgb; deep: Rgb }
export interface SceneFrame {
  time: number;
  /** 0 → 1 as the page dissolves, and as the city gathers and the lawn grows. */
  edge: number; city: number;
  pointer: { x: number; y: number; force: number; sweep: number };
}

const dotVertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 home;
layout(location=1) in vec4 look;
uniform vec2 size; uniform float ratio, time, line, edge, city; uniform vec4 sky; uniform sampler2D keep; uniform vec3 palette[7];
out vec4 color; out float extent;
float settle(float from, float span, float t) { float x = clamp((t - from) / span, 0., 1.); return 1. - pow(1. - x, 3.); }
void main() {
  float radius = look.x / 32., seed = look.w / 255., alpha = 1.;
  float hash = fract(sin(dot(home, vec2(12.9898, 78.233))) * 43758.5453);
  vec2 at = home; int kind = int(look.z + .5);
  if (kind == 0) {
    // Edge dust rises out of the solid sky, where it is invisible, and keeps floating.
    float t = settle(hash * .5, .5, edge), loose = clamp((line - home.y) / line, 0., 1.);
    at = mix(vec2(home.x + (seed - .5) * 90., max(home.y, line + 8. + hash * 30.)), home, t);
    at += vec2(sin(time * .55 + seed * 44.), cos(time * .42 + hash * 63.)) * loose * 5.;
    if (look.y < .5) alpha = t;
  } else if (kind == 1) {
    float t = settle(hash * .45, .55, city), angle = seed * 6.2832;
    at += vec2(cos(angle), sin(angle) - .5) * (30. + 130. * hash) * (1. - t);
    alpha = t;
  } else if (kind == 2) {
    float margin = 150., span = sky.y - sky.x + margin * 2.;
    at.x = sky.x - margin + mod(home.x - sky.x + margin + time * 5., span);
    float open = texture(keep, at / size).r;
    alpha = open * smoothstep(sky.x - 10., sky.x + 90., at.x) * (1. - smoothstep(sky.y - 90., sky.y + 10., at.x)) * settle(hash * .4, .6, city);
  } else {
    alpha = settle(hash * .4, .6, city);
  }
  gl_Position = vec4(at.x / size.x * 2. - 1., 1. - at.y / size.y * 2., 0., 1.);
  extent = radius * ratio;
  gl_PointSize = extent * 2. + 1.;
  color = vec4(palette[int(look.y + .5)], alpha);
}`;

// Blades and their grain share this bend, so the light moves with the leaf.
const bend = `
uniform vec2 size; uniform float ratio, time, city, plants; uniform vec4 pointer;
vec2 sway(vec2 home, vec2 root) {
  float tall = max(root.y - home.y, 0.) * settle(fract(sin(root.x * 12.9898) * 437.585) * .35, .65, city);
  float wind = .13 * sin(root.x * .0052 - time * 1.05) + .07 * sin(root.x * .0137 - time * 1.9 + root.y * .02) + .03 * sin(time * 3.1 + root.x * .9);
  vec2 away = vec2(root.x - pointer.x, root.y - 26. * plants - pointer.y) / vec2(95., 80.) / plants;
  float near = exp(-dot(away, away) * .5);
  float push = clamp(wind + (away.x * 1.5 * pointer.z + pointer.w) * near, -1.25, 1.25);
  float give = tall * tall / (tall + 26. * plants);
  float low = home.x - root.x;
  return vec2(root.x + low + push * give, root.y - tall + .36 * push * push * give);
}`;
const settle = 'float settle(float from, float span, float t) { float x = clamp((t - from) / span, 0., 1.); return 1. - pow(1. - x, 3.); }';

const bladeVertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 home; layout(location=1) in vec2 root; layout(location=2) in float depth;
uniform float lawnTop; out float down;
${settle}${bend}
void main() {
  vec2 at = sway(home, root);
  down = clamp((at.y - lawnTop + 30.) / (size.y - lawnTop + 30.), 0., 1.);
  gl_Position = vec4(at.x / size.x * 2. - 1., 1. - at.y / size.y * 2., .98 - depth * 1.9, 1.);
}`;
const bladeFragment = `#version 300 es
precision highp float;
in float down; uniform vec3 lawn, deep; out vec4 ink;
void main() { ink = vec4(mix(lawn, deep, down), 1.); }`;

const lawnDotVertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 home; layout(location=1) in vec2 root; layout(location=2) in float depth; layout(location=3) in vec4 look;
uniform vec3 palette[7]; out vec4 color; out float extent;
${settle}${bend}
void main() {
  vec2 at = sway(home, root);
  gl_Position = vec4(at.x / size.x * 2. - 1., 1. - at.y / size.y * 2., .98 - depth * 1.9 - .0002, 1.);
  extent = look.x / 32. * ratio;
  gl_PointSize = extent * 2. + 1.;
  color = vec4(palette[int(look.y + .5)], smoothstep(0., .5, city));
}`;
const dotFragment = `#version 300 es
precision highp float;
in vec4 color; in float extent; out vec4 ink;
void main() {
  float away = length(gl_PointCoord - .5) * (extent * 2. + 1.);
  float alpha = color.a * clamp(extent + .5 - away, 0., 1.);
  if (alpha < .01) discard;
  ink = vec4(color.rgb * alpha, alpha);
}`;

const hex = (value: string): Rgb => [1, 3, 5].map(at => parseInt(value.slice(at, at + 2), 16) / 255) as Rgb;
const paper = ['#f4f7ff', '#dfe7ff', '#b7d7ee', '#8fb4f5'].map(hex);
const mix = (a: Rgb, b: Rgb, t: number) => a.map((value, i) => value + (b[i] - value) * t) as Rgb;

export function createFooterRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, depth: true, powerPreference: 'low-power' });
  if (!gl) return undefined;
  const program = (vertex: string, fragment: string) => {
    const made = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(made, shader); gl.deleteShader(shader);
    }
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(made) ?? 'Footer shader failed');
    const places = new Map<string, WebGLUniformLocation | null>();
    return { made, at: (name: string) => { if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name)); return places.get(name)!; } };
  };
  const dotProgram = program(dotVertex, dotFragment);
  const bladeProgram = program(bladeVertex, bladeFragment);
  const lawnProgram = program(lawnDotVertex, dotFragment);

  const buffers = { dots: gl.createBuffer(), blades: gl.createBuffer(), index: gl.createBuffer(), lawn: gl.createBuffer() };
  const attributes = (buffer: WebGLBuffer, stride: number, parts: [size: number, type: number, offset: number][], index?: WebGLBuffer) => {
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    if (index) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
    parts.forEach(([size, type, offset], place) => { gl.enableVertexAttribArray(place); gl.vertexAttribPointer(place, size, type, false, stride, offset); });
    gl.bindVertexArray(null);
    return array;
  };
  const dotArray = attributes(buffers.dots, DOT_BYTES, [[2, gl.FLOAT, 0], [4, gl.UNSIGNED_BYTE, 8]]);
  const bladeArray = attributes(buffers.blades, BLADE_FLOATS * 4, [[2, gl.FLOAT, 0], [2, gl.FLOAT, 8], [1, gl.FLOAT, 16]], buffers.index);
  const lawnArray = attributes(buffers.lawn, LAWN_DOT_BYTES, [[2, gl.FLOAT, 0], [2, gl.FLOAT, 8], [1, gl.FLOAT, 16], [4, gl.UNSIGNED_BYTE, 20]]);
  const keep = gl.createTexture();
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthFunc(gl.LEQUAL);

  let counts = { dots: 0, index: 0, lawn: 0 };
  let place = { width: 1, height: 1, edge: 1, left: 0, right: 1, lawnTop: 0, plants: 1 };

  return {
    load(grain: SceneGrain, next: Omit<typeof place, 'lawnTop'>) {
      place = { ...next, lawnTop: grain.lawnTop };
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(place.width * ratio); canvas.height = Math.round(place.height * ratio);
      gl.bindVertexArray(null);
      for (const [buffer, data] of [[buffers.dots, grain.dots], [buffers.blades, grain.blades], [buffers.lawn, grain.lawnDots]] as const) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.index); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, grain.bladeIndex, gl.STATIC_DRAW);
      gl.bindTexture(gl.TEXTURE_2D, keep);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, grain.keepWidth, grain.keepHeight, 0, gl.RED, gl.UNSIGNED_BYTE, grain.keep);
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
      counts = { dots: grain.dotCount, index: grain.bladeIndex.length, lawn: grain.lawnDotCount };
    },
    draw(frame: SceneFrame, colors: SceneColors) {
      const ratio = canvas.width / place.width;
      const palette = new Float32Array([...paper, colors.sky, mix(colors.sky, paper[1], .36), mix(colors.sky, colors.deep, .4)].flat());
      const use = ({ made, at }: typeof dotProgram) => {
        gl.useProgram(made);
        gl.uniform2f(at('size'), place.width, place.height);
        gl.uniform1f(at('ratio'), ratio); gl.uniform1f(at('time'), frame.time); gl.uniform1f(at('city'), frame.city);
        gl.uniform1f(at('plants'), place.plants);
        gl.uniform4f(at('pointer'), frame.pointer.x, frame.pointer.y, frame.pointer.force, frame.pointer.sweep);
        return at;
      };
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.depthMask(true);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      let at = use(dotProgram);
      gl.uniform1f(at('line'), place.edge); gl.uniform1f(at('edge'), frame.edge);
      gl.uniform4f(at('sky'), place.left, place.right, 0, 0);
      gl.uniform3fv(at('palette'), palette);
      gl.bindVertexArray(dotArray); gl.drawArrays(gl.POINTS, 0, counts.dots);

      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
      at = use(bladeProgram);
      gl.uniform1f(at('lawnTop'), place.lawnTop); gl.uniform3fv(at('lawn'), colors.lawn); gl.uniform3fv(at('deep'), colors.deep);
      gl.bindVertexArray(bladeArray); gl.drawElements(gl.TRIANGLES, counts.index, gl.UNSIGNED_INT, 0);

      gl.enable(gl.BLEND); gl.depthMask(false);
      at = use(lawnProgram);
      gl.uniform3fv(at('palette'), palette);
      gl.bindVertexArray(lawnArray); gl.drawArrays(gl.POINTS, 0, counts.lawn);
      gl.bindVertexArray(null);
    },
  };
}
export const parseColor = hex;
