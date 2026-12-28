// Composes the footer landscape as grain: every dot, blade and dandelion of the
// La Plata skyline, placed once for the current layout. The renderer moves them.

export type Box = [left: number, top: number, width: number, height: number];

export interface SceneLayout {
  width: number;
  height: number;
  /** Where the page has fully dissolved into the sky. */
  edge: number;
  word: { family: string; size: number; baseline: number; letters: { text: string; x: number }[] };
  /** Text and icons that the grain keeps clear. */
  clear: Box[];
  /** The open sky the cathedral and the clouds can use. */
  sky: { left: number; right: number; top: number };
  cathedral: number;
  museum: number;
}

export interface SceneArt { cathedral: HTMLImageElement; museum: HTMLImageElement; tree: HTMLImageElement }

export interface SceneGrain {
  /** x, y, then four bytes: radius × 32, palette index, kind, seed. */
  dots: ArrayBuffer; dotCount: number;
  /** x, y, root x, root y, depth, then four bytes: radius × 32, palette index, 0, seed. */
  lawnDots: ArrayBuffer; lawnDotCount: number;
  /** x, y, root x, root y, depth. */
  blades: Float32Array; bladeIndex: Uint32Array;
  /** Where drifting clouds may show, at half resolution. */
  keep: Uint8Array; keepWidth: number; keepHeight: number;
  lawnTop: number;
}

export const DOT_BYTES = 12;
export const LAWN_DOT_BYTES = 24;
export const BLADE_FLOATS = 5;
export const KIND = { edge: 0, city: 1, cloud: 2, wear: 3 } as const;
/** Palette indexes; the renderer owns the colours. */
const INK = { white: 0, pale: 1, blue: 2, deepBlue: 3, sky: 4, glow: 5, shade: 6 } as const;

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function randomSource(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}

class Bytes {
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

/** Returns undefined when `cancelled` turns true while it is yielding to the page. */
export async function composeGrain(layout: SceneLayout, art: SceneArt, cancelled: () => boolean): Promise<SceneGrain | undefined> {
  const { width, height, edge, word } = layout;
  const random = randomSource(77);
  let sliceStart = performance.now();
  // Hand the main thread back often, so composing never blocks scrolling.
  const breathe = async () => {
    if (performance.now() - sliceStart < 9) return true;
    await new Promise(resolve => setTimeout(resolve));
    sliceStart = performance.now();
    return !cancelled();
  };

  const lattice = Array.from({ length: 4096 }, random);
  const value = (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const at = (a: number, b: number) => lattice[((a * 57 + b * 131) % 4096 + 4096) % 4096];
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  };
  const noise = (x: number, y: number) => value(x, y) * .55 + value(x * 2.1, y * 2.1) * .3 + value(x * 4.3, y * 4.3) * .15;

  // The drawing was composed at 1920px, where the word is 417px tall.
  const scale = word.size / 417;
  const plants = clamp(scale, .46, 1.35);
  const ground = word.baseline - 8 * scale;
  const cathedralScale = Math.min(
    (ground - layout.sky.top) / 700,
    Math.min(layout.cathedral - layout.sky.left, layout.sky.right - layout.cathedral) / 176,
    1.35,
  );
  // Small drawings need finer grain to stay recognisable.
  const fineness = clamp(cathedralScale / .9, .55, 1);

  // How much grain each 4px cell accepts around text.
  const cellsX = Math.ceil(width / 4) + 1, cellsY = Math.ceil(height / 4) + 1;
  const quiet = new Float32Array(cellsX * cellsY).fill(1);
  for (const [left, top, boxWidth, boxHeight] of layout.clear) {
    for (let y = Math.max(0, Math.floor((top - 44) / 4)); y < Math.min(cellsY, (top + boxHeight + 44) / 4); y++) {
      for (let x = Math.max(0, Math.floor((left - 44) / 4)); x < Math.min(cellsX, (left + boxWidth + 44) / 4); x++) {
        const distance = Math.hypot(Math.max(left - x * 4, 0, x * 4 - left - boxWidth), Math.max(top - y * 4, 0, y * 4 - top - boxHeight));
        quiet[y * cellsX + x] *= clamp((distance - 10) / 34);
      }
    }
  }
  const quietAt = (x: number, y: number) => quiet[clamp(Math.round(y / 4), 0, cellsY - 1) * cellsX + clamp(Math.round(x / 4), 0, cellsX - 1)];

  const surface = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    return canvas.getContext('2d', { willReadFrequently: true })!;
  };

  // The word stays real text. These masks tell the grain where its letters are.
  const letters = surface();
  letters.font = `700 ${word.size}px ${word.family}`;
  letters.lineJoin = 'round';
  for (const [thickness, alpha] of [[16, .35], [10, .5], [4, 1]]) {
    letters.lineWidth = thickness;
    letters.strokeStyle = `rgb(0 0 0 / ${alpha})`;
    for (const letter of word.letters) letters.strokeText(letter.text, letter.x, word.baseline);
  }
  letters.fillStyle = 'rgb(255 0 0)';
  for (const letter of word.letters) letters.fillText(letter.text, letter.x, word.baseline);

  // Light and shade of the city: distant museum and lindens, then the cathedral.
  const city = surface();
  const tree = (x: number, treeHeight: number, treeWidth: number) =>
    city.drawImage(art.tree, x - treeWidth / 2, ground - treeHeight, treeWidth, treeHeight);
  const showMuseum = width > 700;
  if (showMuseum) {
    const size = .8 * scale;
    city.drawImage(art.museum, layout.museum - 250 * size, word.baseline - (140 + 202 * .8) * scale, 500 * size, 202 * size);
  }
  for (let x = -10; x < width + 60 * plants; x += (74 + random() * 26 - 13) * plants) {
    if (Math.abs(x - layout.cathedral) < 205 * cathedralScale) continue;
    const low = showMuseum && Math.abs(x - layout.museum) < 240 * scale;
    tree(x, (low ? 150 + random() * 30 : 222 + random() * 46) * plants, (low ? 92 + random() * 20 : 122 + random() * 34) * plants);
  }
  city.globalCompositeOperation = 'source-atop';
  city.fillStyle = 'rgb(0 0 0 / 30%)';
  city.fillRect(0, 0, width, height);
  city.globalCompositeOperation = 'source-over';
  city.drawImage(art.cathedral, layout.cathedral - 235 * cathedralScale, ground - 692 * cathedralScale, 470 * cathedralScale, 692 * cathedralScale);
  tree(layout.cathedral - 236 * cathedralScale, 235 * cathedralScale * .95, 150 * cathedralScale);
  tree(layout.cathedral + 238 * cathedralScale, 225 * cathedralScale * .95, 140 * cathedralScale);
  if (!await breathe()) return;
  const cityPixels = city.getImageData(0, 0, width, height).data;
  if (!await breathe()) return;
  const letterPixels = letters.getImageData(0, 0, width, height).data;
  if (!await breathe()) return;
  const pixel = (x: number, y: number) => (clamp(y | 0, 0, height - 1) * width + clamp(x | 0, 0, width - 1)) * 4;

  const dots = new Bytes(DOT_BYTES, 160_000);
  const dot = (x: number, y: number, radius: number, ink: number, kind: number) => {
    const at = dots.next();
    dots.floats[at / 4] = x; dots.floats[at / 4 + 1] = y;
    dots.bytes[at + 8] = clamp(Math.round(radius * 32), 0, 255);
    dots.bytes[at + 9] = ink; dots.bytes[at + 10] = kind; dots.bytes[at + 11] = random() * 256;
  };
  const isOpenSky = (x: number, y: number) => { const at = pixel(x, y) + 3; return cityPixels[at] < 40 && letterPixels[at] < 40; };

  // 1. The page wears away into the sky.
  const dissolve = clamp(edge / 240, .5, 1);
  for (let y = 0; y < edge + 18; y += 2.5) {
    if (!await breathe()) return;
    for (let x = 0; x < width; x += 2.5) {
      // Drifts of dust, closing completely before the solid sky so no straight seam shows.
      const cover = Math.max(
        smooth(.12, 1.02, y / (edge + 10) + (noise(x / (210 * dissolve), y / (85 * dissolve)) - .5) * .75),
        smooth(edge - 60 * dissolve, edge + 2, y),
      );
      if (random() < cover ** 1.5) {
        dot(x + random() * 2.5, y + random() * 2.5, 1.05 + cover * 1.25, random() < .12 * (1 - smooth(edge - 110, edge + 8, y)) ? INK.glow : INK.sky, KIND.edge);
      }
    }
  }
  for (let i = 0; i < 4200 * width / 1920 * dissolve; i++) {
    const x = random() * width, y = edge + (-150 + random() * 250) * dissolve;
    const share = smooth(edge - 150 * dissolve, edge - 20, y) * (1 - smooth(edge - 10, edge + 100 * dissolve, y));
    if (random() < share * quietAt(x, y) && isOpenSky(x, y)) dot(x, y, .7 + random() * .85, INK.white, KIND.edge);
  }

  // 2. Depth in the sky, with a glow behind the cathedral.
  const skyDepth = (height - edge) * .55;
  for (let y = edge; y < edge + skyDepth; y += 4) for (let x = 0; x < width; x += 4) {
    if (random() < .16 * (1 - (y - edge) / skyDepth)) dot(x + random() * 4, y + random() * 4, 1, INK.shade, KIND.city);
  }
  if (!await breathe()) return;
  const glowWidth = 620 * cathedralScale, glowHeight = 280 * cathedralScale, glowY = ground - 210 * cathedralScale;
  for (let y = Math.max(edge, glowY - glowHeight * 2); y < ground; y += 3) {
    if (!await breathe()) return;
    for (let x = 0; x < width; x += 3) {
      const dx = x + random() * 3, dy = y + random() * 3;
      const share = .5 * Math.exp(-(((dx - layout.cathedral) / glowWidth) ** 2 + ((dy - glowY) / glowHeight) ** 2));
      if (random() < share * (.35 + .65 * quietAt(dx, dy)) && isOpenSky(dx, dy)) dot(dx, dy, 1.05, INK.glow, KIND.city);
    }
  }

  // 3. Clouds, in the coordinates they start from; the renderer lets them drift.
  const cloudScale = clamp(cathedralScale / .9, .5, 1.3);
  for (const [offset, lift, breadth] of [[-86, 470, 190], [190, 408, 210], [-330, 345, 150]]) {
    const middle = layout.cathedral + offset * cloudScale, floor = ground - lift * cathedralScale / .9;
    const size = breadth * cloudScale;
    const puffs = Array.from({ length: 11 }, (_, i) => {
      const u = (i + .5) / 11 * 2 - 1, dome = 1 - u * u;
      return { x: middle + u * size / 2, y: floor - dome * size * .13 * (.5 + random() * .8), r: size * (.07 + .1 * dome * (.6 + random() * .6)) };
    });
    const grain = 2 * clamp(cloudScale, .7, 1);
    for (let y = floor - size * .45; y < floor + size * .035; y += grain) for (let x = middle - size * .7; x < middle + size * .7; x += grain) {
      let light = 0;
      for (const puff of puffs) {
        const dx = (x - puff.x) / puff.r, dy = (y - puff.y) / puff.r, reach = dx * dx + dy * dy;
        if (reach < 1) light = Math.max(light, .78 * clamp(.52 - dy * .5 - dx * .22) * (1 - reach * .35) * smooth(0, 16 * cloudScale, floor + size * .035 - y));
      }
      if (random() < light) dot(x + random() * grain, y + random() * grain, .98 * clamp(cloudScale, .8, 1), random() < .35 ? INK.blue : random() < .7 ? INK.white : INK.pale, KIND.cloud);
    }
    if (!await breathe()) return;
  }

  // 4. The city itself, stippled from its light.
  const step = 1.62 * fineness, lawnLine = (x: number) => word.baseline - (34 - 13 * Math.sin(x / 250 + .6) - 7 * Math.sin(x / 91)) * plants;
  for (let y = Math.max(0, layout.sky.top - 8); y < ground; y += step) {
    if (!await breathe()) return;
    for (let x = 0; x < width; x += step) {
      const dx = x + random() * step, dy = y + random() * step, at = pixel(dx, dy), roll = random();
      if (cityPixels[at + 3] < 40) continue;
      if (roll > cityPixels[at] / 255 * (1 - letterPixels[at + 3] / 255) || random() > quietAt(dx, dy) || dy > lawnLine(dx) + 4) continue;
      const blue = random() < cityPixels[at + 2] / 255;
      dot(dx, dy, .95 * (.75 + random() * .5) * clamp(fineness, .72, 1), blue ? (random() < .6 ? INK.blue : INK.deepBlue) : (random() < .7 ? INK.white : INK.pale), KIND.city);
    }
  }

  // 5. The word wears away towards the lawn.
  for (let y = word.baseline - .74 * word.size; y < word.baseline + 4; y += 2.1) {
    if (!await breathe()) return;
    const share = .012 + .5 * smooth(word.baseline - 153 * scale, word.baseline + 7 * scale, y);
    for (let x = 0; x < width; x += 2.1) {
      if (random() < share && letterPixels[pixel(x, y)] > 200) dot(x + random() * 2, y + random() * 2, (.95 + random() * .35) * clamp(scale, .62, 1), random() < .7 ? INK.sky : INK.glow, KIND.wear);
    }
  }

  // 6. The lawn. Each blade has its own depth, so it can bend and still cover what is behind.
  const lawnDots = new Bytes(LAWN_DOT_BYTES, 160_000);
  const lawnDot = (x: number, y: number, rootX: number, rootY: number, depth: number, radius: number, ink: number) => {
    const at = lawnDots.next();
    lawnDots.floats.set([x, y, rootX, rootY, depth], at / 4);
    lawnDots.bytes[at + 20] = clamp(Math.round(radius * 32), 0, 255);
    lawnDots.bytes[at + 21] = ink; lawnDots.bytes[at + 23] = random() * 256;
  };
  const vertices: number[] = [], index: number[] = [];
  const vertex = (x: number, y: number, rootX: number, rootY: number, depth: number) => vertices.push(x, y, rootX, rootY, depth) / BLADE_FLOATS - 1;
  let previous: [number, number] | undefined;
  let lawnTop = height;
  for (let x = 0; x <= width + 8; x += 8) {
    const y = lawnLine(x); lawnTop = Math.min(lawnTop, y);
    const pair: [number, number] = [vertex(x, y, x, y, 0), vertex(x, height + 2, x, height + 2, 0)];
    if (previous) index.push(previous[0], previous[1], pair[0], pair[0], previous[1], pair[1]);
    previous = pair;
  }

  // Dandelions stand where the letters leave room, away from the footer line.
  const heads = [[.015, 120, 21, .28], [.104, 86, 16, .24], [.307, 132, 23, .3], [.345, 84, 15, .22], [.644, 136, 24, .34], [.682, 82, 15, .3], [.739, 104, 18, .26], [.972, 150, 24, .32]]
    .filter((_, i) => width > 700 || i % 2 === 0)
    .map(([x, stem, radius, row]) => ({ x: x * width, stem: stem * plants, radius: Math.max(9, radius * plants), depth: row }));
  const bladeTotal = Math.round(clamp(width * (height - lawnTop) / (36 * plants * plants), 1500, 9500));
  const fadeFrom = Math.min(...layout.clear.filter(box => box[1] > word.baseline).map(box => box[1]), height) - 14;
  for (let i = 0; i < bladeTotal; i++) {
    if (!(i % 150) && !await breathe()) return;
    const u = i / bladeTotal, depth = .02 + u * .96;
    const x = random() * (width + 60) - 30, line = lawnLine(x);
    const y = line + 4 + u * (height - line + 34 * plants) + random() * 8;
    const bladeWidth = (1.7 + u * 3.4) * clamp(plants, .7, 1.2);
    const bladeHeight = (20 + random() * 34) * (1 + u * .7) * (random() < .06 ? 1.5 : 1) * plants;
    const lean = bladeHeight * (.32 + .35 * noise(x / 240, 3) + (random() - .5) * .5) * .8;
    const side = (s: number, right: boolean) => {
      const t = 1 - s, from = right ? bladeWidth / 2 : -bladeWidth / 2;
      const bend = right ? bladeWidth / 2 + lean * .3 : -bladeWidth / 3 + lean * .25;
      return { x: x + t * t * from + 2 * t * s * bend + s * s * lean, y: y - 2 * t * s * bladeHeight * (right ? .55 : .6) - s * s * bladeHeight };
    };
    const rows = [0, .4, .75].map(s => [side(s, false), side(s, true)].map(point => vertex(point.x, point.y, x, y, depth)));
    index.push(rows[0][0], rows[0][1], rows[1][0], rows[1][0], rows[0][1], rows[1][1], rows[1][0], rows[1][1], rows[2][0], rows[2][0], rows[1][1], rows[2][1]);
    index.push(rows[2][0], rows[2][1], vertex(x + lean, y - bladeHeight, x, y, depth));

    const shade = random(), tone = (shade < .3 ? .95 : shade < .62 ? .45 : .02) * (1 - .72 * smooth(fadeFrom - 40, fadeFrom + 12, y - bladeHeight * .4));
    const blue = shade < .3 ? .15 : .8;
    for (let n = bladeWidth * bladeHeight * .4 * tone + random(); n > 1; n--) {
      const s = 1 - Math.sqrt(random()), across = random(), left = side(s, false), right = side(s, true);
      const dx = left.x + (right.x - left.x) * across, dy = left.y + (right.y - left.y) * across;
      if (dy > height + 2 || random() > quietAt(dx, dy)) continue;
      const cool = random() < blue;
      lawnDot(dx, dy, x, y, depth, .9 * (.75 + random() * .5) * clamp(plants, .78, 1), cool ? (random() < .6 ? INK.blue : INK.deepBlue) : (random() < .7 ? INK.white : INK.pale));
    }
  }

  for (const head of heads) {
    const rootY = lawnLine(head.x) + head.depth * (height - lawnLine(head.x)), depth = .02 + head.depth * .96;
    const top = rootY - head.stem, tilt = head.stem * .14;
    if (random() > quietAt(head.x + tilt, top)) continue;
    for (let s = 0; s < 1; s += 1.1 / head.stem) lawnDot(head.x + tilt * s * s, rootY - head.stem * s, head.x, rootY, depth, 1.15, INK.pale);
    const middle = vertex(head.x + tilt, top, head.x, rootY, depth), first = vertices.length / BLADE_FLOATS;
    for (let i = 0; i < 24; i++) {
      const angle = i / 24 * Math.PI * 2;
      vertex(head.x + tilt + Math.cos(angle) * (head.radius + 2), top + Math.sin(angle) * (head.radius + 2), head.x, rootY, depth);
      index.push(middle, first + i, first + (i + 1) % 24);
    }
    const spokes = Math.round(12 + head.radius * .6);
    for (let i = 0; i < spokes; i++) {
      const angle = i / spokes * Math.PI * 2, reach = head.radius * (i % 2 ? 1 : .8);
      for (let r = 4; r < reach; r += 1.9) lawnDot(head.x + tilt + Math.cos(angle) * r, top + Math.sin(angle) * r, head.x, rootY, depth, .55, INK.blue);
      for (const [turn, far, radius] of [[0, 0, 1.45], [.09, 1.6, .8], [-.09, 1.6, .8], [0, 2.6, .8]]) {
        lawnDot(head.x + tilt + Math.cos(angle + turn) * (reach + far), top + Math.sin(angle + turn) * (reach + far), head.x, rootY, depth, radius, INK.white);
      }
    }
    lawnDot(head.x + tilt, top, head.x, rootY, depth, 2.8, INK.white);
  }

  const keepWidth = Math.ceil(width / 2), keepHeight = Math.ceil(height / 2), keep = new Uint8Array(keepWidth * keepHeight);
  for (let y = 0; y < keepHeight; y++) for (let x = 0; x < keepWidth; x++) {
    const at = pixel(x * 2, y * 2) + 3;
    keep[y * keepWidth + x] = 255 * (1 - cityPixels[at] / 255) * (1 - letterPixels[at] / 255) * quietAt(x * 2, y * 2);
  }
  if (!await breathe()) return;
  return {
    dots: dots.done(), dotCount: dots.count, lawnDots: lawnDots.done(), lawnDotCount: lawnDots.count,
    blades: new Float32Array(vertices), bladeIndex: new Uint32Array(index), keep, keepWidth, keepHeight, lawnTop,
  };
}
