# Enfoque: marketing → tecnología → LPM

## Liquid chrome in the page, 2026-12-22

The section no longer pins or reacts to scroll. It is one normal block: a piece of chrome beside the text, with three tabs underneath. This supersedes every scroll timeline, reading stop and track height described below.

- **Marketing:** a megaphone. **Technology:** a computer. Same metal, thickness, angle and visual weight, always in the same place.
- **Marketing → technology:** the megaphone melts and becomes the computer.
- **Technology → method:** the megaphone flies in from the edge of the page and crashes into the computer. When the metal clears, LPM is there. The film is wide, so it can reach past the square the forms stand in.
- **Method → marketing:** LPM melts back into the megaphone. Every film also plays backwards, so any tab can follow any other.

**What tells visitors to wait.** Two seconds before each change the metal gets restless: the megaphone and the logo soften, pull themselves together and give way a little more each time; next to the computer, the megaphone looks in from the edge of the page and backs out before it charges. A form that was giving way melts on from where it is. The label “Sigue: …” names what comes next and turns blue. Both use the existing films and stills. Starting to read calms the metal, and it resumes with the timer.

The line above the current tab is the timer (8 seconds). It waits while the section is off screen, the page is hidden, the menu is open, or someone hovers or focuses the text. Choosing a tab stops it; the button resumes it. All texts share one grid cell, so a change never moves the page. Direct links such as `/#enfoque-tecnologia` open their tab.

**Code.** `src/scripts/approach.ts` owns tabs, timer and anchors and emits `lpm:approach-form`. `src/components/LiquidChrome.ts` (React) plays the matching film on a transparent canvas; when it settles, the still image underneath takes over. `src/lib/approach-forms.ts` lists the films. React is mounted from the bundle because the CSP rejects Astro's inline island loader, and the component avoids JSX because the CSP also rejects Vite's inline refresh preamble in development.

**Fallbacks.** Films load near the section, in order; one that is missing becomes a cross-fade. Data saver skips them. Reduced motion, forced colours, the site pause and no JavaScript show three plain articles with the still images.

**Assets.** `public/approach/` holds three stills and one folder of WebP frames per film and size. The logo geometry was extruded from `public/brand/lpm-logo.svg`; materials and films were made in Higgsfield (stills `f1f4dae8-81c8-4267-a492-dd5de640df9e`, `4959c90c-bc11-4856-a1fd-84db30964aae`, `b8c4802d-958f-4e9e-b4d6-06f57ab3113d`; films `7329627a-0e03-43fd-b366-d98746415585`, `2458d420-d2e6-43ac-ad00-c7e403e50113`, `f9218aa4-1f70-4b57-8051-a0e8474a3c04`). Frames were cut with a colour key and registered to the stills, so the swap between film and still does not jump.

## Smooth motion and idle playback, 2026-11-16

The latest refinement keeps the same eye sequence and adds a 480ms eased catch-up to scroll progress. Text leaves and enters with opacity and a short vertical movement instead of rectangular article masks. The eye remains transparent CSS geometry with its contents clipped to its own rounded contour; the final logo is the original SVG. No raster rectangle or blurred image background is introduced. The convergence, compression and logo arrival now have gentler easing and more room to settle. These changes supersede the older masking and transition timing below.

A visible six-second countdown advances from marketing to the technology reading stop, then from technology to the method stop. Each automatic transition takes 2.8 seconds through the same native scroll positions and reversible timeline. It stops at the final composition without looping, changing the URL or scrolling into the following section. Local scene links use a 1.6-second transition.

Wheel, touch, pointer input, scroll keys, scrollbar drags and external scroll changes interrupt playback and restart the idle countdown. The visitor can pause or resume with the countdown control. Reading-link focus, a hidden document, an inert main element/menu, or an offscreen stage suspends automatic playback. Reduced motion, forced colors, shared pause and short screens retain the static articles and hide playback controls. The countdown uses the existing GSAP ticker only while needed. Timers, smoothing, navigation, observers, events and component-owned styles are removed on teardown.

Initial fragment arrival waits for document loading and fonts and has its own animation-frame handle, so a resize or font refresh cannot cancel navigation to a reading stop. Section headings omit final periods.

`tests/e2e/approach-playback.spec.ts` covers the complete finite sequence on desktop/mobile, interruption, countdown reset, pause/resume, focus, menu inert state, offscreen suspension and reduced motion. Updated viewport captures are in the ignored `artifacts/approach-refinement/` directory.

Validation: all 16 approach/controls/playback browser tests and the production build passed. Rendered captures at 1440×1000, 390×844, 320×844, 768×900, 1440×620, 390×740 and 320×780 show no horizontal overflow or overlap between reading content and the bottom index. Dark appearance and the reduced-motion articles were also inspected. The wider legacy hero/layout run has eight pre-existing failures against removed CRT/alien elements, former service disclosures/hero links, and the intentionally screen-reader-only approach heading; those fixtures remain outside this refinement.

## Single-screen refinement

The user's subsequent annotated screenshot removes both introductory slogans and all below-stage content from this section. Each discipline now includes its relevant service summary and contact action inside its scene. Repetitive capability and starting-point disclosures are removed. The scene still follows native scroll, but the three local controls animate the scroll position through the same timeline over 1.2 seconds, intercepting their clicks before the television navigation. Wheel/touch interruption cancels that movement. Only the current panel's links are interactive. Reduced motion and no script preserve the normal-flow articles with their integrated information. This supersedes the earlier notes about separate disclosures below the track.

Implemented on 2026-11-16 from the user's approved plan.

The reference is [Codrops — On-Scroll Shape Morph](https://tympanus.net/Development/OnScrollShapeMorph/) ([upstream source](https://github.com/codrops/OnScrollShapeMorph)). LPM's implementation is authored locally using the existing eye geometry, official logo, GSAP and ScrollTrigger; no source, imagery, font or additional dependency from the demo is imported.

## Sequence

- 0–20%: communication eye on the left, existing marketing copy on the right.
- 20–47%: the eye crosses to the right; masked copy reveals technology on the left. The filled Aa contour becomes an outlined eye with the existing code icon.
- 47–65%: technology remains readable.
- 65–84%: marketing's eye returns, copy clears, both contours move toward the centre.
- 84–91%: compression and contraction reveal the unmodified official LPM logo and the existing connection description under “Nuestro método”.
- 91–100%: hold the final composition, then leave the sticky track normally.

The track adds three viewport heights of scroll to a one-viewport sticky stage. Its three native links land at 10%, 55% and 95%, update history and can be used by keyboard. The same absolute timeline poses run in reverse. Content after the track is always in normal flow: service disclosures, capabilities and solution paths, followed by the existing complete system.

The enhanced CSS itself defines the initial marketing pose, including the eye position, contour, symbols and hidden later panels. GSAP may not render its zero-time sets before the stage starts, or after invalidation at exactly zero: the hero handoff must still expose marketing alone. Browser regressions cover that boundary on desktop and mobile, including reverse scroll and resize.

## Ownership and fallback

- `src/components/ServicesSection.astro`: semantic content, decorative eye layers, official `BrandLogo` and service disclosures.
- `src/styles/approach.css`: composition, both themes, static articles and responsive layouts.
- `src/scripts/approach.ts`: timeline, reading stops, measurement, media preferences and teardown.
- `src/scripts/hero-reveal.ts`: delegates scene reading stops and permits the current optical hero without a portrait.
- `src/scripts/text-reveal.ts`: excludes scene-owned text from its independent line entrance.

Animation requires normal motion, ordinary colours and at least 620px desktop height or 740px mobile height. Other cases use all three articles in normal flow. Mobile places the eye above copy and shortens horizontal travel. Logo size is bounded by viewport height; eye lettering follows the contour size. Pause and dynamic preference changes revert the scene. Teardown clears only component-owned inline styles, including after repeated resizing. No animation frame loop is added.

## Validation

`tests/e2e/approach.spec.ts` covers forward and reverse scroll on desktop and mobile, fast seeks, repeated resizing, static restoration, direct hashes, history, keyboard navigation, service disclosures, hero handoff, pause, reduced motion, forced colours and no JavaScript. Layout regressions check document overflow at 320–1920px. Captures for desktop, mobile, tablet, a short desktop, reduced motion and dark appearance are stored locally in the ignored `artifacts/approach/` directory.

Production build and Astro diagnostics passed. The existing unit suite has a pre-existing favicon assertion failure: `public/favicon.svg` in HEAD is white, while `tests/unit/brand-assets.test.ts` expects cobalt as well. The same expectation occurs in the existing contact/brand browser test. These assets and assertions are outside this change and have not been altered.
