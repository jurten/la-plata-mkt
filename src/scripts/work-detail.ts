const backLinks = document.querySelectorAll<HTMLAnchorElement>('[data-work-back]');
try {
  const saved = JSON.parse(sessionStorage.getItem('lpm-work-return') ?? 'null');
  if (saved && saved.destination === location.pathname && Date.now() - saved.created < 3600000) {
    const url = new URL(saved.href, location.origin);
    if (url.origin === location.origin && ['/', '/en/', '/trabajos/', '/en/work/'].includes(url.pathname)) {
      backLinks.forEach(link => { link.href = url.href; });
    }
  }
} catch { /* The server-rendered index link is the fallback. */ }

// Site captures in motion play only while on screen, and never with reduced motion (the poster stays).
const motions = [...document.querySelectorAll<HTMLVideoElement>('video[data-work-motion]')];
const motionObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const video = entry.target as HTMLVideoElement;
    if (entry.isIntersecting && !matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(() => {});
    else video.pause();
  }
}, { threshold: 0.25 });
motions.forEach(video => motionObserver.observe(video));
document.addEventListener('astro:before-swap', () => { motionObserver.disconnect(); }, { once: true });
