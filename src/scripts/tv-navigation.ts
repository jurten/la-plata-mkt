import { getTranslator } from '../lib/i18n';
import { enhanceGooeyNavigation } from './gooey-navigation';
import { enhancePageNavigation } from './page-navigation';

const t = getTranslator(window.location.pathname);

const masthead = document.querySelector<HTMLElement>('[data-tv-navigation]');

// Opening a link to a section makes the page scroll there by itself.
function arrivesAtSection() {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type === 'back_forward') return false;
  try { return Boolean(document.getElementById(decodeURIComponent(location.hash.slice(1)))); } catch { return false; }
}

function enhanceNavigation(header: HTMLElement) {
  const isLanding = header.dataset.home === 'true';
  const root = document.documentElement;
  const menu = document.querySelector<HTMLElement>('[data-station-menu]')!;
  const toggle = header.querySelector<HTMLButtonElement>('.menu-toggle')!;
  const replay = menu.querySelector<HTMLButtonElement>('[data-power-replay]')!;
  const links = [...menu.querySelectorAll<HTMLAnchorElement>('[data-station-link]')];
  const channels = links.map(link => ({
    id: link.dataset.channelId ?? link.hash.slice(1),
    number: link.dataset.channelNumber!,
    label: link.dataset.channelLabel!,
    description: link.dataset.channelDescription!,
    section: document.getElementById(link.dataset.channelId ?? link.hash.slice(1)),
  }));
  type Channel = typeof channels[number];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const mobile = matchMedia('(max-width: 1000px)');
  let paused = false;
  let isOpen = false;
  const active = channels.find(channel => channel.id === header.dataset.pageChannel) ?? channels[0];
  let scrollFrame = 0;
  let previousScrollY = Math.max(0, window.scrollY);
  let scrollDelta = 0;
  let arriving = arrivesAtSection();
  let inertElements: { element: HTMLElement; previous: boolean }[] = [];
  const motionAllowed = () => !reduced.matches && !forced.matches && !paused && !document.hidden;

  function preview(channel: Channel) {
    menu.querySelector('[data-preview-channel]')!.textContent = `CH ${channel.number}`;
    menu.querySelector('[data-preview-title]')!.textContent = channel.label;
    menu.querySelector('[data-preview-description]')!.textContent = channel.description;
  }

  function setActive(channel: Channel) {
    header.querySelector('[data-current-channel]')!.textContent = `CH ${channel.number}`;
    document.querySelectorAll<HTMLAnchorElement>('.primary-nav a, [data-station-link]').forEach(link => {
      if (header.dataset.pageChannel && (link.dataset.channelId ?? link.hash.slice(1)) === channel.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function closeMenu(restoreFocus = false) {
    if (!isOpen) return;
    isOpen = false;
    toggle.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
    delete root.dataset.stationOpen;
    inertElements.forEach(({ element, previous }) => { element.inert = previous; });
    inertElements = [];
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }

  function openMenu() {
    if (matchMedia('(min-width: 1001px)').matches) return;
    isOpen = true;
    showHeader();
    preview(active);
    toggle.setAttribute('aria-expanded', 'true');
    menu.hidden = false;
    root.dataset.stationOpen = 'true';
    inertElements = [...document.querySelectorAll<HTMLElement>('body > main, body > footer, body > .floating-whatsapp, body > .model-credit')].map(element => ({ element, previous: element.inert }));
    inertElements.forEach(({ element }) => { element.inert = true; });
    (links.find(link => (link.dataset.channelId ?? link.hash.slice(1)) === active.id) ?? links[0]).focus({ preventScroll: true });
  }

  function showHeader() {
    header.dataset.scrollHidden = 'false';
    scrollDelta = 0;
  }

  function syncScroll() {
    scrollFrame = 0;
    // Clamp elastic overscroll so bouncing at the page edges cannot reverse direction.
    const scrollY = Math.max(0, Math.min(window.scrollY, root.scrollHeight - window.innerHeight));
    const delta = scrollY - previousScrollY;
    previousScrollY = scrollY;
    header.dataset.scrolled = String(!isLanding || scrollY > 0);
    if (scrollY <= header.offsetHeight || arriving || isOpen || header.querySelector(':focus-visible, [aria-expanded="true"]')) {
      showHeader();
      return;
    }
    if (!delta) return;
    scrollDelta = Math.sign(delta) === Math.sign(scrollDelta) ? scrollDelta + delta : delta;
    // A reversing thumb or a settling fling can move several pixels both ways.
    // Reveal promptly on an upward swipe, but require more travel to hide again.
    const threshold = mobile.matches ? (scrollDelta > 0 ? 40 : 20) : 8;
    if (Math.abs(scrollDelta) >= threshold) header.dataset.scrollHidden = String(scrollDelta > 0);
  }

  if (arriving) {
    // The page's own jumps are not the visitor scrolling down: hide only after they act.
    const acted = new AbortController();
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(type, () => { arriving = false; acted.abort(); }, { passive: true, capture: true, signal: acted.signal });
    }
  }

  toggle.hidden = false;
  root.dataset.menuState = 'ready';
  toggle.addEventListener('click', () => isOpen ? closeMenu(true) : openMenu());
  header.addEventListener('focusin', showHeader);
  links.forEach((link, index) => {
    link.addEventListener('pointerenter', () => preview(channels[index]));
    link.addEventListener('focus', () => preview(channels[index]));
  });
  const replayCurtain = enhancePageNavigation(motionAllowed, () => closeMenu());
  replay.addEventListener('click', () => { closeMenu(true); void replayCurtain(); });

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self') || link.hash === '#contenido') return;
    // Enfoque owns its animated stops, including the history entry for each tap.
    if (link.matches('[data-approach-enabled] [data-approach-step]')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
    let id: string;
    try { id = decodeURIComponent(link.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const fromMenu = menu.contains(link);
    const keyboard = event.detail === 0;
    const channel = [...channels].reverse().find(item => item.section?.contains(target)) ?? active;
    closeMenu();
    const tune = () => {
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      const destination: { target: HTMLElement; top?: number } = { target };
      window.dispatchEvent(new CustomEvent('lpm:resolve-anchor', { detail: destination }));
      if (fromMenu || keyboard) {
        const focusTarget = target.querySelector<HTMLElement>('h1, h2, h3') ?? target;
        if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
        focusTarget.focus({ preventScroll: true });
      }
      // Resolve again after focus handlers have settled any pinned scene.
      window.dispatchEvent(new CustomEvent('lpm:resolve-anchor', { detail: destination }));
      const behavior = motionAllowed() ? 'smooth' : 'instant';
      if (destination.top !== undefined) window.scrollTo({ top: destination.top, behavior });
      else target.scrollIntoView({ block: 'start', behavior });
      document.querySelector('[data-channel-announcement]')!.textContent = t("Canal {number}: {label}.", { number: channel.number, label: channel.label });
    };
    tune();
  }, { capture: true });

  document.addEventListener('keydown', event => {
    if (!isOpen) return;
    if (event.key === 'Escape') { event.preventDefault(); closeMenu(true); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...header.querySelectorAll<HTMLElement>('a, button:not([disabled])'), ...menu.querySelectorAll<HTMLElement>('a, button:not([disabled])')].filter(element => element.getClientRects().length > 0);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  });

  function updateMotion() {
    root.dataset.tvMotion = motionAllowed() ? 'animated' : 'static';
    replay.disabled = !motionAllowed();
  }
  reduced.addEventListener('change', updateMotion);
  forced.addEventListener('change', updateMotion);
  window.addEventListener('lpm:transmission-pause', ((event: CustomEvent<boolean>) => { paused = event.detail; updateMotion(); }) as EventListener);
  document.addEventListener('visibilitychange', updateMotion);
  window.addEventListener('pagehide', () => closeMenu());
  window.addEventListener('popstate', () => { closeMenu(); requestAnimationFrame(syncScroll); });
  window.addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(syncScroll); }, { passive: true });
  window.addEventListener('resize', syncScroll, { passive: true });
  matchMedia('(min-width: 1001px)').addEventListener('change', (event) => {
    if (event.matches) {
      const focusWasInMenu = menu.contains(document.activeElement) || document.activeElement === toggle;
      closeMenu();
      if (focusWasInMenu) header.querySelector<HTMLAnchorElement>('.primary-nav a')?.focus({ preventScroll: true });
    }
  });
  window.addEventListener('pageshow', syncScroll);
  setActive(active);
  syncScroll();
  updateMotion();
  const primaryNav = header.querySelector<HTMLElement>('.primary-nav');
  if (primaryNav) enhanceGooeyNavigation(primaryNav, motionAllowed);
}

if (masthead) enhanceNavigation(masthead);
