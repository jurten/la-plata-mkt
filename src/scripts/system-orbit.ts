import { createCylinder } from '../lib/system-cylinder';
import { createSystemGallery } from './system-circular-gallery';

function initialize(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('[data-orbit-stage]')!;
  const compact = matchMedia('(max-width: 1250px)');
  const forced = matchMedia('(forced-colors: active)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cylinder: ReturnType<typeof createCylinder> | undefined;
  let gallery: ReturnType<typeof createSystemGallery>;
  let generation = 0;
  let sharedPause = false;
  let visible = true;
  const paused = () => sharedPause || !visible || document.hidden;
  function controls() {
    root.dataset.orbitPaused = String(sharedPause);
    cylinder?.wake();
    gallery?.pause(sharedPause);
  }
  function configure() {
    const current = ++generation;
    gallery?.destroy();
    gallery = null;
    cylinder?.destroy();
    cylinder = undefined;
    if (forced.matches) { controls(); return; }
    if (compact.matches) {
      controls();
      if (!reduced.matches) void document.fonts.ready.then(() => {
        if (generation !== current) return;
        gallery = createSystemGallery(stage);
        controls();
      });
      return;
    }
    cylinder = createCylinder(stage, { motion: () => !reduced.matches, paused });
    controls();
  }
  const pause = (event: Event) => { sharedPause = (event as CustomEvent<boolean>).detail; controls(); };
  const motion = () => { if (compact.matches) configure(); else controls(); };
  // Entries can arrive batched (off-screen, then on-screen); only the latest one counts.
  const observer = new IntersectionObserver(entries => { visible = entries[entries.length - 1].isIntersecting; controls(); }, { rootMargin: '200px 0px' });
  observer.observe(root);
  compact.addEventListener('change', configure);
  forced.addEventListener('change', configure);
  reduced.addEventListener('change', motion);
  document.addEventListener('visibilitychange', controls);
  window.addEventListener('lpm:transmission-pause', pause);
  configure();
  document.addEventListener('astro:before-swap', () => {
    generation++;
    gallery?.destroy();
    cylinder?.destroy();
    observer.disconnect();
    compact.removeEventListener('change', configure);
    forced.removeEventListener('change', configure);
    reduced.removeEventListener('change', motion);
    document.removeEventListener('visibilitychange', controls);
    window.removeEventListener('lpm:transmission-pause', pause);
  }, { once: true });
}

document.querySelectorAll<HTMLElement>('[data-system-orbit]').forEach(initialize);
