// Skeleton shimmer for images that opt in with data-skeleton. Load and error
// do not bubble, so one capture listener also covers cloned marquee images.
// Loaded with defer: it runs once the page is parsed and before the modules.
(() => {
  const attr = 'data-skeleton-loading';
  const settle = event => { if (event.target instanceof HTMLImageElement) event.target.removeAttribute(attr); };
  document.addEventListener('load', settle, true);
  document.addEventListener('error', settle, true);
  document.querySelectorAll('img[data-skeleton]').forEach(img => { if (!img.complete) img.setAttribute(attr, ''); });
})();
