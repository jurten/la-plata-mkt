import { pageId } from '../lib/navigation';

const nativeKey = 'lpm-native-navigation';

// The two edges of one rising sheet pass through the viewport in turn.
// A broad crest travels sideways, then relaxes as the edge leaves the frame.
function curtainFrames(covering: boolean) {
  const anchor = covering ? 100 : 0;
  const depth = Math.min(18, 14 * innerWidth / innerHeight);
  return Array.from({ length: 13 }, (_, step) => {
    const t = step / 12;
    const bend = depth * Math.sin(Math.PI * t) * (covering ? -1 : 1);
    const points = Array.from({ length: 65 }, (_, i) => {
      const x = i / 64;
      const arch = 4 * x * (1 - x);
      const twist = .24 * Math.sin(Math.PI * (3 * x - t - (covering ? 0 : .6)));
      const y = 101 - 102 * t + bend * arch * (1 + twist);
      return `${x * 100}% ${y.toFixed(3)}%`;
    });
    return { clipPath: `polygon(0% ${anchor}%, ${points.join(', ')}, 100% ${anchor}%)` };
  });
}

export function enhancePageNavigation(motionAllowed: () => boolean, beforeLeave: () => void) {
  const root = document.documentElement;
  const cover = document.querySelector<HTMLElement>('[data-page-transition]')!;
  const sheet = cover.querySelector<HTMLElement>('.curtain-sheet')!;
  const mark = cover.querySelector<HTMLElement>('.curtain-mark')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  let animations: Animation[] = [];
  let navigatingTo: string | undefined;
  let prefetch: HTMLLinkElement | undefined;
  let recoveryTimer = 0;
  function reset() {
    animations.forEach(animation => animation.cancel());
    animations = [];
    prefetch?.remove();
    clearTimeout(recoveryTimer);
    delete root.dataset.navArrival;
    delete root.dataset.navigationPhase;
    cover.hidden = true;
    navigatingTo = undefined;
  }
  async function animateCover(closing: boolean) {
    const duration = closing ? 300 : 440;
    const options: KeyframeAnimationOptions = { duration, fill: 'both' };
    animations = [
      sheet.animate(curtainFrames(closing), {
        ...options, easing: closing ? 'cubic-bezier(.65,0,.24,1)' : 'cubic-bezier(.66,0,.22,1)',
      }),
      mark.animate(closing ? [
        { opacity: 0 },
        { opacity: 0, offset: .45 },
        { opacity: 1, offset: .72 },
        { opacity: 1 },
      ] : [
        { opacity: 1 },
        { opacity: 1, offset: .26 },
        { opacity: 0, offset: .42 },
        { opacity: 0 },
      ], options),
    ];
    await Promise.allSettled(animations.map(animation => animation.finished));
  }
  async function reveal() {
    if (!motionAllowed() || !cover.animate) { reset(); return; }
    root.dataset.navigationPhase = 'revealing';
    await animateCover(false);
    // A keyboard activation can start a new departure during the reveal.
    if (root.dataset.navigationPhase === 'revealing') reset();
  }
  function useNativeNavigation(href: string) {
    // A project zoom owns its own transition. Do not cover its arriving image.
    try { sessionStorage.setItem(nativeKey, JSON.stringify({ href, created: Date.now() })); }
    catch { /* No storage, keep native links available. */ }
  }
  async function navigate(href: string) {
    if (navigatingTo) return;
    if (!motionAllowed() || !cover.animate) {
      useNativeNavigation(href);
      beforeLeave();
      location.assign(href);
      return;
    }
    if (!cover.hidden) reset();
    // Let the browser fetch the next document during the exit, if supported.
    prefetch = document.createElement('link');
    prefetch.rel = 'prefetch';
    prefetch.href = href;
    document.head.append(prefetch);
    navigatingTo = href;
    root.dataset.navigationPhase = 'covering';
    cover.hidden = false;
    await animateCover(true);
    if (!navigatingTo) return;
    // Keep the mobile menu visible behind the curtain until fully covered.
    beforeLeave();
    root.dataset.navigationPhase = 'loading';
    location.assign(href);
    recoveryTimer = window.setTimeout(reset, 12000);
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self') || link.relList.contains('external')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || !pageId(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    if (link.hasAttribute('data-no-transition')) { useNativeNavigation(link.href); return; }
    event.preventDefault();
    void navigate(link.href);
  });
  // The language switcher has already saved the form and resolved the hash.
  window.addEventListener('lpm:navigate', event => {
    const url = new URL((event as CustomEvent<string>).detail, location.href);
    if (url.origin !== location.origin || !pageId(url.pathname)) return;
    event.preventDefault();
    void navigate(url.href);
  });
  const releaseMotion = () => {
    if (!motionAllowed()) {
      const href = navigatingTo;
      const loading = root.dataset.navigationPhase === 'loading';
      reset();
      if (href) {
        useNativeNavigation(href);
        if (!loading) { beforeLeave(); location.assign(href); }
      }
    }
  };
  reduced.addEventListener('change', releaseMotion);
  window.addEventListener('lpm:transmission-pause', releaseMotion);
  // Work pages opt into native image transitions. Never snapshot the curtain
  // as a project image transition when leaving Work for another section.
  window.addEventListener('pageswap', event => {
    if (!navigatingTo || !event.viewTransition) return;
    void event.viewTransition.ready.catch(() => {});
    event.viewTransition.skipTransition();
  });
  window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', event => { if (event.persisted) reset(); });
  if (root.dataset.navArrival === 'pending') {
    cover.hidden = false;
    root.dataset.navArrival = 'covered';
    root.dataset.navigationPhase = 'loading';
    const ready = async () => {
      const visibleImages = [...document.images].filter(img => img.loading !== 'lazy' && img.getBoundingClientRect().top < innerHeight && img.getBoundingClientRect().bottom > 0);
      await Promise.all([document.fonts.ready, ...visibleImages.map(img => img.decode().catch(() => {}))]);
    };
    void Promise.race([ready(), new Promise(resolve => window.setTimeout(resolve, 350))]).then(() => {
      requestAnimationFrame(() => {
        if (root.dataset.navArrival === 'covered') void reveal();
      });
    });
  }

  return async function replay() {
    if (!cover.hidden || !motionAllowed() || !cover.animate) return;
    cover.hidden = false;
    root.dataset.navigationPhase = 'covering';
    await animateCover(true);
    if (!cover.hidden && !navigatingTo) await reveal();
  };
}
