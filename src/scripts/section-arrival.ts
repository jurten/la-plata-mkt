// Opening a link to a section makes the page scroll there by itself, with the header in view.
export function arrivesAtSection() {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type === 'back_forward') return false;
  try { return Boolean(document.getElementById(decodeURIComponent(location.hash.slice(1)))); } catch { return false; }
}
