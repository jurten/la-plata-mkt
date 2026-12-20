import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// The puzzle is assembled in the markup, so no-JS and reduced-motion visitors see it
// finished. With motion allowed, the pieces start scattered and lock in as you scroll.
const SCATTER = [
  { xPercent: -45, yPercent: -95, rotation: -22 },
  { xPercent: 30, yPercent: 85, rotation: 16 },
  { xPercent: -10, yPercent: -120, rotation: -9 },
  { xPercent: 40, yPercent: 105, rotation: 24 },
  { xPercent: 85, yPercent: -70, rotation: -18 },
];

const root = document.querySelector<HTMLElement>('[data-work-puzzle]');
if (root) {
  const pieces = [...root.querySelectorAll<HTMLElement>('[data-work-puzzle-piece]')];
  const board = root.querySelector<HTMLElement>('.work-puzzle-board')!;
  const labels = [...root.querySelectorAll<HTMLElement>('[data-work-puzzle-label]')];
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: board, start: 'top 95%', end: 'bottom 45%', scrub: .7 },
    });
    pieces.forEach((piece, index) => {
      timeline.from(piece, { ...SCATTER[index % SCATTER.length], scale: .82, opacity: 0, duration: 1, ease: 'back.out(1.5)' }, index * .32);
    });
    timeline.from(labels, { opacity: 0, y: 14, duration: .6, stagger: .12, ease: 'power2.out' }, '>-0.5');
  });
  document.addEventListener('astro:before-swap', () => media.revert(), { once: true });
}
