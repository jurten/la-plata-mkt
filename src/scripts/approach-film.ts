/*
 * Mounts the ChromeCollision React component from a bundled script. The CSP only
 * allows scripts from this origin, so Astro's inline island loader cannot run.
 * React and the frames are only fetched when the film can actually play.
 */
const stage = document.querySelector<HTMLElement>('[data-approach-film-stage]');
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
let mounted = false;

async function mount() {
  if (!stage || mounted || !motion.matches) return;
  mounted = true;
  const [{ createElement }, { createRoot }, { default: ChromeCollision }] = await Promise.all([
    import('react'), import('react-dom/client'), import('../components/ChromeCollision'),
  ]);
  createRoot(stage).render(createElement(ChromeCollision));
}

// Never compete with the hero for the first load.
function schedule() {
  if ('requestIdleCallback' in window) window.requestIdleCallback(() => void mount(), { timeout: 2000 });
  else setTimeout(() => void mount(), 200);
}

if (stage && !saveData) {
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
  motion.addEventListener('change', schedule);
}
