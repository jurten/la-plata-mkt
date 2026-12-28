export type Rgb = [number, number, number];

/** A round, soft-edged grain. The vertex shader sets `color` and `extent`, its radius in pixels. */
export const dotFragment = `#version 300 es
precision highp float;
in vec4 color; in float extent; out vec4 ink;
void main() {
  float away = length(gl_PointCoord - .5) * (extent * 2. + 1.);
  float alpha = color.a * clamp(extent + .5 - away, 0., 1.);
  if (alpha < .01) discard;
  ink = vec4(color.rgb * alpha, alpha);
}`;


export const parseColor = (value: string): Rgb => [1, 3, 5].map(at => parseInt(value.slice(at, at + 2), 16) / 255) as Rgb;
const paper = ['#f4f7ff', '#dfe7ff', '#b7d7ee', '#8fb4f5'].map(parseColor);
const mix = (a: Rgb, b: Rgb, t: number) => a.map((value, i) => value + (b[i] - value) * t) as Rgb;
/** The seven inks, in the order of `INK`. */
export const grainPalette = (sky: Rgb, deep: Rgb) => new Float32Array([...paper, sky, mix(sky, paper[1], .36), mix(sky, deep, .4)].flat());

export function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const made = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(made, shader); gl.deleteShader(shader);
  }
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(made) ?? 'Grain shader failed');
  const places = new Map<string, WebGLUniformLocation | null>();
  return { made, at: (name: string) => { if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name)); return places.get(name)!; } };
}
