// One continuous sound per illustration, all in D major so the overlapping
// edges of the staggered scenes stay consonant. Each lasts the whole
// animation (LENGTH, which matches `playTime` in about-value-blobs.ts),
// starts almost silent and resolves exactly when the shape completes.
//   0 · Combinar miradas      union: two voices tap closer, then meet in a chord
//   1 · Entender el problema  reveal: a soft chord fades in and brightens
//   2 · Articular soluciones  tuning: plucks step up and settle on the chord
// Soft mallet tones and a clean pad only: no gliding pitch, beating or noise.
export const LENGTH = 3.3;
// Every cue rings out with a smooth fade. The last one closes the sequence,
// so its fade is longer.
const TAIL = 1;
const LAST_TAIL = 1.8;
// Joining a cue later than this would only leave an abrupt fragment.
const JOIN_LIMIT = LENGTH - .6;
// Kept low on purpose: these accompany the visuals, they never lead.
const TARGET_RMS = .0165;
const PEAK_MAX = .135;
const TAU = Math.PI * 2;

const D4 = 293.66, E4 = 329.63, FS4 = 369.99, A4 = 440, B4 = 493.88, D5 = 587.33, D6 = 1174.66;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const left = (pan: number) => Math.cos((pan + 1) * Math.PI / 4);
const right = (pan: number) => Math.sin((pan + 1) * Math.PI / 4);

type Note = { at: number; freq: number; gain: number; pan: number; decay: number };
type Writer = (rate: number, L: Float32Array, R: Float32Array) => void;

// A warm, rounded mallet: a pure tone with a faint octave that fades fast.
function mallet(notes: Note[]): Writer {
  return (rate, L, R) => {
    for (const { at, freq, gain, pan, decay } of notes) {
      const from = Math.round(at * rate);
      const to = Math.min(L.length, from + Math.ceil(decay * 7 * rate));
      for (let i = from; i < to; i++) {
        const dt = (i - from) / rate;
        const env = (1 - Math.exp(-dt / .006)) * Math.exp(-dt / decay);
        const v = gain * env * (Math.sin(TAU * freq * dt) + .1 * Math.sin(TAU * 2 * freq * dt) * Math.exp(-dt / .07));
        L[i] += v * left(pan);
        R[i] += v * right(pan);
      }
    }
  };
}
const chord = (at: number, freqs: number[], gain: number, decay = .5): Note[] =>
  freqs.map((freq, k) => ({ at, freq, gain: gain * (1 - k * .12), pan: (k - (freqs.length - 1) / 2) * .18, decay }));

// Velocity grows toward the finish, so each cue starts nearly silent.
const swell = (t: number) => .18 + .62 * smooth(t / LENGTH) ** 1.4;

const unionTimes = [0, .6, 1.14, 1.62, 2.04, 2.4, 2.7, 2.96, 3.15];
const union = mallet([
  ...unionTimes.map((at, k) => {
    const side = k % 2 ? 1 : -1;
    return { at, freq: side < 0 ? FS4 : A4, gain: swell(at), pan: side * .7 * (1 - smooth(at / LENGTH)), decay: .42 };
  }),
  ...chord(LENGTH, [D4, FS4, A4], 1, .8),
]);

const tuningSteps: [number, number][] = [[0, D4], [.8, E4], [1.45, FS4], [2.02, A4], [2.52, B4], [2.95, A4]];
const tuning = mallet([
  ...tuningSteps.map(([at, freq], k) => ({ at, freq, gain: swell(at), pan: (k % 2 ? .22 : -.22) * (1 - at / LENGTH), decay: .45 })),
  ...chord(LENGTH, [D4, A4, D5], 1, 1.1),
]);

const reveal: Writer = (rate, L, R) => {
  const tones = [D4, FS4, A4, D5];
  const pans = [-.3, .2, -.1, .3];
  const gains = tones.map(() => new Float32Array(4));
  for (let i = 0; i < L.length; i++) {
    const t = i / rate;
    if (i % 64 === 0) {
      // The tone opens from muffled to clear as the ellipse sharpens.
      const cutoff = 320 * 2 ** (smooth(t / LENGTH) * 2.4);
      tones.forEach((f, k) => {
        for (let h = 1; h <= 3; h++) gains[k][h] = 1 / h ** 1.8 / Math.sqrt(1 + (h * f / cutoff) ** 4);
      });
    }
    const env = (t < LENGTH ? smooth(t / LENGTH) ** 1.6 : Math.exp(-(t - LENGTH) / .45));
    let l = 0, r = 0;
    tones.forEach((f, k) => {
      let v = 0;
      for (let h = 1; h <= 3; h++) v += gains[k][h] * Math.sin(TAU * h * f * t);
      l += v * left(pans[k]) * .5;
      r += v * right(pans[k]) * .5;
    });
    L[i] = env * l; R[i] = env * r;
  }
  mallet([{ at: LENGTH - .02, freq: D6, gain: .35, pan: .15, decay: .35 }, ...chord(LENGTH, [D4, A4], .55, .7)])(rate, L, R);
};

const writers: [Writer, number][] = [[union, TAIL], [reveal, TAIL], [tuning, LAST_TAIL]];

function render(context: AudioContext, [write, tail]: [Writer, number]) {
  const rate = context.sampleRate;
  const clip = context.createBuffer(2, Math.ceil(rate * (LENGTH + tail)), rate);
  const L = clip.getChannelData(0), R = clip.getChannelData(1);
  write(rate, L, R);
  // Balance the three by loudness rather than by peak, then cap the peak.
  // Measure over the shared length so a longer tail doesn't skew the balance.
  const span = Math.min(L.length, Math.ceil(rate * (LENGTH + .5)));
  let peak = 0, energy = 0;
  for (let i = 0; i < L.length; i++) {
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    if (i < span) energy += L[i] * L[i] + R[i] * R[i];
  }
  const rms = Math.sqrt(energy / (2 * span));
  const scale = rms ? Math.min(TARGET_RMS / rms, PEAK_MAX / peak) : 0;
  // Close every tail with a smooth cosine fade.
  const fade = Math.floor(rate * (tail - .2));
  for (let i = 0; i < L.length; i++) {
    const g = scale * Math.sin(Math.min(1, (L.length - i) / fade) * Math.PI / 2) ** 2;
    L[i] *= g; R[i] *= g;
  }
  return clip;
}

export function createValueSound() {
  let context: AudioContext | undefined;
  const clips: (AudioBuffer | undefined)[] = [];
  const done = new Set<number>();
  const playing = new Map<number, { source: AudioBufferSourceNode; level: GainNode }>();

  function unlock() {
    if (!window.AudioContext || context?.state === 'running') return;
    try {
      const first = !context;
      context ??= new AudioContext({ latencyHint: 'interactive' });
      if (context.state !== 'running') void context.resume().catch(() => {});
      // Render one cue per task so the click never blocks a long frame.
      if (first) writers.forEach((cue, index) => setTimeout(() => {
        try { if (context) clips[index] = render(context, cue); } catch { /* stay silent */ }
      }, index * 16));
    } catch { /* Keep the illustrations functional when audio is unavailable. */ }
  }
  // `position` is the animation time. The cue follows it, so resuming after a
  // pause or a late click joins the sound where the animation is.
  function play(index: number, position: number) {
    if (context?.state !== 'running' || !clips[index] || done.has(index) || playing.has(index)) return;
    if (position < 0 || position > JOIN_LIMIT) return;
    const source = context.createBufferSource();
    source.buffer = clips[index]!;
    const level = context.createGain();
    if (position > .05) {
      level.gain.setValueAtTime(0, context.currentTime);
      level.gain.linearRampToValueAtTime(1, context.currentTime + .12);
    }
    source.connect(level).connect(context.destination);
    source.onended = () => {
      if (playing.get(index)?.source !== source) return;
      playing.delete(index);
      done.add(index);
    };
    source.start(context.currentTime, position);
    playing.set(index, { source, level });
  }
  function stop(index: number) {
    const voice = playing.get(index);
    if (!voice || !context) return;
    playing.delete(index);
    voice.level.gain.cancelScheduledValues(context.currentTime);
    voice.level.gain.setTargetAtTime(0, context.currentTime, .015);
    voice.source.stop(context.currentTime + .08);
  }
  function silence() { [...playing.keys()].forEach(stop); }
  return {
    unlock, play, stop, silence,
    // Allow a cue to play again, for a replay the visitor asked for.
    rearm(index: number) { stop(index); done.delete(index); },
    destroy() { silence(); void context?.close(); },
  };
}
