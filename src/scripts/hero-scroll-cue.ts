// Hides the hero scroll cue once the visitor starts scrolling and brings it back near the top.
const HIDE_AFTER = 50;

function initHeroScrollCue() {
  const cue = document.querySelector<HTMLElement>('[data-scroll-cue]');
  if (!cue) return;
  const update = () => cue.classList.toggle('is-hidden', window.scrollY > HIDE_AFTER);
  update();
  window.addEventListener('scroll', update, { passive: true });
  document.addEventListener('astro:before-swap', () => window.removeEventListener('scroll', update), { once: true });
}

initHeroScrollCue();
