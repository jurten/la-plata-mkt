import { gsap } from 'gsap';

// The puzzle is assembled in the markup, so no-JS and reduced-motion visitors see it
// finished. With motion allowed the pieces lock together once, when the board arrives,
// on their own clock: like every scene on these pages, scrolling starts it but never drives it.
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
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (forced-colors: none)', () => {
    const timeline = gsap.timeline({ paused: true });
    pieces.forEach((piece, index) => {
      timeline.from(piece, { ...SCATTER[index % SCATTER.length], scale: .82, opacity: 0, duration: .9, ease: 'back.out(1.3)' }, index * .16);
    });
    timeline.from(labels, { opacity: 0, y: 14, duration: .5, stagger: .08, ease: 'power2.out' }, '>-.5');
    const arrival = new IntersectionObserver(entries => {
      // A busy page can deliver several records at once, oldest first.
      if (!entries.some(entry => entry.isIntersecting)) return;
      arrival.disconnect();
      timeline.play();
    }, { threshold: .4 });
    arrival.observe(board);
    return () => arrival.disconnect();
  });
}
