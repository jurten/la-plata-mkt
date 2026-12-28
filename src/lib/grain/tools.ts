// What every grain drawing on the site shares: its dust, its paper and its dots.

/** Palette indexes; `grainPalette` owns the colours. */
export const INK = { white: 0, pale: 1, blue: 2, deepBlue: 3, sky: 4, glow: 5, shade: 6 } as const;

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

export function randomSource(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}

export class Bytes {
  buffer: ArrayBuffer; floats: Float32Array; bytes: Uint8Array; count = 0;
  constructor(readonly stride: number, capacity: number) {
    this.buffer = new ArrayBuffer(stride * capacity);
    this.floats = new Float32Array(this.buffer);
    this.bytes = new Uint8Array(this.buffer);
  }
  next() {
    if ((this.count + 1) * this.stride > this.buffer.byteLength) {
      const grown = new ArrayBuffer(this.buffer.byteLength * 2);
      new Uint8Array(grown).set(this.bytes);
      this.buffer = grown;
      this.floats = new Float32Array(grown);
      this.bytes = new Uint8Array(grown);
    }
    return this.count++ * this.stride;
  }
  done() { return this.buffer.slice(0, this.count * this.stride); }
}

/** Soft drifts, always the same for the same random source. */
export function createNoise(random: () => number) {
  const lattice = Array.from({ length: 4096 }, random);
  const value = (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const at = (a: number, b: number) => lattice[((a * 57 + b * 131) % 4096 + 4096) % 4096];
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  };
  return (x: number, y: number) => value(x, y) * .55 + value(x * 2.1, y * 2.1) * .3 + value(x * 4.3, y * 4.3) * .15;
}
