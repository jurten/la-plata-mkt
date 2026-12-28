---
name: La Plata Marketing
description: An extraterrestrial perspective, cobalt presence, and a clear view of the complete client system.
colors:
  bg: '#eef2ff'
  surface: '#f8faff'
  ink: '#0b1430'
  muted: '#4f5e7d'
  blue: '#1536f1'
  blue-text: '#1536f1'
  blue-strong: '#0d2ccf'
  brand-cobalt: '#1536f1'
  brand-cobalt-hover: '#284bff'
  sky: '#b7d7ee'
  night: '#020307'
  on-night: '#eef2ff'
  fixed-ink: '#eef3ff'
  fixed-muted: '#b5c3df'
  nav-surface: '#0b1123'
  system-node: '#0c142b'
  aperture: '#102355'
  error: '#a62828'
  dark-bg: '#11151c'
  dark-surface: '#1b2330'
  dark-ink: '#edf2f7'
  dark-muted: '#acb8ca'
  dark-blue: '#254bff'
  dark-blue-text: '#afc7ff'
  dark-blue-strong: '#4563ed'
  dark-on-night: '#edf2ff'
  dark-error: '#ff8a82'
typography:
  display:
    fontFamily: Radio Canada Big, Arial, sans-serif
    fontSize: clamp(68px, 7.2vw, 96px)
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: -0.035em
  headline:
    fontFamily: Radio Canada Big, Arial, sans-serif
    fontSize: clamp(40px, 4.6vw, 64px)
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: -0.035em
  title:
    fontFamily: Radio Canada Big, Arial, sans-serif
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.03em
  pillar-title:
    fontFamily: Radio Canada Big, Arial, sans-serif
    fontSize: clamp(30px, 3vw, 44px)
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.03em
  title-small:
    fontFamily: Radio Canada Big, Arial, sans-serif
    fontSize: 23px
    fontWeight: 700
    lineHeight: 1.55
    letterSpacing: -0.02em
  body:
    fontFamily: IBM Plex Sans, Arial, sans-serif
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.55
  body-support:
    fontFamily: IBM Plex Sans, Arial, sans-serif
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  body-compact:
    fontFamily: IBM Plex Sans, Arial, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  input:
    fontFamily: IBM Plex Sans, Arial, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  navigation:
    fontFamily: IBM Plex Sans, Arial, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  navigation-action:
    fontFamily: IBM Plex Sans, Arial, sans-serif
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.55
  button:
    fontFamily: IBM Plex Sans, Arial, sans-serif
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.35
  label:
    fontFamily: IBM Plex Mono, monospace
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.55
  metadata:
    fontFamily: IBM Plex Sans, Arial, sans-serif
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.55
  data:
    fontFamily: IBM Plex Mono, monospace
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.55
  brand-descriptor:
    fontFamily: IBM Plex Mono, monospace
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0
  editorial-emphasis:
    fontFamily: Newsreader Variable, Georgia, serif
    fontSize: clamp(24px, 2.3vw, 32px)
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: -0.025em
rounded:
  canvas: 4px
  field: 4px
  control: 8px
  small: 8px
  surface: 8px
  circle: 50%
spacing:
  xs: 8px
  sm: 12px
  md: 16px
  control: 20px
  lg: 24px
  copy: 28px
  xl: 32px
  surface: 36px
  wide: 40px
  group: 48px
  chapter-head: 56px
  major: 64px
  chapter: 80px
  dark-chapter: 88px
  section: clamp(88px, 9vw, 144px)
components:
  button-primary:
    backgroundColor: '{colors.blue}'
    textColor: '#fff'
    typography: '{typography.button}'
    rounded: '{rounded.small}'
    padding: 14px 22px
  button-primary-hover:
    backgroundColor: '{colors.blue-strong}'
  button-outline:
    backgroundColor: transparent
    textColor: '{colors.ink}'
    typography: '{typography.button}'
    rounded: '{rounded.small}'
    padding: 14px 22px
  button-outline-hover:
    backgroundColor: '{colors.surface}'
  button-text:
    backgroundColor: transparent
    textColor: '{colors.ink}'
    typography: '{typography.button}'
    padding: 14px 0
  button-text-hover:
    textColor: '{colors.blue-text}'
  nav-cta:
    backgroundColor: '{colors.blue}'
    textColor: '#fff'
    typography: '{typography.navigation-action}'
    rounded: '{rounded.small}'
    padding: 10px 16px
  input:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    typography: '{typography.input}'
    rounded: '{rounded.field}'
    padding: 12px 14px
  concept-label:
    backgroundColor: transparent
    textColor: '{colors.blue-text}'
    typography: '{typography.data}'
    padding: 0
  form-surface:
    backgroundColor: transparent
    textColor: '{colors.ink}'
    padding: 32px 0 0
  perspective-choice:
    backgroundColor: transparent
    textColor: '#c2ceea'
    typography: '{typography.navigation}'
    rounded: '{rounded.field}'
    padding: 10px 18px
  perspective-choice-selected:
    backgroundColor: '{colors.brand-cobalt}'
    textColor: '#fff'
---

# Design System: La Plata Marketing

## Inner pages: one role, one look, 2026-12-28

The user asked for coherence across pages, in layout, styles and effects. These rules cover every page built on `SiteLayout.astro` (Trabajos, cases, Nosotros, Contacto, Privacidad, 404). The landing keeps its own rules. Where an older section disagrees about these pages, this one wins. `src/styles/page-roles.css` defines the roles; a page picks a role and does not set its own values.

**Styles**

- **Page title** (`.page-title`): one size everywhere, 5.6% of the window's width, limited by its height so the content below shows. Always on the shared left margin.
- **Block title** (`.block-title`): sections, projects, people and values. Only “Conocé al equipo” is larger.
- **Lead** (`.page-lead`): the grey introduction under a title. Grey explains, dark states.
- **Actions:** everything that does something is a `.button`: solid (`.button-primary`) for the main step, outlined (`.button-outline`) for the rest, same shape and type. Plain text never sits in ruled rows beside an action. `.text-link` is only for an address to read or copy. Enfoque on the landing follows this rule too.
- **Arrows:** → another page here, ← back, ↗ leaves the site, ↓ further down.
- **Images:** 4px corners, on the page margins.
- **Focus:** one 2px outline, 4px away.
- **Cases** open with the client's name, the same words as the card in Trabajos, and the site directly under it.

**Effects: one trigger, one response**

| Trigger | Response |
| --- | --- |
| Changing page | The curtain. The image zoom is only for a project whose image carries over (Trabajos ↔ its case) |
| Scrolling | Still images bend through one lens while the page moves and settle flat (`image-lens.ts`) |
| A scene arriving | It plays once on its own clock: the Nosotros lights, the Brios pieces, the footer. Scrolling starts a scene, never drives it. Only a site capture on video loops |
| Pointing | Only things that can be clicked react |
| First scroll | The floating WhatsApp button appears. It is absent where the page already ends in a contact action (Contacto, Privacidad, 404) |

Reduced motion and forced colours show every scene finished and every image flat. `tests/e2e/page-consistency.spec.ts` checks these rules.

## Full spaces, 2026-12-28

The user pointed out that too much empty space recurs across the site and authorized fixing six places, including landing sections and the shared footer. The rule for them: each one fits in the window of a common monitor (1366×650, 1920×757 and 1920×950 are the reference windows), and inside it type is large and visuals fill their column.

- **Projects on the landing:** on the desktop rail every panel uses the height between the menu and the progress line. The mock pages are drawn in container units, so they grow with the panel, and each card settles before it rests. The closing sentence is a cobalt panel in display type.
- **Cómo trabajamos:** the user said the two loose columns felt random, because the title promised a method and the text began with the audience. It is now an ordered list of four steps named with verbs (Conversamos, Diagnosticamos, Definimos, Trabajamos) on one continuous line, horizontal on desktop and vertical below 1000px. The audience is a short note beside the title.
- **Trabajos:** two large projects per row, or three when a filter leaves three, so no project sits alone. `work-showcase.ts` writes the count to `data-visible`.
- **Nosotros:** a one-line title over the three portraits in one row.
- **Footer:** a landscape that fills the window; see “La Plata footer” below.

`tests/e2e/full-spaces.spec.ts` measures all of this. Touch, reduced-motion and dark presentations keep their structure.

## The complete system as one client's story, 2026-12-27

After trying six directions, the user chose the client story for "El sistema completo". `SystemStory.tsx` follows Sofía, an invented client of an invented business, Casa Norte, from the ad to the sale. The scene has one device and one message. The device is a phone for the first four stages and reshapes into the business's screen for the last three. The message changes shape with it: ad button, form field, chat bubble, contact card, card on a board and confirmed sale. The message, the replies and the cards always stay inside the device's screen, at the user's request.

After the first review the user asked for larger stage names, a title in one line, no Pausar button and less empty space, and noted that empty space recurs across the site. They then asked for it to fit on a standard monitor. From 900px one unit, `--u`, comes from the window's height and width and sizes the title, the list and the scene, so the whole story is visible at once and links to `#sistema` arrive with everything in the window. The title holds one line; from 1200px the phone rises beside it. The stage names are display type (about 45px in a 1920×757 window) in a list as tall as the scene, and the open stage's line shows the time left. During the phone stages the caption stands in large type beside the phone, over the city (see “The complete system over La Plata”), and from 1200px the business's screen takes the scene with the caption above it, in the title's row. Below 900px the list becomes seven progress marks above the text. Below 1200px the business's screen is a tall one. Every measure inside the scene is in em, so it scales as one drawing, and the section keeps a constant height.

Time or a click moves the story; scrolling never does. Choosing a stage holds it, which is also how a visitor stops the automatic advance, and pressing the message moves to the next stage. There is no separate pause control, at the user's request. Timings live in `src/lib/system-story.ts`. Changes of shape are CSS transitions keyed to `data-stage` and `data-b1` to `data-b5`.

The server renders every stage. React hydrates from the bundle one screen before the section, because the CSP rejects Astro's inline island loader. Reduced motion and the global pause show how each stage ends; forced colours keep the list without the scene; no JavaScript shows all seven texts. The scene is hidden from assistive technology because the list carries the same information. "Historia de ejemplo" stays visible: nothing in the story is a client or a result. The kitchen photograph is licensed in `public/licenses/pexels-cocina.txt`. No dependency is added. This supersedes the light-led bands of 2026-12-23.

## Touch portfolio Coverflow, 2026-11-20

The user selected Swiper Coverflow as the only mobile/tablet treatment and removed the comparison selector, navigation arrows, visible counter, swipe hint and team link beneath the gallery. At widths up to 1250px or with coarse/non-hover input, horizontal swipes explore the three existing conceptual projects while vertical panning stays native. The closing desktop panel is hidden in this touch presentation. Keep only the gallery and existing project information/actions, with a modest gap before Nosotros; desktop retains its Trionn sequence.

Keyboard arrow navigation, project fragments, inactive-slide inert state, reduced-motion instant sliding and forced-colors/no-JavaScript normal-flow fallbacks remain. Tablet side previews stay inside their visual lane. Swiper is bundled locally and cleaned up on responsive changes and Astro navigation. Preserve the independent existing team hold and resolve team anchors against its normal-flow wrapper.

Validation: `docs/portfolio-touch.md` and `tests/e2e/portfolio-reveal.spec.ts`. Touch evidence comes from synthesized Chromium input rather than physical devices.

## Spanish and English navigation, 2026-11-19

The user replaced the public light/dark control with an ESP / ENG selector. `LanguageSwitcher.astro` uses native links, local SVG flags for Argentina and the United Kingdom, explicit language names for assistive technology, a visible active state and 44px minimum touch targets. The existing saved/system appearance still resolves automatically. Shared home and privacy components render complete Spanish and English documents at `/`, `/en/`, `/privacidad/` and `/en/privacy/`, including animation controls, conceptual artwork copy, team roles, contact, metadata and language alternates. Language changes retain the current section fragment. Preserve the existing brand and all scene behavior; headings and subheadings have no final periods.

## Approved charcoal dark palette, 2026-11-19

The user selected “Carbón” after comparing both proposed dark palettes side by side. The exact selected reading roles are background `#11151C`, surface `#1B2330`, primary ink `#EDF2F7`, muted ink `#ACB8CA`, and blue text `#AFC7FF`. Apply them to explicit dark mode and automatic mode with a dark system preference, including the privacy route and browser theme color. Preserve the light palette, fixed hero/system fields, cobalt artwork and existing interactions. This supersedes the previous midnight reading roles; the comparison in `artifacts/palette-comparison/` remains a historical selection artifact.

## Circular Gallery on phones and tablets, 2026-11-19

The user supplied React Bits CircularGallery and approved its integration for the complete system at widths up to 1250px. Preserve its shaders, curved open arc, right-to-left travel, drag inertia and snapping; use local textures containing all seven existing text cards in the brand fonts, with the original HTML retained for assistive technology. The user's final correction removes all visible controls, counter and hint. Retain drag and keyboard navigation, native vertical page scrolling, and hidden/offscreen suspension. Fit the full rotated cards at the bottom of the arc, reserve vertical clearance and cap card height at 460px. Reduced motion, forced colours, missing WebGL2 and no JavaScript retain the complete normal-flow cards. Desktop uses the 3D cylinder described below. This supersedes the tablet ellipse experiment. See `docs/system-circular-gallery.md`.

## Nosotros scroll feedback, 2026-11-19

The user's final clarification requires fixed capsule portraits (999px radius) without blob deformation, and rejects the zoom out. The complete team composition keeps its original size and position. The chosen https://monopo.london/ reference informs a vertical scroll ruler at the left of the team rows: 31 fine ticks, four longer major marks, and a small theme-aware cobalt triangle moving down the scale throughout the existing 250svh native-scroll hold. This replaces the horizontal bar, growing frame and background tint. The ruler starts after Trabajos has fully exited; absolute ScrollTrigger progress restores its position on reversal and resize, without input interception or an extra animation loop. Mobile, short viewports, reduced motion, forced colors and no JavaScript keep ordinary flow without the ruler. Preserve names, roles, FlowingMenu selection and complete resets when leaving the scene. See `docs/team-flowing.md`.

## La Plata footer, 2026-12-28

Chosen by the user after comparing 20 background mockups and nine reference footers: combine [Cofounder](https://cofounder.co/) (the page dissolves into the scene), [Savvia](https://savvia.studio/en/) (a giant title half hidden by grass) and Longgrass (pale engraving on cobalt), in grain, about La Plata. It closes every page, including the landing, and this approval covers only the footer.

- **Structure:** `ClosingFooter.astro` holds the shared markup; `ContactFooter.astro` (landing) and `PageFooter.astro` (other pages) only choose links. The title is real text that fills the line. The canvas sits above the title and below the links, ignores the pointer and is hidden from assistive technology.
- **Drawing:** `src/assets/footer/*.svg` are tone maps, not visible art: red is light and blue is the share of sky-blue grain. `src/lib/footer/grain.ts` turns them into dots for the measured layout and keeps the grain clear of text; `renderer.ts` moves it with WebGL. The cathedral stands above the low letters of the title (`data-cathedral`, in ems), so changing the word means choosing that position again.
- **Movement:** dust rises as the edge arrives, the city gathers once it can be seen, clouds drift, grass sways and parts around the pointer. It plays on arrival, never tied to scroll position, and stops off screen. Reduced motion and the global pause show the finished scene, still.
- **Fallbacks:** without WebGL or JavaScript the solid sky, title and links remain; forced colours use system colours only.
- **Fit:** the scene below the dissolving edge fits the reference windows. Below 1000px the contact details come first and the city follows. Dark mode uses a deeper cobalt.

`tests/e2e/footer-scene.spec.ts` covers this. It replaces the look, not the content decisions, of the simple contact footer.

## The complete system over La Plata, 2026-12-28

The user asked to replace the black contour and stars of "El sistema completo" with the footer's grain and to rethink the section. The story, its texts and its timings stay as they are; the ground beneath them is now La Plata from the air, in the same cobalt and dust as the footer. It is an evocation of the plan (streets, an avenue every six blocks, diagonals and plazas), not a street map.

- **Meaning:** the city is the system. Each stage sends a wave out from the device and lights more of the plan; the sale lights all of it. Small lights travel the lit avenues.
- **Structure:** one canvas in `PerspectiveStudy.astro`, behind the story, hidden from assistive technology and without pointer events. `src/scripts/system-city.ts` reads the story's `data-stage` and never changes it. `src/lib/system-city/grain.ts` places the dots and `renderer.ts` moves them. `src/lib/grain/` holds what this scene and the footer share.
- **Edges:** the page wears away into the sky and comes back out of it. The dust uses only the empty margins of the neighbouring sections and must not reach their texts or images.
- **Reading:** grain thins out dot by dot around the title, the list and the caption, following the words and not their boxes.
- **Movement:** it plays on its own clock, never tied to scroll position, and stops off screen. Grain parts around the pointer. Reduced motion and the global pause show the current stage's light, still.
- **Fallbacks:** without WebGL or JavaScript the solid sky and the story remain; forced colours hide the canvas.

`tests/e2e/system-city.spec.ts` covers this. It replaces the irregular contour, the stars and the pool of brand sky behind the scene.

## Simple contact footer, 2026-11-18

The user's final direction removes the FAQ and public form. `ContactFooter.astro` is a compact three-column directory: site navigation, location/remote collaboration and direct WhatsApp/email. Contact navigation in the footer opens email; the address remains visible and selectable. WhatsApp remains the main conversation channel. Preserve the official logo, type, theme roles, native keyboard links and no-JavaScript behavior. No new social profiles or external destinations are invented.

Key former answers now appear in `#como-trabajamos`, a concise normal-flow block within the approach: audience, standalone services, ongoing work, initial diagnosis, and agreed scope/timing/budget. The footer retains the free initial meeting and local/remote availability. Footer navigation links to this information; it is not another FAQ. A future `/contact/` with a form is undecided and is not implemented.

Remove the homepage Turnstile script and unused browser form handler. The unmodified server contact API and its validation remain available for future work. The privacy page describes the current direct channels and links back to contact. `footer-arrival.ts` resolves initial contact/working-method fragments after upstream scene layout, cancelling on visitor input. Old `#faq` arrivals lead to the working-method information.

Styles: `contact-footer.css` and the compact `.approach-context` rules in `approach.css`. Audit: `scripts/contact-footer-audit.mjs`, captures and measurements in `artifacts/contact-footer/`. Headings have no final periods.

## System scene and desktop cylinder, 2026-11-16 (cylinder 2026-12-20)

Full-width refinement: the system scene now spans the viewport with no outer reading-field gutters, rounded container or divider line. An original irregular SVG boundary, informed by the supplied A24 Backrooms reference, connects the reading field to the fixed dark sky. Its six-second GSAP morph suspends offscreen, on hidden documents, with the orbit's pause state, reduced motion and forced colours. A deterministic static field of 170 blue-white stars (85 on mobile) needs no canvas or continuous rendering. Inner page gutters protect the orbit's cards. The desktop cards ride the cylinder described below.

Desktop cylinder, 2026-12-20: at the user's request the desktop orbit is replaced by a horizontal CSS 3D cylinder, informed by Codrops' On-Scroll 3D Carousel and GreenSock's 3D Carousel. `src/lib/system-cylinder.ts` stands the seven concepts plus an inert, `aria-hidden` second lap (14 slots) on a ring whose radius is 0.74 viewport widths, seen from 7 degrees above. The ring is wider than the screen, so the side cards leave both edges. Cards turned away show an empty plate instead of mirrored text, and depth is shown with brightness rather than opacity so cards stay solid. The orbit line is the ring's track, projected into an SVG on the title's plane.

The title is split around the ring: "El sistema" above and "completo" below, staggered and set large. It sits at the ring's centre depth, so front cards pass before it and back cards behind it; the stage height guarantees the front card never covers it. The ring drifts right to left (one pass of the seven concepts every 40 s), scrolling adds momentum, horizontal drag turns it with inertia, and click or keyboard focus brings a concept to the front. Hovering does not slow it. Reduced motion stops the drift and scroll spin and makes bringing a concept forward instant. The global pause, hidden tab and off-screen state suspend it. No JavaScript and forced colours keep the ordered grid. No dependency is added; the previous Orbit Images engine and its notice were removed.

## Smooth approach and idle playback, 2026-11-16

The user's latest approach refinement adds a 480ms eased catch-up to native scroll, softer eye convergence and logo arrival, and short opacity/vertical text transitions in place of full-article rectangular masks. Optical artwork stays transparent CSS geometry clipped to its own contour, and the official SVG remains intact; no rectangular raster background or blur is added. Approach headings omit final periods.

A restrained pause/countdown control sits at the upper right of the scene. Six seconds without scrolling advances to the next reading stop over 2.8 seconds, waits again for technology, and finishes at “Nuestro método” without looping or leaving the section. Native scene links travel over 1.6 seconds. Scroll, touch, pointer and keyboard input interrupt playback and restart the timer. Focused reading links, an open menu/inert main, hidden document and offscreen scene suspend it. Static accessibility fallbacks hide the timer. Existing GSAP owns the finite countdown and easing; teardown removes all component-owned work. Initial fragment arrival waits for load/fonts independently of resize refreshes. See `docs/approach-scroll.md` and `tests/e2e/approach-playback.spec.ts`.

## Full-screen approach and converging eyes, 2026-11-16

The user approved a scroll-controlled sequence inspired by Codrops' On-Scroll Shape Morph: the communication eye starts large on the left with marketing copy on the right, crosses to the right while its fill and Aa become the technology outline and code symbol, then meets a returning communication eye in the centre. Compression at contact reveals the intact official LPM logo and “Nuestro método”, using the existing connection description. This supersedes the former three service rows for the approach presentation. Preserve the three service lists and contact links as normal-flow disclosures below the scene, followed by the existing capabilities and solution paths.

`ServicesSection.astro`, `approach.css` and `approach.ts` own the scene. One paused GSAP timeline follows absolute ScrollTrigger progress across three viewport heights; native CSS sticky supplies the full-height stage. Reversing, fast scrolling, resizing, stage links, direct hashes and history resolve to consistent poses. The native three-link index gives explicit access to the reading stops. Scene text is excluded from the global SplitText controller. Existing hero exit delegates the scene's reading destinations and tolerates the optical hero's absent alien portrait.

On mobile, the eye and copy stack with shorter horizontal travel. Eye lettering scales with its contour; the final mark also fits viewport height to avoid text overlap on short desktops. Insufficient height, reduced motion, forced colours, pause and no JavaScript use the three original semantic articles in normal flow. Teardown explicitly clears owned animation styles after resizing so static content cannot remain clipped. The scene inherits both reading themes and adds no dependency, rendering loop, image or factual claim. Validation and source attribution are recorded in `docs/approach-scroll.md`.

## Staggered WarpText hero, 2026-11-16

The latest correction replaces the circular cursor, secondary revealed phrase and toggle with the supplied React Bits WarpText effect. The Spanish headline now reads “Somos una marca / de creatividad / colectiva.” with lines aligned left, right and centre, following the user's screenshot. `warp-text-shaders.ts` retains the supplied GLSL source; `warp-text.ts` adapts its texture, lens deformation, RGB dispersion, idle drift and click shockwaves to Astro using OGL without adding React. Rasterisation follows the live DOM line layout and local brand font. This heading is excluded from the general SplitText animation. The semantic heading remains available without JavaScript or graphics. Reduced motion holds the text still. The background retains its cobalt field and faint stars, removes the grain pass and increases the drawing resolution to avoid the previous pixelated texture. The hero retains the shared native retro arrow, hand and text cursors; only the circular magnifying lens is removed. This supersedes the optical lens requirements immediately below.

## Centered optical hero, 2026-11-16

The user's latest direction removes the alien from the homepage and replaces its headline and composition with a Monopo London inspired opening. This supersedes all historical alien, CRT, cursor and sky requirements for the hero below. Keep the existing logo, reading sections, contact paths and silhouette scroll exit. The opening now uses a centered three-line Spanish statement, a single WhatsApp action and small supporting text along the bottom. A custom two-dimensional WebGL color field blends cobalt, cool blue and deep navy with flowing noise, grain and faint stars; no model or 3D scene is loaded on the homepage. The old alien study route is historical.

A 230px pointer lens magnifies the color field, separates RGB channels and reveals a second Spanish phrase through a circular text mask. Hide the native cursor only while the lens is active on a fine pointer; controls restore their ordinary pointer. Touch and keyboard visitors use the explicit “Otra perspectiva” toggle to read the complete second phrase. Reduced motion renders a static field and preserves both ways to read the message; offscreen and hidden-page states suspend drawing. Missing WebGL retains the CSS background, live text, toggle and links. No JavaScript retains the main statement and contact action. `AtmosphereHero.astro`, `atmosphere-hero.css` and `atmosphere-hero.ts` own this opening.

## Quieter stars, live starlight and approaching alien, 2026-11-15

The latest user correction specifies a small-to-large alien entrance. Start at 38% of the final size and approach to 100% over Galaxy's existing 2.2-second opening flight, with a fast approach that settles smoothly. Use the same reveal clock; pause and visibility suspension freeze both, and resize, pointer input and click warp never replay the arrival. Preserve the final full-height framing below the navigation and above the hero footer.

Keep 42% of procedural star cells. The user's subsequent correction restores the original brightness: core glow .015, flare gain .3, opacity .8 and twinkle .3. The static approximation keeps 140 desktop stars / 60 mobile stars with its original brightness range (.09–.43). The actual animated Galaxy texture also lights the alien: cached view-space surface normals direct diffuse illumination and roughness-filtered reflections, keeping the skin matte and the eyes dark. Sky mipmaps provide filtered radiance; the settled mesh and normals remain cached while the existing 24fps composite updates. No extra animation loop, context or CPU pixel readback is needed. This supersedes the previous density and entirely independent model-lighting descriptions below.

## Full-height head between navigation and hero footer, 2026-11-15

The user clarified that the head must use the full vertical space, rejecting the previous generous empty margins. The render frame now has only 8px clearance below the actual navbar and above the hero-footer line. An off-axis perspective projection measures the real mesh in its current pose, fills 99% of that frame height, and aligns the crown and chin without changing proportions. Desktop height takes priority over fitting inside the narrow text-column remainder; the head remains centered on the right. Mobile fills its existing portrait area. Galaxy remains full size and independently animated. This supersedes the previous 24px/16px margins and conservative all-pose camera fit.

## Clean hero, 2026-11-15

The user explicitly removed the CRT effect shown in their screenshot. Remove all noise, scanlines, tracking bands, RGB splitting, UV corruption and periodic head holds from the hero. The alien and Galaxy are now composited directly and stay clear. Galaxy's shared clock, repulsion, warp, pause and offscreen/reveal suspension remain; its controller is a hidden state node with no visual canvas or overlay. This supersedes all historical CRT requirements below. Television navigation retains its separate channel transitions.

## React Bits Galaxy background, 2026-11-15

The user selected https://reactbits.dev/backgrounds/galaxy after rejecting the attraction experiment. The live sky now uses the actual React Bits Galaxy shader, adapted to the existing Three.js renderer with blue-white colors, four desktop layers (three on mobile), flight, rotation, twinkle, star flares, damped cursor repulsion and a click warp on noninteractive hero space. Links and controls never trigger warp. The official shader's license and attribution are retained in `public/licenses/react-bits-galaxy.txt`.

Galaxy renders into a separate target capped at 500,000 pixels and uses the existing 24fps hero transmission clock. The alien is cached independently with a transparent background; the CRT pass composites the animated sky and cached model before distortion. Settled head geometry stays idle while the sky moves. Pause freezes the current sky; reveal, hidden/offscreen states and reduced motion suspend it. Forced colors hides the stars. The established 2D seeded sky remains the lightweight static approximation for loading, reduced motion and graphics failures. No React runtime, extra dependency, WebGL context or animation loop is added. This replaces all local attraction/clearing-ray requirements below; content, typography, navigation and scroll exit stay within their existing design.

## Scroll exit through the official silhouette, 2026-11-10

Latest spacing and 2.5D refinement: services remains in normal flow, with its heading immediately below the silhouette's closing point. Its existing section padding and the masthead height determine the handoff; a 16px allowance protects the final frames. This replaces the previous 90%-viewport blank interval. The outer window now uses a 1000px perspective, fine-pointer rotation up to 10.8 degrees on both axes, and bounded translation up to 30px x / 20px y. A separate inner media layer counter-translates by 60% of that travel, so the content follows at 40% of the frame's movement. GSAP quickTo smooths rotation over 500ms and position over 650ms. These relationships follow inspection of Zentry's public Intro and Frame modules, which combine a projected mask, pointer-driven Euler rotation, damping, and gentler media translation; LPM implements its own CSS perspective around the approved semioval. The pivot follows the shrinking window. Touch, reduced motion, cursor leave and exit retain their centering behavior. Direct section links land at the real services position.

The latest approved signature transition contracts the hero inside the exact outer semioval from the official LPM SVG, revealing the real services section behind it. The Zentry reference informs continuous retreat and depth; the supplied mark determines the shape. No UFO or abduction beam appears. `HeroReveal.astro`, `hero-reveal.css` and `hero-reveal.ts` compose two native sticky tracks, with one GSAP ScrollTrigger mapping absolute progress to the mask and scene transforms. The contour keeps its original 1154:752 proportions. The copy fades before the aperture would cut through it; mobile recenters the alien's eyes as the mask closes. The stage stays full size while its interior recedes, then disappears without reserving an empty chapter. Scrolling back reconstructs the opening.

The complete mobile opening remains scrollable before contraction begins. Services uses its live HTML, including working disclosures; it becomes keyboard-accessible when exposed. Anchor navigation, direct hashes and history resolve to the end of the transition for services, while returning to `#inicio` restores the opening. Existing focus is preserved during wheel scrolling; deliberate Tab navigation out of the shrinking opening completes the transition and focuses a visible control. Reduced motion, forced colors, shared pause and no JavaScript retain the normal reading flow. The CRT and pointer ray suspend during contraction and return on re-entry, preserving independent pause state. This user-approved sequence supersedes the prior limit on adding a scroll signature at this boundary.

## Generative hero sky, 2026-11-10

The latest user refinement requires only independent stars, with no constellation groups or connecting lines. Density is doubled to 300 blue-white stars on desktop and 128 on mobile; star radii are 60% larger. Each full page reload generates a fresh sky. This supersedes the previous prohibition on starfields and the blank-black background fallback, while the alien itself remains 3D-only. A page-scoped random seed preserves the arrangement through resizing and delayed 3D loading; no stored seed or HTTP-cache invalidation is involved. Three subtle depth layers respond to pointer input through the existing renderer. The cached scene passes through the existing CRT and clear ray. A static 2D version of the same sky remains during loading, reduced motion and graphics failures, and is hidden in forced colors. No new continuous animation loop or dependency is added.

## Overview

**Creative North Star: "Otra perspectiva"**

An unfamiliar blue gaze expresses a different way of understanding real client problems. The opening uses the user's supplied Joel Dcosta alien head with physically lit cobalt skin, a hero-scoped CRT transmission, and the irregular cyan clearing ray. Black brand fields, optical geometry, and cool reading surfaces carry the identity. Show only the actual 3D canvas when available; its image area remains black in loading, no-JavaScript, reduced-motion, and failure states. Use the supplied official LPM logo, preserving the native retro cursor and television channel menu.

The alien supplies mystery; clear Spanish copy, visible service summaries, and direct contact supply confidence. Light and dark appearances share a continuous reading field after the opening. Dark interactive scenes sit inside that field as objects. Radio Canada Big headings, open service rows, shared preview frames, and restrained controls organize the content without replacing the alien world. The 2026-11-09 source refinement merges the user's approved cleanup after the identity-removing redesign was rejected; Zentry informs hierarchy and restraint within the established world.

The supplied-brand update was checked against current captures in `artifacts/brand-update/` and `report.json`: fonts loaded, no horizontal overflow at widths (320/390/768/900/1024/1440/1920px), the hero begins at the top, and initial navigation stays transparent. The header, footer, privacy route, and link preview were visually inspected. All (79) unit tests, (21) browser tests, and the production build passed. The sidecar remains a partial source refresh, not a new computed-style extraction; historical captures of the rejected design do not verify this update.

**Key Characteristics:**

- The supplied cobalt 3D extraterrestrial, hero-scoped CRT collapse, and cursor-controlled neon clearing ray; no raster alien fallback on the homepage.
- Continuous cold-light and midnight reading fields around fixed black brand objects.
- Radio Canada Big messages at weight (700), quiet Plex explanations, mono labels, editorial italic emphasis, and native disclosures for detail.
- Eye-shaped apertures, three open service rows, consistent preview frames, and a clear contact path.
- Native retro cursors and a numbered station index preserve the established retro identity.
- Purposeful interactions with readable live content, direct actions, and accessible static behavior.

## Colors

Cold blue neutrals support reading; cobalt establishes presence and sky opens the optical forms.

### Primary

- **Cobalt action** (`blue`, `blue-strong`): theme-aware filled controls and hover. **Cobalt text** (`blue-text`) is independently lightened for dark-mode links.
- **Encounter cobalt** (`brand-cobalt`, `brand-cobalt-hover`): fixed artwork, opening action, perspective selection, team signal, and floating contact. Contact shares the active reading field and uses a theme-aware cobalt WhatsApp action.

### Secondary

- **Optical sky** (`sky`): fixed geometry, emphasis on dark brand fields, and concept artwork. The declared theme-specific sky override is not consumed by this artwork.

### Tertiary

- **Error red** (`error`, `dark-error`): validation and failed-submission feedback.

### Neutral

- **Cold reading field** (`bg`), **blue-white surface** (`surface`), **midnight ink** (`ink`), and **quiet slate** (`muted`) form the light appearance. Their `dark-` counterparts form the midnight appearance.
- **Encounter black** (`night`) and **on-night** are the dark editorial field and reading roles; the latter has a dark counterpart.
- **Fixed pale ink** (`fixed-ink`) and **fixed slate** (`fixed-muted`) support the home header, union, and perspective scene. Navigation, node, and aperture colors are distinct dark tonal layers.
- Components consume active CSS roles. Fixed brand artwork remains independent. Unused pulse and signal declarations are not normative visual roles. Homepage selection uses cobalt with white text; yellow is not a decorative accent in the current refinement.

### Named Rules

**The Fixed Encounter Rule.** Keep the portrait opening and bounded perspective scene dark in both appearances. Theme changes apply to the continuous reading field and active control roles.

**The Two Blues Rule.** Use blue for theme-aware filled actions and blue-text for theme-aware links. Fixed brand artwork uses brand-cobalt and sky, independent of dark-theme overrides.

## Typography

The supplied November 2026 brand guide now owns logo and typography. Radio Canada Big Bold (700) is the heading voice; its exact embedded 500/700 font files are served locally. IBM Plex Sans Regular/Semibold remains the reading voice. IBM Plex Mono Medium (500) sets the full brand descriptor, with Regular/Medium for labels and data. Newsreader Variable Italic (400) supplies editorial emphasis, including the supporting hero phrase.

The official LPM initials and inclined contour are one inseparable vector in `public/brand/lpm-logo.svg`, extracted unchanged from the supplied HTML guide. `BrandLogo.astro` supplies horizontal, stacked and compact signatures. The supplied profile PNG remains unchanged as `public/brand/lpm-profile.png`. Previous L/ marks are superseded; the alien, continuous CRT, transparent initial navigation and existing colors remain.

**Display Font:** Radio Canada Big, with Arial and sans-serif fallbacks.

**Body Font:** IBM Plex Sans, with Arial and sans-serif fallbacks.

**Label/Mono Font:** IBM Plex Mono, with monospace fallback. The full descriptor uses Medium (500); form labels, conceptual status, service tags, and system markers use Regular (400).

**Editorial Font:** Newsreader Variable Italic, with Georgia and serif fallbacks. The frontmatter editorial-emphasis role is always italic in the source.

**Character:** Broad, tightly tracked display forms deliver the idea; practical sentence-case copy explains it. Balanced headline wrapping and intentional line breaks preserve complete words.

### Hierarchy

- **Display:** the frontmatter role describes the desktop alien headline. At and below (1100px), it uses `clamp(60px, 7.3vw, 80px)`; at (700px), `clamp(46px, 11.8vw, 72px)`; and at (500px), `clamp(42px, 11.8vw, 60px)`. The legal display uses weight (700) and a fluid (48-80px) role.
- **Editorial emphasis:** the supporting hero phrase uses the italic editorial-emphasis role, stepping to (26px) and (24px) at the existing breakpoints. Emphasized phrases on the privacy route also use Newsreader Italic (400).
- **Headline:** home section messages use the frontmatter role. Contact uses a fluid (48-76px) range. Team headings use weight (700) and fluid (36-52px) sizing.
- **Title:** portfolio names use title. Service headings use pillar-title at weight (700), stepping to (30px) at (700px) and (32px) at (500px). Method, capability, and smaller headings keep the established contextual (23-26px) family.
- **Body:** default reading text uses body; project, method, FAQ, and capability explanations use body-support; compact explanations and status use body-compact. Hero copy uses (17px), then (16px) at (1000px). Reading measures include hero (36ch desktop), service summaries (52ch), concepts (50ch), and legal introduction (65ch).
- **Controls:** primary actions retain the button role, and form values use input. Masthead text links are regular Plex Sans at (14px); action links retain their stronger interface weight. Native service summaries use (14px) and section disclosures use (16px), with minimum targets (44px). Form labels use label; publication status uses mono data while consent remains sans metadata. Compact spatial controls retain their regular (12px) role and line-height (1.4).
- **Small print:** informational captions use regular Plex (13px). Decorative concept canvases contain miniature artwork lettering; the footer retains its compact legal line (11px). These are not defaults for new body copy or controls.

### Named Rules

**The Expressive Head, Quiet Body Rule.** Use Radio Canada Big for headings, Plex Sans for reading and actions, Plex Mono for the descriptor and labels/data, and Newsreader Italic for editorial emphasis. Keep complete word boundaries at narrow widths.

## Layout

Home compositions use the full viewport width with fluid gutters `clamp(24px, 4.2vw, 80px)`. The television masthead separately uses (32px) gutters at (1100px) and (20px) at (700px). Reading sections retain the fluid root gutter in the current cascade. Visual grids remain uncapped; individual copy blocks keep readable measures. Legal reading content alone caps at (1056px). Minimum page width is (320px); anchor scrolling reserves (120px) above targets.

One continuous theme-aware reading field connects services, the system introduction, portfolio, About/team, contact, and footer. Fine dividers organize content. Services form three open horizontal rows, each pairing a small optical mark with summary and native disclosure. The perspective scene is a bounded black object within the field. Portfolio uses equal columns with matching frames; contact pairs direct actions with the form.

Reading chapters use the frontmatter section spacing. System and contact introduce their content with a fine rule and (64px) inner top space, reducing to (48px) at (700px). Service headings leave (56px), then (36px). Service rows use (36px) vertical padding, then (28px). These are observed contextual relationships, not a uniform grid imposed on every component.

At (1000px), masthead links yield to the menu, the seven-stage system becomes vertical, method/capabilities use two columns, and contact becomes one outer column. At (760px), the team loses its sticky desktop pairing and each specialty shows its explanation in flow. At (700px), editorial pairs and portfolio stack; the portrait follows opening copy and actions. Service rows retain an optical-mark column until (500px), when their marks sit above the copy and the primary hero action fills its width. At (430px), form fields and method steps become one column. The (1100px) and (1600px) rules tune hero/service density.

## Elevation & Depth

Tonal layers, physically lit head geometry, and optical forms carry depth. Open reading content, service rows, and the transparent form container remain flat. The television masthead is frameless with no shadow or blur; its scrolled field and full-screen index remain dark. The current homepage markup exposes no spatial-portrait control surface; earlier glass-control treatments are historical rather than primitives for new screens.

### Shadow Vocabulary

- **Floating contact:** `0 6px 22px rgba(17,19,24,.2)` separates the persistent circular action.
- Legacy shared navigation elevation remains in the base stylesheet but is not the current home masthead treatment.


## Shapes

The signature eye uses unequal elliptical corners (78% 18% 78% 18%) and slight rotation. The three service marks express communication, technology, and their union within this same optical vocabulary. An elliptical clipping field expands the perspective scene. The irregular clearing ray remains an authored signature, not a shape for ordinary interface containers.

The common home radius is gently squared (8px): buttons, preview frames, system nodes, and the perspective container share it. Inputs, inset perspective choices, concept canvases, and the small union mark use compact (4px) corners. Open rows, the masthead, publication-status text, and the transparent form container are unboxed. Stage markers and floating contact remain circular.

Dividers mix active ink at (16%) with transparency; field borders strengthen that share to (35%). Fixed-dark objects use pale blue hairlines. Inline SVG icons normally use (21px), stroke (1.7), and rounded ends/joins; service disclosure icons use (18px). Theme icons use (20px) and stroke (1.6). Logo lettering and decorative typography remain identity/artwork.

## Components

### Brand Signatures

The LPM initials and inclined outline are one exact vector drawing, never typeset lettering or a separately redrawn contour. Shared signatures consume `public/brand/lpm-logo.svg`; preserve its (1154:752) viewBox and aspect ratio. Horizontal navigation pairs a (96px) symbol with the Medium mono descriptor, separated by a fine vertical rule. At and below (700px), navigation hides the descriptor for the compact signature. The footer uses the stacked signature with a (170px) symbol and the full descriptor beneath. The combined-service center and television test card use the same canonical symbol. The supplied profile PNG is retained unchanged for image-based brand uses; favicon derivatives and the link preview follow these current assets and fonts.

### Buttons

Confident, readable actions with restrained color changes.

- Primary and outline variants have minimum height (52px), padding (14px 22px), and internal gap (24px). Home buttons do not lift on hover; primary fill darkens and outline hover introduces the active surface. The supporting privacy route retains its separate base hover treatment.
- Text actions remove horizontal padding, use an icon gap (14px), and hover to blue-text. The opening uses fixed pale text with sky hover.
- Navigation actions keep minimum targets (44px). Shared keyboard focus remains visible; scene and station controls use their specific sky indicators.
- Contact uses an active cobalt WhatsApp action with white text, direct email, and a labeled form on the same reading field.

### Native Disclosures

Service summaries reveal the existing service lists with native `details`/`summary`, so they remain usable without JavaScript. A blue-text summary and an (18px) plus icon identify the action; opening rotates the icon (45deg) over (180ms). All-capability and starting-path disclosures use full-width, divided rows with minimum height (76px). Preserve content in the HTML and native keyboard behavior.

### Chips

Publication status is unboxed blue-text metadata in the current portfolio. Keep the conceptual status visible and noninteractive; it is not an action or decorative badge.

### Cards / Containers

Ordinary service and team text remains on the continuous reading field. Portfolio frames use the active surface, a fine border, and common radius with (32px) padding, reducing to (24px) at (700px) and (18px) at (500px). The perspective scene is a bounded black container with (32px) padding, then (24px 20px) on mobile. The form container is transparent and square, starting after a fine top rule with (32px) inner top space, then (24px) at (700px); it has no shadow.

### Inputs / Fields

Visible labels sit above fields with a gap (8px). Fields use the active surface, active ink, compact field radius, stronger fine border, and the input type role. Focus changes the border to blue-text and preserves the shared indicator. Textareas resize vertically with minimum height (128px). Keep consent, validation, status, and sending states semantic and visible; errors use the error role.

### Navigation

The home navigation now uses a compact, frameless television masthead, superseding the earlier home-island layout and glass treatment. It sits at the top edge, spans the viewport, and overlays the hero transparently with the cobalt logo and fixed pale links in either appearance. The existing dark field applies after scrolling or while the station menu is open. Redundant compact channel metadata is hidden in the masthead; the full-screen index keeps its numbered destinations. Its inner layout is uncapped and follows the shared fluid page gutters, with minimum height (92px); below (700px), height becomes (80px) with (20px) gutters. Links and controls retain minimum targets (44px). Main links use regular Plex Sans; station-index channel numbers and television labels use Plex Mono. Hover and active links gain a fine underline. The masthead retains the shared dark focus outline and pale halo; the station index uses a sky outline (2px), offset (5px).

The menu opens a full-screen dark station index with large Radio Canada Big section links, numbered channels, direct WhatsApp access, and an optional power-on replay. A geometric (4:3) television test card previews the focused or hovered channel beside the links; it is decorative and hides below (700px). At (1000px), the masthead's inline links yield to the menu control. Opening focuses the active channel, keeps background content inert, and contains keyboard focus in the masthead and index. Escape and the menu control close it and restore control focus; choosing a destination closes it and focuses the destination heading for menu or keyboard navigation.

Channels remain real section anchors in the continuous page. Active links expose `aria-current="location"`, and a polite status announces a selected destination. Enhancement preserves destination hashes and browser history; without JavaScript, the regular links remain visible in flow. System preference sets the initial appearance; explicit light/dark choices persist and apply before content paint.

The user-requested retro-to-new treatment adds finite television transitions: power-on opens from a central point through a horizontal line over (720ms), and section changes use a tuning sweep with channel identification over (460ms). These are navigation feedback, not a new global visual world or a scroll-driven sequence. Reduced motion, forced colors, global pause, and hidden-page state bypass or cancel the effect while completing the requested destination. Direct hash arrivals skip the opening, and the replay control is disabled when motion is unavailable.

### Perspective Scene

The complete semantic journey stays readable in both states. Segmented controls select "Una pieza" or "El sistema" with pressed state; a text action toggles the same choice and a live caption explains it. The whole view is the server-rendered default. With motion allowed, JavaScript starts at one piece, then enables the scene. There is no autoplay loop or scroll takeover.

Clipping and orbit transform transition over (1000ms) with `cubic-bezier(.16, 1, .3, 1)`; orbit opacity and node color use (600ms). Desktop attention widens horizontally; the vertical mobile journey changes the aperture direction and removes the orbit. No JavaScript and reduced motion show the complete static journey. A change to reduced motion restores the whole view. The 3D alien below is the additional user-requested motion treatment.

### 3D Alien

Use `grey-alien-head-3d-model.zip` supplied at the project root as the homepage's 3D base. Joel Dcosta's Grey Alien Head is CC BY 4.0; retain the visible linked credit and `public/models/supplied-alien-CREDITS.txt`. The web derivative has 67,070 vertices and 100,000 triangles and preserves its own UVs, normals and four PBR maps. The supplied head has no skeleton: rotate its centered volume instead of assuming head/neck bones. The user's later direction removes the raster alien from every homepage state. Retain original portrait assets as historical/source material, without rendering them as a fallback. The canvas has a semantic image role and description when the 3D scene is available; it remains hidden from assistive technology otherwise.

`supplied-alien.ts` loads the new mesh with its original base color, normal, metallic/roughness and specular maps. A cobalt tint and physical studio lighting carry the site identity. The previous Grab3D rig, refinement and skin modules remain isolated to the historical `/alien-study/` route.

`alien-scene.ts` uses a perspective camera, ACES tone mapping, studio reflections, and hemisphere/key/fill/rim lights. Yaw is horizontal input times (.32rad fine, .23rad coarse), pitch is vertical input times (.10rad), and roll is negative horizontal input times (.018rad). Camera travel is (.018 world units horizontal) and (.012 vertical). Input smoothing remains (110ms).

One finite (2400ms) greeting runs on first visible initialization and is interrupted by input. It does not replay on resize or re-entry.

The latest user direction confines `SiteTransmission` to the `#inicio` hero and requires full signal collapse, briefly making the alien unrecognizable. Its absolute layer fills the whole hero, including the text-side background, with no portrait-only clipping. The transparent top masthead lets that continuous scene show through. It does not continue beyond the hero into reading sections or the privacy route. This restores the user-confirmed full-width effect after the rejected portrait-only crop. At 24fps, a quieter coherent picture gives way to a (1080ms) failure in each (6800ms) cycle. Three (120ms) broken frames repeat three times, then the coherent view returns in one frame. The cycle also has a (600ms) tracking phase.

`signal-pass.ts` caches the actual 3D scene in a `WebGLRenderTarget` and presents it through a full-screen `ShaderMaterial`. Eleven explicit UV bands enlarge, mirror, compress, and relocate distant parts of that rendered frame, with RGB splitting and tracking jumps. The former SVG backdrop-filter path is removed: Firefox can ignore SVG URL backdrop filters, as documented in [Mozilla bug 1961378](https://bugzilla.mozilla.org/show_bug.cgi?id=1961378). The target uses half-float color when supported, otherwise unsigned-byte color; tone mapping and output color conversion happen once in the final shader.

Signal-only changes reuse the cached scene without redrawing the 3D mesh. The output pass presents changed phases/frames and active beam updates, while unchanged settled output stays idle. `site-transmission.ts` sends `lpm:signal-frame` to the portrait controller; presentation state attributes update only after the renderer draws. The separate 2D CRT noise, scanlines, and tracking bands continue at 24fps even while the head pose is held. The cursor aperture restores the coherent live 3D view and motion; pause also restores coherent output before holding the pose. Offscreen and hidden states do no output work.

A cyan ion rim surrounds a fully clear irregular hole. The ray keeps half the original base diameter. Twelve random radial anchors, amplified folds and overlapping lobes produce a more extreme organic contour using cubic B-splines in angle and time. All light follows the neon ring as a cobalt/cyan corona; there is no vertical shaft. Target intervals are 1100ms instead of 440ms, reducing morph speed by 60%, sampled into a 192-point contour. The same 192 radii map the hero-space aperture into the portrait shader and remove the 2D static; all beam light stays outside the hole, with the hero's CSS clipping containing both layers. The beam's core is pixel-identical to disabling the effect.

The scripts retain a shared pause-event listener that removes interference and freezes the head. The current markup has no visible pause control or dispatcher; earlier descriptions of that control are historical and this source drift is not canonized as an approved removal. Intersection observers suspend the transmission and head when their regions leave view; the head also stops drawing when settled. Hidden pages suspend both, and reduced motion stops animation. Forced colors hides the CRT layer. Reduced motion, absent JavaScript, loading, unavailable graphics, and failed alien assets leave a blank black image area with live text and actions intact; never substitute a raster alien. Initial reduced motion requests no 3D scene, model, maps, or WebGL context.

Desktop places the head to the right of live copy; mobile centers it below the opening actions. Validate responsive framing, detailed cobalt skin, readable dark eyes, clean anatomy during turns, and stable text/actions. Original-image pixel equivalence is a retired depth-reconstruction check. Touch preserves vertical pan and pinch zoom. The current controller supports pointer/touch input but exposes no device-tilt action; the earlier inclination-control description is historical. The native pixel cursor remains.

### Native Pixel Cursor

The orbit advertises dragging on hover with the open pixel palm `retro-grab.png` (editable SVG source, 32px, hotspot 16/16). Pressing closes it immediately via `:active`; active dragging retains the closed palm through pointer capture. Release restores the open palm. Both assets follow the existing cobalt/white/dark pixel style and apply only to fine hover pointers outside forced colours.

While the system orbit is actively dragged, `retro-grabbing.png` uses a closed 32px pixel hand with a (16px, 16px) hotspot, matching the existing blue/white fill and dark outline. `retro-grabbing.svg` is its editable source. The cursor applies to the stage and all descendants during pointer capture, then restores the normal cursor on release/cancellation. Touch and forced-colours modes keep the native grabbing fallback.

The user-requested old-school treatment uses native PNG cursors (32px), shared by the homepage and privacy route when a fine pointer can hover and forced colors are off. The arrow hotspot is (4px, 1px); interactive targets use the pixel hand with hotspot (14px, 1px). Selectable text and editable fields use the matching cobalt/white pixel I-beam with hotspot (16px, 16px). Each URL includes its standard `default` or `pointer` fallback. Coarse pointers and forced-colors mode retain native cursors.

Reading text and editable fields use the retro I-beam PNG with the native `text` cursor as fallback. Disabled controls retain native wait or not-allowed affordances, and busy regions use progress. This specific pixel cursor is allowed; it introduces no JavaScript follower, trails, hidden pointer, or animation-frame work.

## Do's and Don'ts

### Do:

- **Do** use the supplied inseparable LPM vector and approved type roles, preserving fixed cobalt/sky artwork and separate active theme roles.
- **Do** carry the gaze into optical geometry instead of relying on the portrait alone.
- **Do** pair expressive headings with readable Plex copy, bounded measures, native disclosures, and open content groups.
- **Do** keep the complete system readable in both perspective states and preserve live content without motion or JavaScript; the alien's fallback is a blank black image area.
- **Do** preserve visible labels, consent, status feedback, keyboard focus, and direct WhatsApp access.
- **Do** label illustrative portfolio work as conceptual until client material is approved for publication.
- **Do** keep common home corners at (8px), fields at (4px), and reading chapters on one theme-aware field.
- **Do** scope the native pixel cursor to fine hover pointers and preserve editing, waiting, disabled, and forced-colors affordances.

### Don't:

- **Don't** restore the retired warm-paper editorial world when extending this identity.
- **Don't** add fake telemetry, arbitrary coordinates, terminal styling, sound, cursor followers, trails, `cursor: none`, or hijacked scrolling. The faint generative hero sky is explicitly approved.
- **Don't** apply glass to reading or form surfaces.
- **Don't** reintroduce decorative yellow, tilted service cards, or unrelated colored chapters into this approved refinement.
- **Don't** add looping autoplay or unrelated animation sequences beyond the finite alien greeting, input-driven 3D character, hero-scoped CRT interference, perspective scene, and finite television power-on/channel transitions.
- **Don't** present concept imagery as approved client projects, results, or testimonials.
- **Don't** promote miniature text inside decorative concept artwork into a reading or control type role.



## Portfolio con recorrido horizontal

La referencia de Trionn elegida por el usuario reemplaza la grilla del portfolio por una banda editorial de paneles de medio viewport: apertura, tres ejemplos conceptuales y cierre. El scroll vertical desplaza los paneles horizontalmente y el tramo final retira la banda hacia la izquierda para revelar Nosotros. Conserva Radio Canada Big, las superficies del tema activo y los azules de LPM. Los proyectos entran con una breve inclinación y se estabilizan para su lectura.

La secuencia usa scroll nativo y posiciones absolutas de progreso para poder invertirse. Los paneles fuera de pantalla quedan fuera del foco. En móvil, pantallas bajas, movimiento reducido, colores forzados o sin JavaScript, se presenta una lista vertical completa. No se copian assets de Trionn. El tercer ejemplo de CRM y automatización se identifica como estudio conceptual. Contrato y revisión en `docs/portfolio-trionn.md`.
