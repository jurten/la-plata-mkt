import { createElement, useEffect, useRef } from 'react';
import { FILM_EVENT, FILM_FRAMES } from '../lib/approach-film';

/*
 * Scroll-scrubbed chrome film: the two Enfoque pieces collide, turn into liquid
 * metal and LPM breaks through. approach.ts owns the timeline and announces the
 * film position; this component only loads the transparent frames and paints them.
 * Until every frame has arrived the CSS pieces keep playing their own ending.
 */
export default function ChromeCollision() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.closest<HTMLElement>('[data-approach]');
    const context = canvas?.getContext('2d');
    if (!canvas || !root || !context) return;

    const small = matchMedia('(max-width: 700px)').matches;
    canvas.width = small ? 800 : 1280;
    canvas.height = small ? 450 : 720;
    const frames: HTMLImageElement[] = [];
    let alive = true;
    let ready = false;
    let painted = -1;

    const paint = (position: number) => {
      if (!ready) return;
      const index = Math.round(Math.min(1, Math.max(0, position)) * (FILM_FRAMES - 1));
      if (index === painted) return;
      painted = index;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(frames[index], 0, 0, canvas.width, canvas.height);
      canvas.dataset.frame = String(index);
    };
    const seek = (event: Event) => paint((event as CustomEvent<number>).detail);
    root.addEventListener(FILM_EVENT, seek);

    const load = async () => {
      try {
        await Promise.all(Array.from({ length: FILM_FRAMES }, (_, index) => {
          const image = frames[index] = new Image();
          image.src = `/approach/${small ? 'film-800' : 'film-1280'}/${String(index).padStart(2, '0')}.webp`;
          return image.decode();
        }));
      } catch {
        return; // The CSS ending stays in place when a frame cannot be loaded.
      }
      if (!alive) return;
      ready = true;
      paint(Number(root.dataset.approachFilmPosition ?? 0));
      root.dataset.approachFilm = 'ready';
    };
    void load();

    return () => {
      alive = false;
      root.removeEventListener(FILM_EVENT, seek);
      delete root.dataset.approachFilm;
    };
  }, []);

  // No JSX: Vite's refresh preamble for .tsx is an inline script the CSP rejects.
  return createElement('canvas', { ref: canvasRef, className: 'approach-film__canvas', 'aria-hidden': true });
}
