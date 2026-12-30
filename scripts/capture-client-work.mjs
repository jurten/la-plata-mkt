// Capture the delivered client sites for /trabajos/: two stills and a short reel with its poster.
// Also one still per piece for “Las piezas”, for the sites that list `pieces`.
// Usage: node scripts/capture-client-work.mjs [veterinary] [legal] [--pieces]   (needs ffmpeg in PATH)
//        --pieces retakes only the piece stills.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const FPS = 24;
// `reel` is a list of [seconds, scrollY] keyframes; equal positions hold the shot.
const sites = {
  veterinary: {
    // Preview deploy. Stop before the team section (y ≈ 8800): its names are still pending.
    url: 'https://jurten.github.io/brios-preview/',
    cover: 1750, type: 3380, poster: 2.9,
    reel: [[0, 0], [.7, 0], [2.9, 1750], [4.1, 1900], [5.2, 2720], [7.6, 4700], [8.5, 5560], [10.5, 7300], [11.1, 7300]],
    // In the order of `pieces` in src/lib/projects.ts. `hide` clears text the frame would cut.
    pieces: [
      { target: '.service-card', index: 1 },
      { target: '.service-card', index: 3 },
      { target: '.gallery-section .hg-card', index: 1, section: '.gallery-section', left: 0, hide: '.gallery-section *', show: '.hg-card, .hg-card *' },
      { target: '.service-card', index: 2 },
      // A narrower window, so the wide card fills more of the frame.
      { target: '.cta-section h2', parent: true, window: 960, frame: 800, hide: '.location-section *' },
    ],
  },
  legal: {
    url: 'https://laumannasociados.com.ar/',
    cover: 0, type: 1340, poster: 0,
    reel: [[0, 0], [1.3, 0], [2.6, 690], [3.4, 690], [4.7, 1500], [5.6, 1560], [7, 2320], [8.2, 2960], [9.2, 2960], [10.5, 4270], [11.3, 4270]],
  },
};
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
function positionAt(reel, time) {
  const next = reel.findIndex(([t]) => t >= time);
  if (next < 1) return reel[next === 0 ? 0 : reel.length - 1][1];
  const [t0, y0] = reel[next - 1], [t1, y1] = reel[next];
  return y0 + (y1 - y0) * ease((time - t0) / (t1 - t0));
}
// JPEG frames are full range; browsers assume limited-range BT.709 and would shift the colours.
const VIDEO_RANGE = 'scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p';
const BT709 = ['-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);

async function capture(name) {
  const { url, cover, type, poster, reel } = sites[name];
  const frames = await mkdtemp(join(tmpdir(), `lpm-${name}-`));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
    const scrollTo = y => page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.goto(url, { waitUntil: 'load' });
    // Visit the whole range once so lazy media is decoded before recording.
    for (let y = 0; y <= reel.at(-1)[1] + 810; y += 400) { await scrollTo(y); await page.waitForTimeout(90); }
    for (const [suffix, y] of [['', cover], ['-type', type]]) {
      await scrollTo(Math.max(0, y - 300)); await page.waitForTimeout(250);
      await scrollTo(y); await page.waitForTimeout(1600);
      const still = join(frames, `still${suffix}.png`);
      await page.screenshot({ path: still });
      ffmpeg('-i', still, '-c:v', 'libwebp', '-quality', '86', `public/work/${name}${suffix}.webp`);
    }
    await scrollTo(0); await page.waitForTimeout(1500);
    const total = Math.round(reel.at(-1)[0] * FPS);
    for (let i = 0; i < total; i++) {
      const started = Date.now();
      await scrollTo(positionAt(reel, i / FPS));
      await page.screenshot({ path: join(frames, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 95 });
      await page.waitForTimeout(Math.max(0, 1000 / FPS - (Date.now() - started)));
    }
    const pattern = join(frames, '%04d.jpg');
    ffmpeg('-framerate', String(FPS), '-i', pattern, '-vf', VIDEO_RANGE, '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', ...BT709, '-an', '-movflags', '+faststart', `public/work/${name}-transition.mp4`);
    ffmpeg('-i', join(frames, `${String(Math.round(poster * FPS)).padStart(4, '0')}.jpg`), '-c:v', 'libwebp', '-quality', '84', `public/work/${name}-transition.webp`);
  } finally {
    await browser.close();
    await rm(frames, { recursive: true, force: true });
  }
}
// Frames each piece once it sits still: cards that stick while scrolling are taken as they settle,
// before the next one covers them.
async function capturePieces(name) {
  const { url, pieces } = sites[name];
  if (!pieces) return;
  const frames = await mkdtemp(join(tmpdir(), `lpm-${name}-pieces-`));
  const folder = `public/work/${name}-site`;
  await mkdir(folder, { recursive: true });
  const shoot = async (browser, piece, index, phone) => {
    const width = phone ? 390 : piece.window ?? 1120, height = phone ? 800 : 860;
    const frame = phone ? { width: 390, height: 474 } : { width: piece.frame ?? 1060, height: Math.round((piece.frame ?? 1060) * 560 / 1060) };
    const output = phone ? 1080 : 2120;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: Math.ceil(output / frame.width), isMobile: phone, hasTouch: phone });
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    await page.addStyleTag({ content: `header, header *${piece.hide ? `, ${piece.hide}` : ''} { visibility: hidden !important }${piece.show ? ` ${piece.show} { visibility: visible !important }` : ''}` });
    const place = () => page.evaluate(({ target, index = 0, parent, section }) => {
      const found = document.querySelectorAll(target)[index], element = parent ? found.parentElement : found;
      const pageTop = item => item.getBoundingClientRect().top + scrollY;
      const sticky = item => { while (item && getComputedStyle(item).position !== 'sticky') item = item.parentElement; return item; };
      const own = section ? null : sticky(element);
      let top = section ? pageTop(document.querySelector(section)) - 10 : pageTop(element) - (innerHeight - element.offsetHeight) / 2;
      if (own) {
        const all = [...document.querySelectorAll(target)].map(sticky).filter(Boolean);
        all.forEach(item => item.style.setProperty('position', 'static', 'important'));
        top = pageTop(own);
        all.forEach(item => item.style.removeProperty('position'));
        top -= parseFloat(getComputedStyle(own).top);
      }
      window.scrollTo({ top, behavior: 'instant' });
    }, piece);
    await place(); await page.waitForTimeout(700);
    await place(); await page.waitForTimeout(2000);
    const box = await page.evaluate(({ target, index = 0, parent }) => {
      const found = document.querySelectorAll(target)[index], { top, height } = (parent ? found.parentElement : found).getBoundingClientRect();
      return top + height / 2;
    }, piece);
    const y = Math.max(0, Math.min(height - frame.height, Math.round(box - frame.height / 2)));
    const still = join(frames, `${index}${phone ? '-phone' : ''}.png`);
    await page.screenshot({ path: still, clip: { x: phone ? 0 : piece.left ?? (width - frame.width) / 2, y, ...frame } });
    await page.close();
    const save = (size, suffix) => ffmpeg('-i', still, '-vf', `scale=${size}:-2:flags=lanczos`, '-c:v', 'libwebp', '-quality', '82', `${folder}/piece-${index + 1}${suffix}.webp`);
    if (phone) save(output, '-phone');
    else { save(output, ''); save(output / 2, '-1060'); }
  };
  try {
    // One browser per size: ten pages in the same one starve each other and the screenshots time out.
    await Promise.all([false, true].map(async phone => {
      const browser = await chromium.launch();
      try { await Promise.all(pieces.map((piece, index) => shoot(browser, piece, index, phone))); } finally { await browser.close(); }
    }));
  } finally {
    await rm(frames, { recursive: true, force: true });
  }
}
const names = process.argv.slice(2).filter(name => name !== '--pieces');
const chosen = names.length ? names : Object.keys(sites);
if (!process.argv.includes('--pieces')) await Promise.all(chosen.map(capture));
await Promise.all(chosen.map(capturePieces));
