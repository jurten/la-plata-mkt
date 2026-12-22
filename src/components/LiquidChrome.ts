import { createElement, useEffect, useRef } from 'react';
import { FILMS, FORM_EVENT, FORMS, type Form } from '../lib/approach-forms';

/*
 * Liquid chrome that melts, and crashes, from form to form. approach.ts decides
 * which form is current; this component plays the matching film, backwards when
 * needed, on a transparent canvas. Until a film has loaded the still images
 * underneath cross-fade instead.
 */
type Play = { film: string; from: number; to: number; start: number; duration: number };

export default function LiquidChrome() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.closest<HTMLElement>('[data-approach]');
    const context = canvas?.getContext('2d');
    if (!canvas || !root || !context) return;

    const screen = matchMedia('(max-width: 700px)').matches ? 1 : 0;
    const films = new Map<string, HTMLImageElement[]>();
    let alive = true;
    let raf = 0;
    let play: Play | undefined;
    let position = 0;
    let shown = (root.dataset.approachState ?? 'marketing') as Form;
    let wanted = shown;

    const draw = (film: string, at: number) => {
      const { frames, ratio, reach, heights } = FILMS[film];
      const index = Math.round(at * (frames - 1));
      if (canvas.dataset.frame === `${film}:${index}`) return;
      if (canvas.dataset.film !== film) {
        canvas.dataset.film = film;
        canvas.height = heights[screen];
        canvas.width = Math.round(heights[screen] * ratio);
        canvas.style.setProperty('--film-ratio', String(ratio));
        canvas.style.setProperty('--film-reach', String(reach));
      }
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(films.get(film)![index], 0, 0, canvas.width, canvas.height);
      canvas.dataset.frame = `${film}:${index}`;
    };

    // Frames stay compressed: a whole set would take hundreds of megabytes once
    // decoded. Only the next few in the playing direction are prepared.
    const prepare = (film: string, at: number, direction: number) => {
      const frames = films.get(film)!;
      const index = Math.round(at * (frames.length - 1));
      for (let ahead = 1; ahead <= 4; ahead++) void frames[index + ahead * direction]?.decode().catch(() => {});
    };

    const tick = (now: number) => {
      if (!play) return;
      const time = Math.min(1, Math.max(0, now - play.start) / play.duration);
      position = play.from + (play.to - play.from) * time;
      draw(play.film, position);
      prepare(play.film, position, play.to > play.from ? 1 : -1);
      if (time < 1) { raf = requestAnimationFrame(tick); return; }
      shown = play.to ? FILMS[play.film].to : FILMS[play.film].from;
      play = undefined;
      delete root.dataset.approachMorphing;
      if (shown !== wanted) morph();
    };

    const run = (film: string, from: number, to: number, duration: number) => {
      cancelAnimationFrame(raf);
      play = { film, from, to, start: performance.now(), duration };
      draw(film, from); // The canvas is revealed in this same frame.
      prepare(film, from, to > from ? 1 : -1);
      root.dataset.approachMorphing = '';
      root.dataset.approachMetal = 'live';
      raf = requestAnimationFrame(tick);
    };

    function morph() {
      if (play) {
        const { from: first, to: last, time } = FILMS[play.film];
        // Already heading there, or the visitor changed their mind: turn back.
        if (wanted === (play.to ? last : first)) return;
        const end = wanted === first ? 0 : wanted === last ? 1 : play.to;
        // A third form has to wait for the metal to settle, so hurry this one.
        const pace = wanted === first || wanted === last ? time : time / 2.5;
        run(play.film, position, end, Math.max(80, Math.abs(end - position) * pace));
        return;
      }
      if (shown === wanted) return;
      const film = Object.keys(FILMS).find(name => [FILMS[name].from, FILMS[name].to].every(form => form === shown || form === wanted))!;
      if (!films.has(film)) {
        shown = wanted;
        delete root!.dataset.approachMetal; // The still image underneath takes over.
        return;
      }
      const from = FILMS[film].from === shown ? 0 : 1;
      run(film, from, 1 - from, FILMS[film].time);
    }

    const change = (event: Event) => {
      wanted = (event as CustomEvent<Form>).detail;
      if (FORMS.includes(wanted)) morph();
    };
    root.addEventListener(FORM_EVENT, change);

    const load = async (film: string) => {
      const frames = Array.from({ length: FILMS[film].frames }, (_, index) => {
        const image = new Image();
        const loaded = new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; });
        image.src = `/approach/${film}-${FILMS[film].heights[screen]}/${String(index).padStart(2, '0')}.webp`;
        return { image, loaded };
      });
      await Promise.all(frames.map(frame => frame.loaded));
      if (alive) films.set(film, frames.map(frame => frame.image));
    };
    void (async () => {
      // In the order the metal needs them. A film that fails keeps its cross-fade.
      for (const film of Object.keys(FILMS)) {
        if (!alive) return;
        await load(film).catch(() => {});
      }
      if (alive) root.dataset.approachFilms = String(films.size);
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      root.removeEventListener(FORM_EVENT, change);
      delete root.dataset.approachMetal;
      delete root.dataset.approachMorphing;
      delete root.dataset.approachFilms;
    };
  }, []);

  // No JSX: Vite's refresh preamble for .tsx is an inline script the CSP rejects.
  return createElement('canvas', { ref: canvasRef, className: 'approach-metal__canvas', 'aria-hidden': true });
}
