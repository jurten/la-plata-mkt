import type { Root } from 'react-dom/client';
import { getTranslator } from '../lib/i18n';
import { getSystemStages } from '../lib/system-stages';

const scene = document.querySelector<HTMLElement>('[data-system-orbit]');
const mount = scene?.querySelector<HTMLElement>('[data-system-journey]');

if (scene && mount) {
  let journey: Root | undefined;
  let left = false;

  // The liquid edges of the scene read this attribute; React listens on its own.
  const pause = (event: Event) => { scene.dataset.orbitPaused = String((event as CustomEvent<boolean>).detail); };
  window.addEventListener('lpm:transmission-pause', pause);

  // The server already rendered the bands. React arrives shortly before they are
  // seen, from the bundle, because the CSP rejects Astro's inline island loader.
  const nearby = new IntersectionObserver(async entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    nearby.disconnect();
    // Development only: Vite's refresh preamble is an inline script the CSP also rejects.
    if (import.meta.env.DEV) Object.assign(window, { $RefreshReg$: () => {}, $RefreshSig$: () => (type: unknown) => type });
    const [{ createElement }, { hydrateRoot }, { default: SystemJourney }] = await Promise.all([
      import('react'), import('react-dom/client'), import('../components/SystemJourney'),
    ]);
    if (left) return;
    const t = getTranslator(window.location.pathname);
    journey = hydrateRoot(mount, createElement(SystemJourney, { stages: getSystemStages(t), label: t('Recorrido de publicidad a venta') }));
  }, { rootMargin: '100% 0px' });
  nearby.observe(mount);

  document.addEventListener('astro:before-swap', () => {
    left = true;
    nearby.disconnect();
    window.removeEventListener('lpm:transmission-pause', pause);
    journey?.unmount();
  }, { once: true });
}
