import { useEffect, useRef, useState } from 'react';
import { buildRoute, crossAt, floodPath, layoutBands, positionAt, routePath } from '../lib/system-journey';
import type { SystemStage } from '../lib/system-stages';

type Props = { stages: SystemStage[]; label: string };

const DWELL = 6500;   // The light crosses each open band in this time
const HOLD = 3200;    // The finished system stays lit before starting over
const REST = .93;     // Where the light waits inside a band the visitor picked
const OPENING = 950;
const POP = 900;

// Unlit and lit shades step towards cobalt, so progress also reads as colour.
const UNLIT = ['#080f26', '#09122d', '#0a1534', '#0b183b', '#0c1b43', '#0d1e4b', '#0f2255'];
const LIT = ['#1b2f86', '#1a3098', '#1931aa', '#1832bc', '#1734ce', '#1635e0', '#1536f1'];

const easeOut = (t: number) => 1 - (1 - t) ** 4;
const easeInOut = (t: number) => (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const elastic = (t: number) => (t >= 1 ? 1 : 1 + 2 ** (-9 * t) * Math.sin((t * 8 - .75) * (2 * Math.PI / 3)));

/*
 * A light follows a winding route through the seven stages. It draws a cobalt
 * liquid behind it and opens each band as it enters. Time or a click moves it;
 * scrolling never does.
 */
export default function SystemJourney({ stages, label }: Props) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const choose = useRef<(index: number) => void>(() => {});
  const takeOver = useRef<() => void>(() => {});

  useEffect(() => {
    const frame = root.current!;
    const all = <T extends Element>(selector: string) => [...frame.querySelectorAll<T>(selector)];
    const one = <T extends Element>(selector: string) => frame.querySelector<T>(selector)!;
    const bands = all<HTMLElement>('[data-band]');
    const unlit = all<SVGRectElement>('[data-unlit]');
    const lit = all<SVGRectElement>('[data-lit]');
    const nodes = all<SVGGElement>('[data-node]');
    const flood = one<SVGPathElement>('[data-flood]');
    const routes = all<SVGPathElement>('[data-route]');
    const travelled = one<SVGRectElement>('[data-travelled]');
    const light = one<SVGGElement>('[data-light]');

    const compact = matchMedia('(max-width: 1250px)');
    const still = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    const events = new AbortController();
    const { signal } = events;
    const scene = frame.closest<HTMLElement>('[data-system-orbit]');

    let vertical = compact.matches;
    let total = 1;
    let breadth = 1;
    let openSize = 1;
    let progress = 0;
    let stage = 0;
    let open = stages.map((_, index) => Number(index === 0));
    let openFrom = open;
    let opening = OPENING;
    let trip: { from: number; to: number; elapsed: number; duration: number } | undefined;
    let held = 0;
    let clock = 0;
    let auto = true;
    let visible = false;
    let sitePaused = scene?.dataset.orbitPaused === 'true';
    let request = 0;
    let previous = 0;
    const reached = stages.map(() => false);
    const popped = stages.map(() => POP);

    function draw() {
      const spans = layoutBands(open, total, openSize);
      const phone = breadth < 600;
      const lane: [number, number] = vertical
        ? (phone ? [breadth * .82, breadth * .93] : [breadth * .7, breadth * .92])
        : [breadth * .11, breadth * .27];
      const route = buildRoute(spans, lane);
      const at = positionAt(spans, progress);
      const cross = crossAt(route, at);
      const place = (rect: SVGRectElement, start: number, size: number) => {
        rect.setAttribute(vertical ? 'y' : 'x', start.toFixed(2));
        rect.setAttribute(vertical ? 'height' : 'width', Math.max(0, size).toFixed(2));
        rect.setAttribute(vertical ? 'x' : 'y', '0');
        rect.setAttribute(vertical ? 'width' : 'height', String(breadth));
      };
      spans.forEach((span, index) => {
        bands[index].style.flex = `0 0 ${span.size.toFixed(2)}px`;
        // Half a pixel of overlap hides seams between neighbouring shades.
        place(unlit[index], span.at, span.size + .5);
        place(lit[index], span.at, span.size + .5);
        const node = route[index + 1];
        const passed = at >= node.at - .5;
        if (passed !== reached[index]) {
          reached[index] = passed;
          popped[index] = passed && !still.matches ? 0 : POP;
          nodes[index].toggleAttribute('data-reached', passed);
        }
        const scale = passed ? elastic(popped[index] / POP) : 1;
        const [x, y] = vertical ? [node.cross, node.at] : [node.at, node.cross];
        nodes[index].setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(3)})`);
      });
      const line = routePath(route, vertical);
      routes.forEach(path => path.setAttribute('d', line));
      place(travelled, 0, at);
      // The front breathes while it moves and flattens as it fills the last band.
      const finishing = Math.min(1, Math.max(0, (stages.length - progress) / .14));
      const reach = (vertical ? Math.min(150, breadth * .3) : breadth * .42) * finishing * (1 + .07 * Math.sin(clock / 620));
      flood.setAttribute('d', floodPath(at, cross, breadth, reach, vertical));
      const [x, y] = vertical ? [cross, at] : [at, cross];
      // Once the system is complete the light dissolves into the liquid.
      light.setAttribute('opacity', finishing.toFixed(2));
      light.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    }

    function show(index: number) {
      if (index === stage) return;
      stage = index;
      openFrom = open;
      opening = 0;
      setActive(index);
    }

    /** Everything already where it is heading, for reduced motion and the site pause. */
    function settle() {
      if (trip) progress = trip.to;
      trip = undefined;
      opening = OPENING;
      open = stages.map((_, index) => Number(index === stage));
      popped.fill(POP);
      draw();
    }

    const moving = () => Boolean(trip) || opening < OPENING || popped.some(time => time < POP);
    const allowed = () => visible && !document.hidden && !sitePaused && !still.matches;

    function step(now: number) {
      const delta = Math.min(64, now - (previous || now));
      previous = now;
      clock += delta;
      if (trip) {
        trip.elapsed += delta;
        const t = Math.min(1, trip.elapsed / trip.duration);
        progress = trip.from + (trip.to - trip.from) * easeInOut(t);
        if (t === 1) trip = undefined;
      } else if (auto && progress >= stages.length) {
        held += delta;
        if (held >= HOLD) {
          held = 0;
          trip = { from: progress, to: 0, elapsed: 0, duration: 1900 };
          show(0);
        }
      } else if (auto) {
        progress = Math.min(stages.length, progress + delta / DWELL);
        show(Math.min(stages.length - 1, Math.floor(progress)));
      }
      if (opening < OPENING) {
        opening = Math.min(OPENING, opening + delta);
        const t = easeOut(opening / OPENING);
        open = openFrom.map((from, index) => from + (Number(index === stage) - from) * t);
      }
      popped.forEach((time, index) => { popped[index] = Math.min(POP, time + delta); });
      draw();
      request = 0;
      sync();
    }

    function sync() {
      const running = allowed() && (auto || moving());
      frame.dataset.journey = running ? 'running' : 'resting';
      if (running && !request) request = requestAnimationFrame(step);
      else if (!running) {
        cancelAnimationFrame(request);
        request = 0;
        previous = 0;
      }
    }

    function measure() {
      vertical = compact.matches;
      const box = frame.getBoundingClientRect();
      total = vertical ? box.height : box.width;
      breadth = vertical ? box.width : box.height;
      const row = parseFloat(getComputedStyle(frame).getPropertyValue('--row'));
      openSize = vertical ? total - row * (stages.length - 1) : Math.min(640, Math.max(400, total * .36));
      const closed = (total - openSize) / (stages.length - 1);
      frame.style.setProperty('--open', `${openSize}px`);
      frame.style.setProperty('--title-scale', String(Math.min(.5, Math.max(.38, closed / 330))));
      draw();
    }

    takeOver.current = () => { auto = false; sync(); };
    choose.current = index => {
      auto = false;
      held = 0;
      const to = index === stages.length - 1 ? stages.length : index + REST;
      const distance = Math.abs(to - progress);
      trip = { from: progress, to, elapsed: 0, duration: Math.min(1900, 850 + distance * 190) };
      show(index);
      if (allowed()) sync();
      else settle();
    };

    function motionChanged() {
      if (still.matches) {
        if (!trip) progress = stage + REST;
        settle();
      }
      sync();
    }

    const size = new ResizeObserver(measure);
    size.observe(frame);
    // Runs only while the bands cross the middle half of the screen.
    const view = new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    }, { rootMargin: '-25% 0px' });
    view.observe(frame);
    compact.addEventListener('change', measure, { signal });
    still.addEventListener('change', motionChanged, { signal });
    document.addEventListener('visibilitychange', sync, { signal });
    window.addEventListener('lpm:transmission-pause', event => {
      sitePaused = (event as CustomEvent<boolean>).detail;
      sync();
    }, { signal });
    measure();
    motionChanged();
    frame.dataset.journeyReady = '';

    return () => {
      events.abort();
      size.disconnect();
      view.disconnect();
      cancelAnimationFrame(request);
    };
  }, [stages]);

  return (
    <div className="system-journey" ref={root}>
      <svg className="system-journey__liquid" aria-hidden="true" focusable="false">
        <defs><clipPath id="system-journey-flood"><path data-flood="" /></clipPath></defs>
        <g>{UNLIT.map(fill => <rect key={fill} data-unlit="" fill={fill} />)}</g>
        <g clipPath="url(#system-journey-flood)">{LIT.map(fill => <rect key={fill} data-lit="" fill={fill} />)}</g>
      </svg>
      <ol className="system-journey__bands" aria-label={label}>
        {stages.map(({ title, description, points }, index) => (
          <li key={title} className="system-journey__band" data-band={index} data-active={index === active ? '' : undefined}>
            <span className="system-journey__number" aria-hidden="true">{index + 1}</span>
            <h3>
              <button
                type="button"
                aria-expanded={index === active}
                aria-controls={`system-stage-${index}`}
                onClick={() => choose.current(index)}
                onFocus={event => { if (event.currentTarget.matches(':focus-visible')) takeOver.current(); }}
              ><span>{title}</span></button>
            </h3>
            <div className="system-journey__detail" id={`system-stage-${index}`}>
              <p>{description}</p>
              <ul>{points.map(point => <li key={point}>{point}</li>)}</ul>
            </div>
          </li>
        ))}
      </ol>
      <svg className="system-journey__route" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="system-journey-travelled"><rect data-travelled="" /></clipPath>
          <radialGradient id="system-journey-glow">
            <stop offset="0" stopColor="#eef3ff" stopOpacity=".95" />
            <stop offset=".3" stopColor="#b7d7ee" stopOpacity=".45" />
            <stop offset="1" stopColor="#b7d7ee" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path className="system-journey__line" data-route="" />
        <g clipPath="url(#system-journey-travelled)"><path className="system-journey__line is-travelled" data-route="" /></g>
        {stages.map(({ title }) => <g key={title} className="system-journey__node" data-node=""><circle r="6" /></g>)}
        <g data-light=""><circle r="30" fill="url(#system-journey-glow)" /><circle r="7" fill="#fff" /></g>
      </svg>
    </div>
  );
}
