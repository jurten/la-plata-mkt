import type { Root } from 'react-dom/client';
import { getTranslator } from '../lib/i18n';
import { getSystemStages } from '../lib/system-stages';
import { getSystemStory } from '../lib/system-story';

const scene = document.querySelector<HTMLElement>('[data-system-orbit]');
const mount = scene?.querySelector<HTMLElement>('[data-system-story]');

if (scene && mount) {
  let story: Root | undefined;
  let left = false;

  // The city behind the story reads this attribute when it starts; React listens on its own.
  const pause = (event: Event) => { scene.dataset.orbitPaused = String((event as CustomEvent<boolean>).detail); };
  window.addEventListener('lpm:transmission-pause', pause);

  // The server already rendered the story. React arrives shortly before it is
  // seen, from the bundle, because the CSP rejects Astro's inline island loader.
  const nearby = new IntersectionObserver(async entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    nearby.disconnect();
    // Development only: Vite's refresh preamble is an inline script the CSP also rejects.
    if (import.meta.env.DEV) Object.assign(window, { $RefreshReg$: () => {}, $RefreshSig$: () => (type: unknown) => type });
    const [{ createElement }, { hydrateRoot }, { default: SystemStory }] = await Promise.all([
      import('react'), import('react-dom/client'), import('../components/SystemStory'),
    ]);
    if (left) return;
    const t = getTranslator(window.location.pathname);
    story = hydrateRoot(mount, createElement(SystemStory, { stages: getSystemStages(t), story: getSystemStory(t), title: `${t('El sistema')} ${t('completo')}`, label: t('Recorrido de publicidad a venta') }));
  }, { rootMargin: '100% 0px' });
  nearby.observe(mount);

  document.addEventListener('astro:before-swap', () => {
    left = true;
    nearby.disconnect();
    window.removeEventListener('lpm:transmission-pause', pause);
    story?.unmount();
  }, { once: true });
}
