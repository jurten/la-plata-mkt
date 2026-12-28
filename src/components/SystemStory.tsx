import { useEffect, useRef, useState, type ReactNode } from 'react';
import { beatAt, TIMELINE, type SystemStory as Story } from '../lib/system-story';
import type { SystemStage } from '../lib/system-stages';

type Props = { stages: SystemStage[]; story: Story; title: string; label: string };

const Stroke = ({ d, className }: { d: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={d} /></svg>
);
const CHECK = 'M5 12.5l4.5 4.5L19 7.5';

/** Splits a text into letters so it can appear as if someone were typing it. */
const Typed = ({ text }: { text: string }) => (
  <span className="story-typed">{[...text].map((letter, index) => <i key={index} style={{ transitionDelay: `${index * 26}ms` }}>{letter}</i>)}</span>
);

/*
 * "El sistema completo" told through one client. The device is a single frame that
 * reshapes from her phone into the business's screen, and what she sends (the
 * token) changes shape with it. Time or a click moves the story; scrolling never does.
 */
export default function SystemStory({ stages, story, title, label }: Props) {
  const [stage, setStage] = useState(0);
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const controls = useRef({ go: (_index: number, _hold: boolean) => {}, toggle: () => {} });

  useEffect(() => {
    const frame = root.current!;
    const scene = frame.closest<HTMLElement>('[data-system-orbit]');
    const still = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    const events = new AbortController();
    const { signal } = events;
    let current = 0;
    let shown = 0;
    let elapsed = 0;
    let auto = !still.matches;
    let visible = false;
    let sitePaused = scene?.dataset.orbitPaused === 'true';
    let request = 0;
    let previous = 0;

    function update() {
      const { stay } = TIMELINE[current];
      const next = beatAt(current, elapsed);
      if (next !== shown) setBeat(shown = next);
      frame.style.setProperty('--story-progress', auto ? Math.min(1, elapsed / stay).toFixed(4) : '1');
    }

    function enter(index: number) {
      current = index;
      elapsed = 0;
      setStage(index);
      setBeat(shown = 0);
    }

    function step(now: number) {
      elapsed += Math.min(64, now - (previous || now));
      previous = now;
      if (elapsed >= TIMELINE[current].stay) {
        if (auto) enter((current + 1) % stages.length);
      }
      update();
      request = 0;
      sync();
    }

    function sync() {
      // A stage picked by the visitor still plays its own events once, then rests.
      const pending = elapsed < TIMELINE[current].stay;
      const running = visible && !document.hidden && !sitePaused && !still.matches && (auto || pending);
      frame.dataset.story = running ? 'running' : 'resting';
      if (running && !request) request = requestAnimationFrame(step);
      else if (!running) {
        cancelAnimationFrame(request);
        request = 0;
        previous = 0;
      }
    }

    /** Without motion a stage shows how it ends. */
    function settle() {
      if (!still.matches && !sitePaused) return;
      elapsed = TIMELINE[current].stay;
      update();
    }

    controls.current = {
      go(index, hold) {
        if (hold) { auto = false; setPlaying(false); }
        enter(index);
        settle();
        update();
        sync();
      },
      toggle() {
        auto = !auto;
        setPlaying(auto);
        update();
        sync();
      },
    };

    function motionChanged() {
      if (still.matches) { auto = false; setPlaying(false); }
      settle();
      sync();
    }

    const view = new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    }, { rootMargin: '-25% 0px' });
    view.observe(frame);
    still.addEventListener('change', motionChanged, { signal });
    document.addEventListener('visibilitychange', sync, { signal });
    window.addEventListener('lpm:transmission-pause', event => {
      sitePaused = (event as CustomEvent<boolean>).detail;
      sync();
    }, { signal });
    motionChanged();
    frame.dataset.storyReady = '';
    return () => {
      events.abort();
      view.disconnect();
      cancelAnimationFrame(request);
    };
  }, [stages]);

  const screen = (index: number, children: ReactNode) => (
    <div className={`story-screen story-screen-${index}`} data-on={stage === index ? '' : undefined}>{children}</div>
  );
  const face = (name: string, on: number[], children: ReactNode) => (
    <div className={`story-face story-face-${name}`} data-on={on.includes(stage) ? '' : undefined}>{children}</div>
  );
  const status = (index: number) => <div className="story-status">{story.clocks[index]}</div>;
  const business = (index: number, children: ReactNode) => screen(index, <>
    <div className="story-side">
      <p><b className="story-avatar">CN</b>Casa Norte</p>
      {[story.contacts, story.tracking, story.results].map((name, item) => <span key={name} data-here={item === index - 4 ? '' : undefined}>{name}</span>)}
    </div>
    <div className="story-main"><h4>{[story.contacts, story.tracking, story.results][index - 4]}</h4>{children}</div>
  </>);
  const beats = Object.fromEntries([1, 2, 3, 4, 5].filter(n => n <= beat).map(n => [`data-b${n}`, '']));

  return (
    <div className="story" ref={root} data-stage={stage} data-side={stage < 4 ? 'client' : 'business'} {...beats}>
      <div className="story-guide">
        <h2 id="system-title" className="story-title">{title}</h2>
        <ol className="story-stages" aria-label={label}>
          {stages.map(({ title: name, description, points }, index) => (
            <li key={name} data-active={index === stage ? '' : undefined} data-done={index < stage ? '' : undefined}>
              <h3>
                <button type="button" aria-expanded={index === stage} aria-controls={`system-stage-${index}`} onClick={() => controls.current.go(index, true)}>
                  <span className="story-name">{name}</span>
                </button>
              </h3>
              <div className="story-detail" id={`system-stage-${index}`}>
                <div>
                  <strong className="story-heading" aria-hidden="true">{name}</strong>
                  <p>{description}</p>
                  <ul>{points.map(point => <li key={point}>{point}</li>)}</ul>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* The same information is in the list, so assistive technology skips the illustration. */}
      <div className="story-scene" aria-hidden="true">
        <div className="story-stagebox">
          <div className="story-blob" />
          <div className="story-frame">
            <div className="story-glass">
              {screen(0, <>
                {status(0)}
                <div className="story-account"><b className="story-avatar">CN</b><span><strong>Casa Norte</strong><small>{story.sponsored}</small></span></div>
                <img src="/system/cocina-anuncio.webp" alt="" width="720" height="767" loading="lazy" decoding="async" />
                <div className="story-reactions">
                  <Stroke d="M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5c0 3.5-2 6.5-9 11.5z" />
                  <Stroke d="M20.5 12a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5 4.7 16A8.5 8.5 0 1 1 20.5 12z" />
                  <Stroke d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />
                </div>
                <p className="story-post"><strong>Casa Norte</strong> {story.caption}</p>
                <div className="story-account story-account-next"><b className="story-avatar" /><span><i /><i /></span></div>
              </>)}
              {screen(1, <>
                {status(1)}
                <div className="story-address">casanorte.example</div>
                <div className="story-sitebar"><strong>Casa Norte</strong><Stroke d="M4 8h16M4 16h16" /></div>
                <img src="/system/cocina-web.webp" alt="" width="720" height="518" loading="lazy" decoding="async" />
                <h4>{story.headline}</h4>
                <p className="story-subline">{story.subline}</p>
                <div className="story-services">{story.services.map(name => <span key={name}>{name}</span>)}</div>
              </>)}
              {screen(2, <>
                {status(2)}
                <div className="story-address">casanorte.example</div>
                <h4>{story.formTitle}</h4>
                <div className="story-field story-field-1"><small>{story.nameLabel}</small><Typed text={story.name} /></div>
                <div className="story-field story-field-2"><small>{story.phoneLabel}</small><Typed text={story.phone} /></div>
                <div className="story-send">{story.send}</div>
                <p className="story-formnote">{story.formNote}</p>
              </>)}
              {screen(3, <>
                <div className="story-chathead">{status(3)}<b className="story-avatar">CN</b><span><strong>Casa Norte</strong><small>{story.online}</small></span></div>
                <div className="story-day">{story.today}</div>
                <div className="story-compose">{story.messageLabel}</div>
              </>)}
              {business(4, <>
                <div className="story-search">{story.search}</div>
                <div className="story-people">
                  {story.people.map(([initials, name, detail], index) => (
                    <div key={name} data-new={index === 0 ? '' : undefined}>
                      <b className="story-avatar">{initials}</b><span><strong>{name}</strong><small>{detail}</small></span>{index === 0 && <em>{story.fresh}</em>}
                    </div>
                  ))}
                </div>
              </>)}
              {business(5, (
                <div className="story-lanes">
                  {story.lanes.map((name, index) => (
                    <div key={name}><strong>{name}</strong>{story.deals[index].map(([client, job]) => <p key={client}><b>{client}</b>{job}</p>)}</div>
                  ))}
                </div>
              ))}
              {business(6, (
                <div className="story-route">
                  <div className="story-origin"><img src="/system/cocina-anuncio.webp" alt="" width="720" height="767" loading="lazy" decoding="async" /><span><strong>{story.origin}</strong><small>Meta Ads</small></span></div>
                  <ol>{story.route.map(([day, event]) => <li key={event}><small>{day}</small><span>{event}</span></li>)}</ol>
                </div>
              ))}
            </div>
            <div className="story-island" />
          </div>

          <div className="story-reply story-reply-1">{story.replies[0]}</div>
          <div className="story-reply story-reply-2">{story.replies[1]}</div>
          <div className="story-reply story-reply-3">{story.replies[2]}</div>
          <div className="story-reminder"><Stroke d={CHECK} />{story.reminder}</div>

          {/* Pressing what the client would press moves the story on. */}
          <div className="story-token" onClick={() => controls.current.go((stage + 1) % stages.length, false)}>
            {face('cta', [0, 1], <><span>{story.cta}</span><Stroke d="M9 5l7 7-7 7" /></>)}
            {face('message', [2, 3], <><small>{story.messageLabel}</small><Typed text={story.message} /><time>10:27</time></>)}
            {face('person', [4, 5], <>
              <header><b className="story-avatar">SM</b><span><strong>{story.name}</strong><small>{story.project}</small></span></header>
              <dl>{story.source.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
              <ul>{story.history.map(([time, event]) => <li key={time}><small>{time}</small>{event}</li>)}</ul>
              <blockquote>{story.message}</blockquote>
              <p className="story-task">{story.tasks.map(task => <span key={task}>{task}</span>)}</p>
            </>)}
            {face('sale', [6], <>
              <svg viewBox="0 0 80 80" focusable="false"><circle cx="40" cy="40" r="36" /><path d="M25 41l10.5 10.5L56 30" /></svg>
              <strong>{story.sold}</strong><span>{story.name}</span><span>{story.project}</span>
            </>)}
            <i className="story-tap" />
          </div>
          <p className="story-moment">
            {story.moments.map(([time, event], index) => <span key={event} data-on={stage === index ? '' : undefined}><small>{time}</small>{event}</span>)}
          </p>
        </div>
      </div>
      <div className="story-controls">
        <button type="button" onClick={() => controls.current.toggle()}>{playing ? story.pause : story.play}</button>
        <span>{story.note}</span>
      </div>
    </div>
  );
}
