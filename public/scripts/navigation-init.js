// Start with the same centered curtain on initial visits, reloads and page changes.
(() => {
  const root = document.documentElement;
  // Reserve one mobile header row before deferred navigation scripts arrive.
  root.dataset.menuState = 'pending';
  window.setTimeout(() => {
    if (root.dataset.menuState === 'pending') delete root.dataset.menuState;
  }, 4000);
  root.dataset.navVariant = 'curtain';
  try {
    const key = 'lpm-native-navigation';
    const native = JSON.parse(sessionStorage.getItem(key) || 'null');
    sessionStorage.removeItem(key);
    const type = performance.getEntriesByType('navigation')[0]?.type;
    if (type === 'back_forward') return;
    if (type === 'navigate' && native?.href === location.href && Date.now() - native.created < 15000) return;
    if (matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) return;
    root.dataset.navArrival = 'pending';
    // Let the page through even if the enhancement bundle fails to load.
    window.setTimeout(() => {
      if (!root.dataset.navArrival) return;
      delete root.dataset.navArrival;
      delete root.dataset.navigationPhase;
      document.querySelector('[data-page-transition]')?.setAttribute('hidden', '');
    }, 4000);
  } catch { /* Storage-disabled browsers retain ordinary document navigation. */ }
})();
