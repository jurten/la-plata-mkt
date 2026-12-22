import { getTranslator } from '../lib/i18n';
import { sceneHeight } from './scene-height';
import { FILM_END, FILM_EVENT, FILM_START, LOGO_WIDTH, PIECE_OFFSET, PIECE_WIDTH } from '../lib/approach-film';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const t = getTranslator(window.location.pathname);

gsap.registerPlugin(ScrollTrigger);

type AnchorRequest = { target: HTMLElement; top?: number };

function enhanceApproach(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-approach-track]')!;
  const stage = root.querySelector<HTMLElement>('[data-approach-stage]')!;
  const eye = root.querySelector<HTMLElement>('[data-approach-eye]')!;
  const returningEye = root.querySelector<HTMLElement>('[data-approach-return]')!;
  const brand = root.querySelector<HTMLElement>('[data-approach-brand]')!;
  const brandMark = brand.querySelector<HTMLElement>('.approach-brand__logo')!;
  const film = root.querySelector<HTMLElement>('[data-approach-film-stage]')!;
  const panels = [...root.querySelectorAll<HTMLElement>('[data-approach-panel]')];
  const steps = [...root.querySelectorAll<HTMLAnchorElement>('[data-approach-step]')];
  const playback = root.querySelector<HTMLButtonElement>('[data-approach-playback-toggle]')!;
  const countdownLabel = root.querySelector<HTMLElement>('[data-approach-countdown]')!;
  const countdownBar = root.querySelector<HTMLElement>('[data-approach-countdown-bar]')!;
  const media = gsap.matchMedia();
  let paused = false;
  let autoplayPaused = false;

  function configure() {
    media.revert();
    if (paused) return;
    media.add({
      motion: '(prefers-reduced-motion: no-preference) and (forced-colors: none)',
      phone: '(max-width: 700px) and (pointer: coarse)',
      room: '(min-width: 701px) and (min-height: 620px), (max-width: 700px) and (pointer: fine) and (min-height: 740px)',
    }, context => {
      if (!context.conditions?.motion) return;
      if (context.conditions.phone ? sceneHeight() < 740 : !context.conditions.room) return;
      root.dataset.approachEnabled = '';
      const mobile = () => stage.clientWidth <= 700;
      let start = 0;
      let distance = 0;
      let width = 0;
      let eyeWidth = 0;
      let filmWidth = 0;
      let current = -1;
      let filmPosition = -1;
      let frame = 0;
      let arrivalFrame = 0;
      let alive = true;
      let navigation: gsap.core.Tween | undefined;
      let navigationPosition: { top: number } | undefined;
      let countdown: gsap.core.Tween | undefined;
      let targetProgress = 0;
      const stops = [.1, .55, .95];
      const idleSeconds = 6;
      const copy = panels.map(panel => panel.querySelector<HTMLElement>('.approach-copy')!);

      function measure() {
        width = stage.clientWidth;
        const height = stage.clientHeight;
        distance = Math.round(height * 3.5);
        eyeWidth = Math.min(width * .42, height * .72, 660);
        if (mobile()) {
          // Reserve actual reading/control space first. Percentage-based copy
          // centring let long panels collide with the art or the scene index.
          const navTop = steps[0].parentElement!.offsetTop;
          const artTop = playback.offsetTop + playback.offsetHeight + 16;
          const copyHeight = Math.max(...copy.map(element => element.offsetHeight));
          const gap = 28;
          const copyTop = navTop - gap - copyHeight;
          const artHeight = Math.max(0, copyTop - gap - artTop);
          eyeWidth = Math.min(width * .7, artHeight / .75, 340);
          root.style.setProperty('--approach-art-center', `${artTop + artHeight / 2}px`);
          root.style.setProperty('--approach-copy-top', `${copyTop}px`);
        }
        // The film always keeps both pieces inside the stage at its first frame.
        filmWidth = Math.min(eyeWidth / PIECE_WIDTH, width * 1.06);
        root.style.setProperty('--approach-film-width', `${filmWidth}px`);
        root.style.setProperty('--approach-eye-width', `${eyeWidth}px`);
        root.style.setProperty('--approach-eye-start', `${width * (mobile() ? .46 : .265) - eyeWidth / 2}px`);
        root.style.setProperty('--approach-distance', `${distance}px`);
        start = track.getBoundingClientRect().top + scrollY;
        root.dataset.approachStart = String(start);
        root.dataset.approachEnd = String(start + distance);
      }

      // Scroll and idle playback share one reversible composition. A short
      // catch-up tween absorbs wheel steps without changing native scrolling.
      measure();
      const left = () => width * (mobile() ? .46 : .265) - eyeWidth / 2;
      const right = () => width * (mobile() ? .54 : .735) - eyeWidth / 2;
      const center = () => (width - eyeWidth) / 2;
      // Where each piece sits in the first frame of the film.
      const filmOffset = () => filmWidth * PIECE_OFFSET;
      const filmLeft = () => center() - filmOffset();
      const filmRight = () => center() + filmOffset();
      const filmScale = () => filmWidth * PIECE_WIDTH / eyeWidth;
      const logoScale = () => brandMark.offsetWidth / (filmWidth * LOGO_WIDTH);
      const liquidScale = () => mobile() ? 1.5 : 1;
      const liquidDrop = () => mobile() ? stage.clientHeight * .47 - film.offsetTop : 0;
      // The brand sits higher than the pieces, to leave room for the copy.
      const logoRise = () => brand.offsetTop - film.offsetTop;
      const marketing = eye.querySelector<HTMLElement>('.approach-eye__marketing')!;
      const rim = eye.querySelector<HTMLElement>('.approach-eye__rim')!;
      const technology = eye.querySelector<HTMLElement>('.approach-eye__technology')!;
      const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      timeline
        .set(eye, { x: left, y: 0, yPercent: -50, scale: 1, rotationY: 0, transformPerspective: 1400, opacity: 1 })
        .set(marketing, { opacity: 1 })
        .set(technology, { rotationY: 180 })
        .set([technology, rim, panels[1], panels[2], returningEye, brand], { opacity: 0 })
        .set(returningEye, { x: () => left() - width * .06, y: 0, yPercent: -50, scale: .9 })
        .set(film, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 1 })
        .set(panels[0], { opacity: 1, y: 0 })
        .set([panels[1], panels[2]], { y: 18 })
        // Hold marketing, then flip the coin across the whole composition.
        .to(panels[0], { y: -18, opacity: 0, duration: .11, ease: 'power2.inOut' }, .19)
        .to(eye, { x: right, duration: .28, ease: 'power2.inOut' }, .19)
        .to(eye, { rotationY: 180, duration: .24, ease: 'power1.inOut' }, .21)
        .set(marketing, { opacity: 0 }, .33)
        .set(technology, { opacity: 1 }, .33)
        .set(rim, { opacity: 1 }, .312)
        .set(rim, { opacity: 0 }, .348)
        .to(panels[1], { opacity: 1, y: 0, duration: .12, ease: 'power2.out' }, .35)
        // Marketing returns, and both pieces take their marks for the film.
        .to(panels[1], { opacity: 0, y: -18, duration: .055, ease: 'power2.inOut' }, .56)
        .to(returningEye, { opacity: 1, duration: .045, ease: 'sine.out' }, .605)
        .to(returningEye, { x: filmLeft, scale: filmScale, duration: .08, ease: 'power2.inOut' }, .585)
        .to(eye, { x: filmRight, scale: filmScale, duration: .08, ease: 'power2.inOut' }, .585)
        // Without the film (still loading or unavailable) the pieces meet on their own.
        .to([eye, returningEye], { x: center, duration: .12, ease: 'power2.in' }, FILM_START)
        .to([eye, returningEye], { opacity: 0, scale: .3, duration: .05, ease: 'power2.in' }, FILM_START + .12)
        // Phones start small to fit both pieces; the liquid then takes the space the copy left.
        .to(film, { y: liquidDrop, scale: liquidScale, duration: .07, ease: 'power2.inOut' }, .735)
        // LPM breaks out at full size and settles exactly over the still logo.
        .to(film, { y: logoRise, scale: logoScale, duration: .085, ease: 'power2.inOut' }, FILM_END - .085)
        .to(brand, { opacity: 1, duration: .02 }, FILM_END)
        .to(panels[2], { opacity: 1, y: 0, duration: .07, ease: 'power2.out' }, .87)
        .to({}, { duration: .05 }, .95);

      function render(progress: number) {
        timeline.progress(progress);
        root.dataset.approachProgress = progress.toFixed(4);
        const next = progress < .35 ? 0 : progress < .85 ? 1 : 2;
        root.dataset.approachState = ['marketing', 'technology', 'method'][next];
        root.toggleAttribute('data-approach-moving', (progress > .19 && progress < .47) || (progress > .58 && progress < .94));
        // The still logo is fully opaque before the film underneath is released.
        root.toggleAttribute('data-approach-filming', progress >= FILM_START && progress < FILM_END + .03);
        const position = Math.min(1, Math.max(0, (progress - FILM_START) / (FILM_END - FILM_START)));
        if (position !== filmPosition) {
          filmPosition = position;
          root.dataset.approachFilmPosition = position.toFixed(4);
          root.dispatchEvent(new CustomEvent<number>(FILM_EVENT, { detail: position }));
        }
        if (current !== next) {
          current = next;
          panels.forEach((panel, index) => { panel.inert = index !== next; });
          steps.forEach((step, index) => {
            if (index === next) step.setAttribute('aria-current', 'step');
            else step.removeAttribute('aria-current');
          });
        }
      }

      const pose = { progress: 0 };
      const setCountdown = gsap.quickSetter(countdownBar, 'scaleX');
      const smoothProgress = gsap.quickTo(pose, 'progress', {
        duration: .48, ease: 'power3.out', onUpdate: () => render(pose.progress),
      });
      function syncProgress(progress: number, immediate = false) {
        targetProgress = progress;
        if (immediate || progress === 0 || progress === 1) {
          smoothProgress.tween.pause();
          pose.progress = progress;
          render(progress);
        } else smoothProgress(progress);
      }

      function stopCountdown() {
        countdown?.kill();
        countdown = undefined;
        setCountdown(1);
      }
      function canAutoplay() {
        const rect = stage.getBoundingClientRect();
        const focused = document.activeElement;
        return alive && !autoplayPaused && !document.hidden && !navigation &&
          !root.closest('[inert]') && rect.top <= 128 && rect.bottom >= sceneHeight() * .85 &&
          scrollY <= start + distance &&
          !(focused instanceof HTMLElement && focused !== playback && stage.contains(focused) &&
            (focused.closest('[data-approach-panel]') || focused.matches(':focus-visible')));
      }
      function armCountdown() {
        stopCountdown();
        const complete = targetProgress >= .94;
        playback.disabled = complete;
        playback.setAttribute('aria-pressed', String(autoplayPaused));
        playback.setAttribute('aria-label', complete ? t("Recorrido completo") : autoplayPaused ? t('Reanudar avance automático') : t('Pausar avance automático'));
        root.toggleAttribute('data-approach-autoplay-paused', autoplayPaused);
        countdownLabel.textContent = complete ? t("Recorrido completo") : autoplayPaused ? t("Continuar recorrido") : t("Siguiente en 6 s");
        root.dataset.approachPlayback = complete ? 'complete' : autoplayPaused ? 'paused' : 'idle';
        if (complete || !canAutoplay()) return;
        root.dataset.approachPlayback = 'countdown';
        const clock = { remaining: idleSeconds };
        let lastSecond = idleSeconds;
        countdown = gsap.to(clock, {
          remaining: 0, duration: idleSeconds, ease: 'none',
          onUpdate: () => {
            setCountdown(clock.remaining / idleSeconds);
            const second = Math.ceil(clock.remaining);
            if (second !== lastSecond) {
              lastSecond = second;
              countdownLabel.textContent = t("Siguiente en {seconds} s", { seconds: second });
            }
          },
          onComplete: () => {
            countdown = undefined;
            if (canAutoplay()) travelTo(targetProgress < .525 ? stops[1] : stops[2], targetProgress < .525 ? 2.8 : 4.4, true);
            else armCountdown();
          },
        });
      }

      const trigger = ScrollTrigger.create({
        id: 'lpm-approach', trigger: track,
        start: () => start, end: () => start + distance,
        onRefreshInit: () => { measure(); timeline.invalidate(); },
        onRefresh: self => { syncProgress(self.progress, true); armCountdown(); },
        onUpdate: self => syncProgress(self.progress),
      });

      const stopNavigation = () => {
        navigation?.kill();
        navigation = undefined;
        navigationPosition = undefined;
      };
      function travelTo(progress: number, duration: number, automatic = false) {
        stopNavigation();
        stopCountdown();
        root.dataset.approachPlayback = automatic ? 'playing' : 'navigating';
        countdownLabel.textContent = t("Avanzando");
        const position = navigationPosition = { top: scrollY };
        navigation = gsap.to(position, {
          top: start + distance * progress, duration, ease: 'power2.inOut',
          onUpdate: () => {
            window.scrollTo({ top: position.top, behavior: 'instant' });
            ScrollTrigger.update();
          },
          onComplete: () => { stopNavigation(); armCountdown(); },
        });
      }
      const interrupt = () => { stopNavigation(); armCountdown(); };
      const scroll = () => {
        // Scrollbar drags and external scrollTo calls interrupt playback too.
        if (navigationPosition && Math.abs(scrollY - navigationPosition.top) <= 2) return;
        interrupt();
      };
      const keydown = (event: KeyboardEvent) => {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) interrupt();
      };
      const visibility = () => { stopNavigation(); armCountdown(); };
      const togglePlayback = () => { autoplayPaused = !autoplayPaused; interrupt(); };
      const navigate = (event: MouseEvent) => {
        const link = (event.target as Element).closest<HTMLAnchorElement>('[data-approach-step]');
        if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        const index = steps.indexOf(link);
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        // Give the collision time to read when the link crosses it.
        travelTo(stops[index], (index === 2) !== (targetProgress > FILM_END) ? 3 : 1.6);
      };
      stage.addEventListener('click', navigate);
      playback.addEventListener('click', togglePlayback);
      window.addEventListener('wheel', interrupt, { passive: true });
      window.addEventListener('touchstart', interrupt, { passive: true });
      window.addEventListener('pointerdown', interrupt, { passive: true });
      window.addEventListener('scroll', scroll, { passive: true });
      window.addEventListener('keydown', keydown);
      document.addEventListener('visibilitychange', visibility);

      function resolveAnchor(event: Event) {
        const detail = (event as CustomEvent<AnchorRequest>).detail;
        const index = panels.findIndex(panel => panel === detail.target || panel.contains(detail.target));
        if (index >= 0) detail.top = start + distance * stops[index];
        else if (detail.target === root) detail.top = start;
      }
      function arrive() {
        stopNavigation();
        const target = document.getElementById(location.hash.slice(1));
        if (!target || !panels.some(panel => panel === target || panel.contains(target))) return;
        const detail: AnchorRequest = { target };
        resolveAnchor(new CustomEvent('lpm:resolve-anchor', { detail }));
        if (detail.top !== undefined) {
          window.scrollTo({ top: detail.top, behavior: 'instant' });
          ScrollTrigger.update();
          syncProgress(targetProgress, true);
        }
        armCountdown();
      }
      const focus = (event: FocusEvent) => {
        stopNavigation();
        armCountdown();
        const target = event.target as HTMLElement;
        const index = panels.findIndex(panel => panel.contains(target));
        if (index < 0) return;
        window.scrollTo({ top: start + distance * stops[index], behavior: 'instant' });
        ScrollTrigger.update();
      };
      const blur = () => { queueMicrotask(() => { if (alive) armCountdown(); }); };
      const refresh = () => {
        stopNavigation();
        stopCountdown();
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => { if (alive) ScrollTrigger.refresh(); });
      };
      const initialArrival = () => {
        cancelAnimationFrame(arrivalFrame);
        // Wait until native fragment navigation and font layout have finished.
        void document.fonts.ready.then(() => {
          if (alive) arrivalFrame = requestAnimationFrame(() => { ScrollTrigger.refresh(); arrive(); });
        });
      };
      // HeroReveal delegates the three scene destinations to their reading stops.
      window.addEventListener('lpm:resolve-anchor', resolveAnchor);
      window.addEventListener('hashchange', arrive);
      window.addEventListener('popstate', arrive);
      window.addEventListener('pageshow', refresh);
      window.addEventListener('load', initialArrival, { once: true });
      stage.addEventListener('focusin', focus);
      stage.addEventListener('focusout', blur);
      const observer = new ResizeObserver(refresh);
      observer.observe(stage);
      copy.forEach(element => observer.observe(element));
      const menuObserver = new MutationObserver(visibility);
      const main = root.closest('main');
      if (main) menuObserver.observe(main, { attributes: true, attributeFilter: ['inert'] });
      void document.fonts.ready.then(() => { if (alive) refresh(); });
      syncProgress(trigger.progress, true);
      armCountdown();
      // Font/ResizeObserver refreshes must not cancel the initial hash arrival.
      if (document.readyState === 'complete') initialArrival();

      return () => {
        alive = false;
        stopNavigation();
        stopCountdown();
        smoothProgress.tween.kill();
        stage.removeEventListener('click', navigate);
        playback.removeEventListener('click', togglePlayback);
        window.removeEventListener('wheel', interrupt);
        window.removeEventListener('touchstart', interrupt);
        window.removeEventListener('pointerdown', interrupt);
        window.removeEventListener('scroll', scroll);
        window.removeEventListener('keydown', keydown);
        document.removeEventListener('visibilitychange', visibility);
        panels.forEach(panel => { panel.inert = false; });
        trigger.kill();
        timeline.revert();
        cancelAnimationFrame(frame);
        cancelAnimationFrame(arrivalFrame);
        observer.disconnect();
        menuObserver.disconnect();
        window.removeEventListener('lpm:resolve-anchor', resolveAnchor);
        window.removeEventListener('hashchange', arrive);
        window.removeEventListener('popstate', arrive);
        window.removeEventListener('pageshow', refresh);
        window.removeEventListener('load', initialArrival);
        stage.removeEventListener('focusin', focus);
        stage.removeEventListener('focusout', blur);
        steps.forEach(step => step.removeAttribute('aria-current'));
        // GSAP invalidation during resize can retain intermediate inline styles
        // as its revert baseline. These elements belong exclusively to this
        // controller: restore the original readable HTML on every teardown.
        for (const element of [eye, returningEye, marketing, technology, rim, film, brand, brandMark, ...panels, ...copy, countdownBar]) {
          element.removeAttribute('style');
        }
        root.style.removeProperty('--approach-eye-width');
        root.style.removeProperty('--approach-eye-start');
        root.style.removeProperty('--approach-film-width');
        root.style.removeProperty('--approach-art-center');
        root.style.removeProperty('--approach-copy-top');
        root.style.removeProperty('--approach-distance');
        playback.disabled = false;
        for (const key of ['approachEnabled', 'approachProgress', 'approachState', 'approachStart', 'approachEnd', 'approachMoving', 'approachFilming', 'approachFilmPosition', 'approachPlayback', 'approachAutoplayPaused']) delete root.dataset[key];
      };
    });
  }

  window.addEventListener('lpm:transmission-pause', ((event: CustomEvent<boolean>) => {
    paused = event.detail;
    configure();
  }) as EventListener);
  configure();
}

const root = document.querySelector<HTMLElement>('[data-approach]');
if (root) enhanceApproach(root);
