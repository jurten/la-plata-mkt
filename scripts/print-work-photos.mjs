// Print the blue grain copy of every photo in the cases' "Las piezas" section.
// Usage: npm run assets:grain [-- veterinary legal]
// Reads public/work/<type>-photos/piece-N.webp and writes piece-N-grain.webp beside it.
import { readdir } from 'node:fs/promises';
import sharp from 'sharp';

const PAPER = [0xed, 0xf1, 0xff], INK = [0x15, 0x36, 0xf1]; // --blue in the light palette
const ROWS = 430, CELL = 2; // dots from top to bottom, and pixels per dot
// Photos need sharpening. Drawings are sharp already: they need clean paper, and dark areas light
// enough for the lines on them to show.
const LOOK = { veterinary: { lift: .7, sharpen: 1.1, paper: 1 }, legal: { lift: .4, sharpen: 0, paper: .9 } };
const TONES = 4; // few flat tones keep the noise small enough to download

async function print(source, target, { lift, sharpen, paper }) {
  const { width, height } = await sharp(source).metadata();
  const h = ROWS, w = Math.round(h * width / height), W = w * CELL, H = h * CELL;
  const rgb = await sharp(source).resize(w, h, { fit: 'fill' }).removeAlpha().toColourspace('srgb').raw().toBuffer();
  const light = Float32Array.from({ length: w * h }, (_, i) => (rgb[i * 3] * .3 + rgb[i * 3 + 1] * .59 + rgb[i * 3 + 2] * .11) / 255);
  const sorted = Float32Array.from(light).sort();
  const low = sorted[Math.floor(sorted.length * .02)], high = sorted[Math.floor(sorted.length * .97)];
  const at = (x, y) => light[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
  // Seeded, so printing the same photo again gives the same file.
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const ink = new Float32Array(W * H);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const value = at(i, j), around = (at(i - 2, j) + at(i + 2, j) + at(i, j - 2) + at(i, j + 2)) / 4;
    // Stretched to the full range and sharpened, so faces survive the dots.
    const level = (value + (value - around) * sharpen - low) / (high - low);
    const tone = level >= paper ? 1 : Math.max(0, level) ** lift;
    const radius = CELL * .76 * Math.sqrt(1 - tone);
    const cx = (i + .5 + (random() - .5) * .6) * CELL, cy = (j + .5 + (random() - .5) * .6) * CELL;
    if (radius < .17) continue;
    for (let y = Math.max(0, Math.floor(cy - radius - 1)); y <= Math.min(H - 1, cy + radius + 1); y++)
      for (let x = Math.max(0, Math.floor(cx - radius - 1)); x <= Math.min(W - 1, cx + radius + 1); x++) {
        const cover = Math.max(0, Math.min(1, radius + .5 - Math.hypot(x + .5 - cx, y + .5 - cy)));
        ink[y * W + x] += cover * (1 - ink[y * W + x]);
      }
  }
  const pixels = Buffer.alloc(W * H * 3);
  ink.forEach((amount, i) => {
    const step = Math.round(amount * (TONES - 1)) / (TONES - 1);
    for (let c = 0; c < 3; c++) pixels[i * 3 + c] = Math.round(PAPER[c] + (INK[c] - PAPER[c]) * step);
  });
  await sharp(pixels, { raw: { width: W, height: H, channels: 3 } }).webp({ lossless: true, effort: 6 }).toFile(target);
}

const types = process.argv.slice(2).length ? process.argv.slice(2) : ['veterinary', 'legal'];
await Promise.all(types.map(async type => {
  const folder = `public/work/${type}-photos`;
  const photos = (await readdir(folder)).filter(file => /^piece-\d+\.webp$/.test(file));
  await Promise.all(photos.map(file => print(`${folder}/${file}`, `${folder}/${file.replace('.webp', '-grain.webp')}`, LOOK[type])));
  console.log(`${type}: ${photos.length} photos printed`);
}));
