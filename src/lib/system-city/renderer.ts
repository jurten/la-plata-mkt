import { createProgram, dotFragment, grainPalette, type Rgb } from '../grain/gl';
import { CITY, DOT_BYTES, type CityGrain, type CityLayout } from './grain';

export const CLEAR_BOXES = 8;
export interface CityFrame {
  time: number;
  /** 0 → 1 as the page dissolves at each end, and as the city gathers. */
  top: number; bottom: number; city: number;
  /** How far from the centre the city is lit, and the front of the last wave; 1 is its edge. */
  lit: number; wave: number;
  pointer: { x: number; y: number; force: number };
  /** Text the grain keeps clear: left, top, right, bottom, and how much each one counts. */
  clear: Float32Array; clearWeight: Float32Array;
}

const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 home;
layout(location=1) in vec4 look;
uniform vec2 size, edges, arrive; uniform float ratio, time, city, lit, wave; uniform vec4 view; uniform vec3 pointer, palette[7];
uniform vec4 clearBox[${CLEAR_BOXES}]; uniform float clearWeight[${CLEAR_BOXES}];
out vec4 color; out float extent;
const float HALF = ${CITY.half.toFixed(1)}, EYE = ${CITY.eye.toFixed(2)};
float settle(float from, float span, float t) { float x = clamp((t - from) / span, 0., 1.); return 1. - pow(1. - x, 3.); }
vec2 ground(vec2 block) {
  float turn = ${CITY.turn.toFixed(2)} + .045 * sin(time * .09);
  vec2 p = block / HALF;
  p = vec2(p.x * cos(turn) - p.y * sin(turn), p.x * sin(turn) + p.y * cos(turn));
  float away = max(EYE + p.y, .05);
  return vec2(view.x + view.z * p.x * EYE / away, view.y - view.w + view.w * EYE / away);
}
// Around the text the grain thins out dot by dot, with an uneven edge, never as a box.
float open(vec2 at, float grit) {
  float free = 1., drift = sin(at.x * .021 + at.y * .013) + sin(at.y * .034 - at.x * .009);
  for (int i = 0; i < ${CLEAR_BOXES}; i++) {
    vec2 gap = max(max(clearBox[i].xy - at, at - clearBox[i].zw), 0.);
    float far = length(gap);
    free *= 1. - clearWeight[i] * (1. - smoothstep(12., 130., far + drift * 22. * smoothstep(14., 60., far)));
  }
  return smoothstep(grit * .8, grit * .8 + .2, free);
}
void main() {
  float radius = look.x / 32., seed = look.w / 255., alpha = 1.;
  float hash = fract(sin(dot(home, vec2(12.9898, 78.233))) * 43758.5453), grit = fract(hash * 91.7);
  vec2 at = home; int kind = int(look.z + .5), ink = int(look.y + .5);
  if (kind < 2) {
    vec2 block = home;
    if (kind == 1) {
      float s = mod(home.x + HALF + time * (.8 + .25 * fract(home.y * .37)), HALF * 2.) - HALF;
      block = ink == 0 ? vec2(s, home.y) : ink == 1 ? vec2(home.y, -s) : ink == 2 ? vec2(s, s) : vec2(-s, s);
      ink = 0;
    }
    float reach = length(block) / HALF;
    float light = 1. - smoothstep(lit - .07, lit + .07, reach + (hash - .5) * .14);
    float front = reach - wave, crest = exp(-front * front * 160.) * (1. - smoothstep(.7, 1.7, wave));
    float t = settle(hash * .45, .55, city), angle = seed * 6.2832;
    at = ground(block);
    at.y -= crest * (6. + 16. * hash);
    at += vec2(cos(angle), sin(angle) - .6) * (30. + 130. * hash) * (1. - t);
    vec2 away = at - pointer.xy;
    float push = exp(-dot(away, away) / 6000.) * pointer.z;
    at += normalize(away + .001) * push * (18. + 34. * hash);
    float shine = clamp(light + crest, 0., 1.);
    alpha = kind == 1 ? light : mix(.34, 1., shine);
    radius *= mix(.86, 1.06, shine) + crest * .35;
    float ends = smoothstep(edges.x - 10., edges.x + 70., at.y) * (1. - smoothstep(edges.y - 150., edges.y - 4., at.y));
    alpha *= t * open(at, grit) * smoothstep(grit * .8, grit * .8 + .2, ends);
    if (alpha < .02) radius = 0.;
  } else if (kind == 2) {
    at += vec2(sin(time * .23 + seed * 44.), cos(time * .19 + hash * 63.)) * 7.;
    alpha = open(at, grit) * city;
  } else {
    // Edge dust rises out of the solid sky, where it is invisible, and keeps floating.
    bool above = kind == 3;
    float line = above ? edges.x : edges.y, reach = above ? line : size.y - line, side = above ? 1. : -1.;
    float out_ = (line - home.y) * side, t = settle(hash * .5, .5, above ? arrive.x : arrive.y);
    vec2 start = vec2(home.x + (seed - .5) * 90., line - side * min(out_, -8. - hash * 30.));
    at = mix(start, home, t) + vec2(sin(time * .55 + seed * 44.), cos(time * .42 + hash * 63.)) * clamp(out_ / reach, 0., 1.) * 5.;
    if (ink == 0) alpha = t * open(at, grit);
  }
  gl_Position = vec4(at.x / size.x * 2. - 1., 1. - at.y / size.y * 2., 0., 1.);
  extent = radius * ratio;
  gl_PointSize = extent * 2. + 1.;
  color = vec4(palette[ink], alpha);
}`;

export function createCityRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return undefined;
  const { made, at } = createProgram(gl, vertex, dotFragment);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, DOT_BYTES, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, false, DOT_BYTES, 8);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(made);
  let count = 0;
  let layout: CityLayout;

  return {
    load(grain: CityGrain, next: CityLayout) {
      layout = next; count = grain.count;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(layout.width * ratio); canvas.height = Math.round(layout.height * ratio);
      gl.bufferData(gl.ARRAY_BUFFER, grain.dots, gl.STATIC_DRAW);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(frame: CityFrame, colors: { sky: Rgb; deep: Rgb }) {
      const { view } = layout;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(at('size'), layout.width, layout.height);
      gl.uniform2f(at('edges'), layout.top, layout.bottom);
      gl.uniform2f(at('arrive'), frame.top, frame.bottom);
      gl.uniform1f(at('ratio'), canvas.width / layout.width);
      gl.uniform1f(at('time'), frame.time); gl.uniform1f(at('city'), frame.city);
      gl.uniform1f(at('lit'), frame.lit); gl.uniform1f(at('wave'), frame.wave);
      gl.uniform4f(at('view'), view.x, view.y, view.span, view.drop);
      gl.uniform3f(at('pointer'), frame.pointer.x, frame.pointer.y, frame.pointer.force);
      gl.uniform3fv(at('palette'), grainPalette(colors.sky, colors.deep));
      gl.uniform4fv(at('clearBox'), frame.clear); gl.uniform1fv(at('clearWeight'), frame.clearWeight);
      gl.drawArrays(gl.POINTS, 0, count);
    },
  };
}
