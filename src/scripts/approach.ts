import type { Root } from 'react-dom/client';
import { FORM_EVENT, FORMS, HINT_EVENT, HINT_MS, type Form } from '../lib/approach-forms';
import { getTranslator } from '../lib/i18n';

const t = getTranslator(window.location.pathname);

type AnchorRequest = { target: HTMLElement; top?: number };

/*
 * Enfoque sits in the normal page flow: nothing is pinned and scrolling never
 * drives it. Three tabs share one piece of chrome, which changes form when the
 * visitor picks a tab or when the current tab's timer line completes.
 */
function enhanceApproach(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('[data-approach-stage]')!;
  const metal = root.querySelector<HTMLElement>('[data-approach-metal]')!;
  const surface = root.querySelector<HTMLElement>('[data-approach-canvas]')!;
  const panels = [...root.querySelectorAll<HTMLElement>('[data-approach-panel]')];
  const steps = [...root.querySelectorAll<HTMLAnchorElement>('[data-approach-step]')];
  const next = root.querySelector<HTMLElement>('[data-approach-next]')!;
  const playback = root.querySelector<HTMLButtonElement>('[data-approach-playback-toggle]')!;
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  let current = 0;
  let sitePaused = false;
  let autoplay = true;
  let visible = false;
  let disable: (() => void) | undefined;
  let chrome: Root | undefined;

  const following = () => (current + 1) % FORMS.length;

  // Shortly before a change the metal gets restless and the next name lights up.
  function hint(active: boolean) {
    if (active === ('approachHint' in root.dataset)) return;
    root.toggleAttribute('data-approach-hint', active);
    root.dispatchEvent(new CustomEvent<Form | null>(HINT_EVENT, { detail: active ? FORMS[following()] : null }));
  }

  function select(index: number) {
    current = index;
    root.removeAttribute('data-approach-hint');
    next.textContent = t('Sigue: {label}', { label: steps[following()].textContent!.trim() });
    root.dataset.approachState = FORMS[index];
    panels.forEach((panel, i) => { panel.inert = i !== index; });
    steps.forEach((step, i) => {
      if (i === index) step.setAttribute('aria-current', 'true');
      else step.removeAttribute('aria-current');
    });
    root.dispatchEvent(new CustomEvent<Form>(FORM_EVENT, { detail: FORMS[index] }));
  }

  function syncAutoplay() {
    const focused = document.activeElement;
    const reading = panels.some(panel => panel.contains(focused) || panel.matches(':hover'));
    const running = autoplay && visible && !document.hidden && !reading && !root.closest('[inert]');
    root.dataset.approachPlayback = !autoplay ? 'paused' : running ? 'running' : 'waiting';
    // Someone who starts reading during the hint calms the metal; it resumes with the timer.
    const clock = steps[current].querySelector('[data-approach-clock]')!.getAnimations()
      .find(animation => (animation as CSSAnimation).animationName === 'approach-clock');
    const { duration } = clock?.effect?.getComputedTiming() ?? {};
    hint(running && typeof duration === 'number' && Number(clock!.currentTime ?? 0) >= duration - HINT_MS);
    playback.setAttribute('aria-label', autoplay ? t('Pausar avance automático') : t('Reanudar avance automático'));
  }

  async function mountChrome() {
    if (chrome || saveData) return;
    // The CSP rejects Astro's inline island loader, so React mounts from the bundle.
    const [{ createElement }, { createRoot }, { default: LiquidChrome }] = await Promise.all([
      import('react'), import('react-dom/client'), import('../components/LiquidChrome'),
    ]);
    if (chrome || !disable) return;
    chrome = createRoot(surface);
    chrome.render(createElement(LiquidChrome));
  }

  function enable() {
    const events = new AbortController();
    const { signal } = events;
    root.dataset.approachEnabled = '';
    select(current);

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAutoplay();
    }, { threshold: .5 });
    observer.observe(metal);

    // Fetch the films shortly before they are needed, never against the hero.
    const nearby = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      nearby.disconnect();
      if (document.readyState === 'complete') void mountChrome();
      else window.addEventListener('load', () => void mountChrome(), { once: true, signal });
    }, { rootMargin: '150% 0px' });
    nearby.observe(stage);

    // The line under the current tab is the clock, so what is seen is what runs.
    stage.addEventListener('animationend', event => {
      if (!(event.target as Element).matches('[data-approach-clock]')) return;
      if (event.animationName === 'approach-hint') hint(root.dataset.approachPlayback === 'running');
      else select(following());
    }, { signal });
    stage.addEventListener('click', event => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('[data-approach-step]');
      if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      // Choosing a tab hands control to the visitor.
      autoplay = false;
      select(steps.indexOf(link));
      history.replaceState(history.state, '', link.hash);
      syncAutoplay();
    }, { signal });
    playback.addEventListener('click', () => { autoplay = !autoplay; syncAutoplay(); }, { signal });
    for (const type of ['focusin', 'pointerover', 'pointerout'] as const) stage.addEventListener(type, syncAutoplay, { signal });
    stage.addEventListener('focusout', () => queueMicrotask(syncAutoplay), { signal });
    document.addEventListener('visibilitychange', syncAutoplay, { signal });

    // The metal leans gently towards the pointer.
    stage.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !finePointer.matches) return;
      const box = metal.getBoundingClientRect();
      const lean = (value: number) => Math.max(-1, Math.min(1, value));
      metal.style.setProperty('--lean-y', `${lean((event.clientX - box.left - box.width / 2) / box.width) * 9}deg`);
      metal.style.setProperty('--lean-x', `${lean((event.clientY - box.top - box.height / 2) / box.height) * -9}deg`);
    }, { passive: true, signal });
    stage.addEventListener('pointerleave', () => metal.removeAttribute('style'), { signal });

    const panelOf = (target: Element | null) => panels.findIndex(panel => panel === target || (target !== null && panel.contains(target)));
    window.addEventListener('lpm:resolve-anchor', event => {
      const detail = (event as CustomEvent<AnchorRequest>).detail;
      const index = panelOf(detail.target);
      if (index < 0) return;
      autoplay = false;
      select(index);
      syncAutoplay();
      detail.top = root.getBoundingClientRect().top + scrollY;
    }, { signal });
    const arrive = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (panelOf(target) < 0) return;
      const detail: AnchorRequest = { target: target! };
      window.dispatchEvent(new CustomEvent('lpm:resolve-anchor', { detail }));
      window.scrollTo({ top: detail.top, behavior: 'instant' });
    };
    window.addEventListener('hashchange', arrive, { signal });
    // The hero reserves its own scroll distance once fonts and layout settle.
    const settle = () => void document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (!signal.aborted) arrive(); })));
    if (document.readyState === 'complete') settle();
    else window.addEventListener('load', settle, { once: true, signal });

    const menuObserver = new MutationObserver(syncAutoplay);
    const main = root.closest('main');
    if (main) menuObserver.observe(main, { attributes: true, attributeFilter: ['inert'] });
    syncAutoplay();

    return () => {
      events.abort();
      observer.disconnect();
      nearby.disconnect();
      menuObserver.disconnect();
      chrome?.unmount();
      chrome = undefined;
      visible = false;
      metal.removeAttribute('style');
      panels.forEach(panel => { panel.inert = false; });
      steps.forEach(step => step.removeAttribute('aria-current'));
      for (const key of ['approachEnabled', 'approachState', 'approachPlayback', 'approachHint']) delete root.dataset[key];
    };
  }

  function configure() {
    const wanted = motion.matches && !sitePaused;
    if (wanted && !disable) disable = enable();
    else if (!wanted && disable) { disable(); disable = undefined; }
  }

  motion.addEventListener('change', configure);
  window.addEventListener('lpm:transmission-pause', ((event: CustomEvent<boolean>) => {
    sitePaused = event.detail;
    configure();
  }) as EventListener);
  configure();
}

const root = document.querySelector<HTMLElement>('[data-approach]');
if (root) enhanceApproach(root);
