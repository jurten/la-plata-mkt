// La Plata from the air, in the footer's grain: a square of streets, an avenue
// every six blocks, the diagonals that cross it and a plaza where they meet.
// An evocation of the city's plan, not a street map.
import { Bytes, INK, clamp, createNoise, randomSource, smooth } from '../grain/tools';

export interface CityView {
  /** Where the centre of the city stands, in canvas pixels. */
  x: number; y: number;
  /** Half the city's width at its centre, and the drop from the horizon to it. */
  span: number; drop: number;
}
export interface CityLayout {
  width: number; height: number;
  /** Where the page has fully become sky, and where it starts to be the page again. */
  top: number; bottom: number;
  view: CityView;
}
export interface CityGrain { dots: ArrayBuffer; count: number }

/** x, y, then four bytes: radius × 32, palette index, kind, seed. City dots keep x, y in blocks from the centre. */
export const DOT_BYTES = 12;
export const KIND = { city: 0, traffic: 1, sky: 2, top: 3, bottom: 4 } as const;
/** Blocks from the centre to the edge, distance to the eye in city halves, and the turn of the plan. */
export const CITY = { half: 18, eye: 1.7, turn: .4 } as const;

const plazas: [number, number][] = [[0, 0], [6, 6], [-6, 6], [6, -6], [-6, -6], [12, 0], [-12, 0], [0, 12], [0, -12], [12, 12], [-12, 12], [12, -12], [-12, -12]];

/** Returns undefined when `cancelled` turns true while it is yielding to the page. */
export async function composeCity(layout: CityLayout, cancelled: () => boolean): Promise<CityGrain | undefined> {
  const { width, height, top, bottom, view } = layout;
  const random = randomSource(1882);
  const noise = createNoise(random);
  let sliceStart = performance.now();
  // Hand the main thread back often, so composing never blocks scrolling.
  const breathe = async () => {
    if (performance.now() - sliceStart < 9) return true;
    await new Promise(resolve => setTimeout(resolve));
    sliceStart = performance.now();
    return !cancelled();
  };
  const dots = new Bytes(DOT_BYTES, 120_000);
  const dot = (x: number, y: number, radius: number, ink: number, kind: number) => {
    const at = dots.next();
    dots.floats[at / 4] = x; dots.floats[at / 4 + 1] = y;
    dots.bytes[at + 8] = clamp(Math.round(radius * 32), 0, 255);
    dots.bytes[at + 9] = ink; dots.bytes[at + 10] = kind; dots.bytes[at + 11] = random() * 256;
  };

  // 1. The city. Grain is spread evenly over the screen and then laid on the ground,
  //    so near and far blocks are drawn with the same dust.
  const { half, eye, turn } = CITY;
  const cos = Math.cos(turn), sin = Math.sin(turn), horizon = view.y - view.drop;
  const step = clamp(width / 800, 1.9, 2.4), margin = width * .06;
  const roofs = Array.from({ length: 1369 }, () => random() ** 2);
  for (let y = Math.max(0, horizon + view.drop * .5); y < height + 30; y += step) {
    if (!await breathe()) return;
    const far = eye * view.drop / (y - horizon), ahead = far - eye, near = clamp(1.55 - far / eye * .55, .72, 1.3);
    for (let x = -margin; x < width + margin; x += step) {
      const across = (x + random() * step - view.x) * far / (eye * view.span);
      const deep = ahead - random() * step * far / (y - horizon);
      const u = (across * cos + deep * sin) * half, v = (deep * cos - across * sin) * half;
      const reach = Math.max(Math.abs(u), Math.abs(v));
      if (reach > half + .3) {
        // Fields beyond the last avenue.
        if (random() < .1 * noise(u / 3, v / 3) * (1 - smooth(half, half * 1.7, reach))) dot(u, v, .8 * near, INK.glow, KIND.city);
        continue;
      }
      const toStreet = Math.min(Math.abs(u - Math.round(u)), Math.abs(v - Math.round(v)));
      const toAvenue = Math.min(Math.abs(u - Math.round(u / 6) * 6), Math.abs(v - Math.round(v / 6) * 6));
      const toDiagonal = Math.min(Math.abs(u - v), Math.abs(u + v), Math.abs(Math.abs(u) + Math.abs(v) - 12)) * Math.SQRT1_2;
      const toPlaza = Math.min(...plazas.map(([a, b]) => Math.hypot(u - a, v - b)));
      let light: number, blue = .25;
      if (toPlaza < 1.05) {
        // A ring of road around the lindens.
        light = toPlaza > .82 ? 1 : toPlaza < .6 ? .62 : 0; blue = toPlaza < .6 ? .85 : 0;
      } else if (toDiagonal < .15) { light = 1; blue = 0; }
      else if (toAvenue < .15) { light = .95; blue = .1; }
      else if (toStreet < .075) light = .5;
      else {
        const roof = roofs[(Math.floor(u) + 18) * 37 + Math.floor(v) + 18] ?? 0;
        light = .025 + .3 * roof * smooth(.1, .2, toStreet); blue = 1;
      }
      if (random() < light) {
        const ink = random() < blue ? (random() < .5 ? INK.blue : INK.deepBlue) : random() < .7 ? INK.white : INK.pale;
        dot(u, v, .98 * (.75 + random() * .5) * near, ink, KIND.city);
      }
    }
  }

  // 2. What travels through it: a head and its trail, along the avenues and diagonals.
  //    x is the start along the line, y the line, and the ink byte its direction.
  const travel = (line: number, direction: number) => {
    const start = random() * half * 2 - half;
    for (let i = 0; i < 6; i++) dot(start - i * .16, line, 2.5 - i * .33, direction, KIND.traffic);
  };
  for (let line = -18; line <= 18; line += 6) for (const direction of [0, 1]) for (let i = 0; i < 4; i++) travel(line, direction);
  for (const direction of [2, 3]) for (let i = 0; i < 9; i++) travel(0, direction);

  // 3. Loose dust in the sky.
  for (let i = (bottom - top) * width / 420; i > 0; i--) dot(random() * width, top + random() * (bottom - top), .7 + random() * .5, random() < .75 ? INK.glow : INK.shade, KIND.sky);

  // 4. The page wears away into the sky, and the sky into the page.
  for (const [kind, reach] of [[KIND.top, top], [KIND.bottom, height - bottom]] as const) {
    const from = kind === KIND.top ? 0 : 900, dissolve = clamp(reach / 240, .4, 1);
    const place = (y: number) => kind === KIND.top ? y : height - y;
    for (let y = 0; y < reach + 18; y += 2.5) {
      if (!await breathe()) return;
      for (let x = 0; x < width; x += 2.5) {
        // Drifts of dust, closing completely before the solid sky so no straight seam shows.
        const cover = Math.max(
          smooth(.12, 1.02, y / (reach + 10) + (noise(from + x / (210 * dissolve), y / (85 * dissolve)) - .5) * .75),
          smooth(reach - 60 * dissolve, reach + 2, y),
        );
        if (random() < cover ** 1.5) dot(x + random() * 2.5, place(y + random() * 2.5), 1.05 + cover * 1.25, random() < .12 * (1 - smooth(reach - 110, reach + 8, y)) ? INK.glow : INK.sky, kind);
      }
    }
    for (let i = 0; i < 4200 * width / 1920 * dissolve; i++) {
      const y = reach + (-150 + random() * 250) * dissolve;
      if (random() < smooth(reach - 150 * dissolve, reach - 20, y) * (1 - smooth(reach - 10, reach + 100 * dissolve, y))) dot(random() * width, place(y), .7 + random() * .85, INK.white, kind);
    }
  }
  return { dots: dots.done(), count: dots.count };
}
