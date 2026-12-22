import { createElement, useEffect, useRef } from 'react';
import { FILMS, FORM_EVENT, FORMS, HINT_EVENT, HINT_MS, type Form } from '../lib/approach-forms';

/*
 * Liquid chrome that melts, and crashes, from form to form. approach.ts decides
 * which form is current; this component plays the matching film, backwards when
 * needed, on a transparent canvas. Until a film has loaded the still images
 * underneath cross-fade instead.
 */
type Play = { film: string; from: number; to: number; start: number; duration: number };
type Hint = { film: string; start: number; calm?: { start: number; from: number } };

const ease = (value: number) => { const t = Math.min(1, Math.max(0, value)); return t * t * (3 - 2 * t); };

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
    let hint: Hint | undefined;
    let position = 0;
    let shown = (root.dataset.approachState ?? 'marketing') as Form;
    let wanted = shown;

    const fit = (film: string) => {
      const { ratio, reach, heights } = FILMS[film];
      if (canvas.dataset.film === film) return;
      canvas.dataset.film = film;
      canvas.height = heights[screen];
      canvas.width = Math.round(heights[screen] * ratio);
      canvas.style.setProperty('--film-ratio', String(ratio));
      canvas.style.setProperty('--film-reach', String(reach));
    };

    const draw = (film: string, at: number) => {
      const index = Math.round(at * (FILMS[film].frames - 1));
      if (canvas.dataset.frame === `${film}:${index}`) return;
      fit(film);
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

    // The form softens and pulls itself together, a little further each time.
    // Neighbouring frames are blended, so a few of them give a fluid wobble.
    const strain = (film: string, at: number, sway: number) => {
      fit(film);
      const frames = films.get(film)!;
      const exact = at * (frames.length - 1);
      const index = Math.min(frames.length - 2, Math.floor(exact));
      // Mostly one frame or the other: a long blend would show double edges.
      const blend = ease((exact - index - .3) / .4);
      const { width, height } = canvas;
      context.clearRect(0, 0, width, height);
      context.save();
      context.translate(width / 2, height / 2);
      context.scale(1 + sway, 1 - sway);
      context.translate(-width / 2, -height / 2);
      context.globalAlpha = 1 - blend;
      context.drawImage(frames[index], 0, 0, width, height);
      context.globalCompositeOperation = 'lighter';
      context.globalAlpha = blend;
      context.drawImage(frames[index + 1], 0, 0, width, height);
      context.restore();
      canvas.dataset.frame = 'hint';
    };

    // The megaphone looks in from the edge of the page. Same layout as the
    // crash film: each form stands in a square two thirds of the frame high.
    const peek = (film: string, amount: number, time: number) => {
      fit(film);
      const { width, height } = canvas;
      const square = height / 1.5;
      const left = (width - square) / 2;
      const top = (height - square) / 2;
      const still = (form: Form) => root.querySelector<HTMLImageElement>(`[data-form="${form}"]`)!;
      const box = canvas.getBoundingClientRect();
      const edge = Math.max(0, -box.left / box.width) * width;
      const tip = Math.min(edge + square * .36, left + square * .02);
      const hidden = edge - square * .95;
      const shown = tip - square * .9;
      const tremble = Math.sin(time * .045) * square * .004 * amount;
      context.clearRect(0, 0, width, height);
      // The computer edges away from it.
      context.drawImage(still('technology'), left + square * .012 * amount + tremble, top, square, square);
      context.save();
      context.translate(hidden + (shown - hidden) * amount + square / 2, top + square * .48 + tremble * 2);
      context.rotate(-.12 + .06 * amount + Math.sin(time * .008) * .02);
      context.drawImage(still('marketing'), -square / 2, -square / 2, square, square);
      context.restore();
      canvas.dataset.frame = 'hint';
    };

    const restless = (now: number) => {
      if (!hint) return;
      const { film, start, calm } = hint;
      const time = Math.max(0, now - start);
      const u = Math.min(1, time / HINT_MS);
      const settle = calm ? 1 - ease((now - calm.start) / 450) : 1;
      const limit = FILMS[film].strain;
      if (limit === undefined) {
        // In, a look around, back out, and a beat of nothing before the charge.
        const amount = calm ? calm.from * settle : ease(u / .3) * (1 - ease((u - .55) / .22));
        position = amount;
        peek(film, amount, time);
      } else {
        position = calm ? calm.from * settle : limit * (.78 + .22 * ease(u)) * ease(u * 3) * (.62 - .38 * Math.cos(u * Math.PI * 5));
        strain(film, position, Math.sin(time * .016) * .035 * ease(u * 3) * (1 - ease((u - .88) / .12)) * settle);
      }
      if (calm && settle <= 0) { hint = undefined; delete root.dataset.approachRestless; return; }
      raf = requestAnimationFrame(restless);
    };

    const foretell = (event: Event) => {
      const next = (event as CustomEvent<Form | null>).detail;
      if (!next) {
        if (hint && !hint.calm) hint.calm = { start: performance.now(), from: position };
        return;
      }
      const film = Object.keys(FILMS).find(name => FILMS[name].from === shown && FILMS[name].to === next);
      if (play || !film || !films.has(film)) return;
      cancelAnimationFrame(raf);
      hint = { film, start: performance.now() };
      restless(hint.start); // Drawn before the canvas replaces the still image.
      root.dataset.approachMetal = 'live';
      root.dataset.approachRestless = '';
    };
    root.addEventListener(HINT_EVENT, foretell);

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
      hint = undefined;
      delete root.dataset.approachRestless;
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
      const strained = hint;
      const film = Object.keys(FILMS).find(name => [FILMS[name].from, FILMS[name].to].every(form => form === shown || form === wanted))!;
      if (!films.has(film)) {
        shown = wanted;
        hint = undefined;
        delete root!.dataset.approachRestless;
        delete root!.dataset.approachMetal; // The still image underneath takes over.
        return;
      }
      const from = FILMS[film].from === shown ? 0 : 1;
      // A form that was already giving way melts on from where it is.
      const start = strained?.film === film && FILMS[film].strain && from === 0 ? position : from;
      run(film, start, 1 - from, FILMS[film].time * Math.abs(1 - from - start));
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
      root.removeEventListener(HINT_EVENT, foretell);
      delete root.dataset.approachRestless;
      delete root.dataset.approachMetal;
      delete root.dataset.approachMorphing;
      delete root.dataset.approachFilms;
    };
  }, []);

  // No JSX: Vite's refresh preamble for .tsx is an inline script the CSP rejects.
  return createElement('canvas', { ref: canvasRef, className: 'approach-metal__canvas', 'aria-hidden': true });
}
