import { initValueBlobs } from './about-value-blobs';

function initAboutPage() {
  const root = document.querySelector<HTMLElement>('[data-about-page]');
  if (!root || root.dataset.aboutReady) return;
  root.dataset.aboutReady = 'true';
  const destroyValueBlobs = initValueBlobs(root);
  document.addEventListener('astro:before-swap', () => {
    destroyValueBlobs();
  }, { once: true });
}
initAboutPage();
document.addEventListener('astro:page-load', initAboutPage);
