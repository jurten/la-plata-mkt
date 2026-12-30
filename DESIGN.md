---
name: La Plata Marketing
description: Another perspective, cobalt presence, liquid chrome, and a clear view of the complete client system.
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
---

# Design System: La Plata Marketing

## Inner pages: one role, one look, 2026-12-28

The user asked for coherence across pages, in layout, styles and effects. These rules cover every page built on `SiteLayout.astro` (Trabajos, cases, Nosotros, Contacto, Privacidad, 404). The landing keeps its own rules, and since 2026-12-28 shares the link style (blue, never capitals, same arrows), the 4px image corners, the left margin and the size of its section titles, “El Equipo” included. Where an older section disagrees about these pages, this one wins. `src/styles/page-roles.css` defines the roles; a page picks a role and does not set its own values.

**Styles**

- **Page title** (`.page-title`): one size everywhere, 5.6% of the window's width, limited by its height so the content below shows. Always on the shared left margin.
- **Block title** (`.block-title`): sections, projects, people and values. Only “Conocé al equipo” and “Las piezas” in a case are larger.
- **Lead** (`.page-lead`): the grey introduction under a title. Grey explains, dark states.
- **Actions:** everything that does something is a `.button`: solid (`.button-primary`) for the main step, outlined (`.button-outline`) for the rest, same shape and type. Plain text never sits in ruled rows beside an action. `.text-link` is only for an address to read or copy. Enfoque on the landing follows this rule too.
- **Arrows:** → another page here, ← back, ↗ leaves the site, ↓ further down.
- **Images:** 4px corners, on the page margins. Only the panels of a case's pieces have 16px, as in the approved mockup.
- **Illustration:** one material. Ideas are solid chrome objects, recognisable by their silhouette, standing on the page without a box: Enfoque on the landing, the three values in Nosotros. They form from liquid metal and hold still. The cases show the client's own images instead; see “The pieces of a case” below.
- **Focus:** one 2px outline, 4px away.
- **Cases** open with the client's name, the same words as the card in Trabajos, and the site directly under it.

**Effects: one trigger, one response**

| Trigger | Response |
| --- | --- |
| Changing page | The curtain. The image zoom is only for a project whose image carries over (Trabajos ↔ its case) |
| Scrolling | Still images bend through one lens while the page moves and settle flat (`image-lens.ts`). On touch screens they stay flat, because a redrawn image trails the finger |
| A scene arriving | It plays once on its own clock: the Nosotros chrome, the footer. Scrolling starts a scene, never drives it. Only a site capture on video loops |
| Pointing | Only things that can be clicked react |
| Choosing a piece of a case | Its panel opens in colour while the previous one closes into blue grain. Pointing with a mouse, tapping or the arrow keys. One is always open and none advances alone |
| First scroll | The floating WhatsApp button appears. It is absent where the page already ends in a contact action (Contacto, Privacidad, 404) |

Reduced motion and forced colours show every scene finished and every image flat. `tests/e2e/page-consistency.spec.ts` checks these rules.

## The pieces of a case, 2026-12-30

The user rejected the clay puzzle and then a list with captures of the site, chose the React Bits [Accordion Gallery](https://reactbits.dev/components/accordion-gallery) and approved it in LPM blue. `WorkPieces.astro` follows it without its tilt, which made the gaps uneven:

- Five panels; the open one takes 46% of the row. The section fits in one window at 1366×650 and 1920×757. Up to 1180px the panels stack.
- Closed panels are printed in grain in the cobalt of the light palette, in both appearances: LPM's voice around the client's image, which appears in full colour when open.
- Ten photos generated for these pages, approved one by one by the user: one scene per piece, in the same warm light, with lilac and yellow for Brios and navy, sand and wood for Laumann. No text or logos in them. A line under the panels says they are illustrative and generated with AI.
- The image pair and the chapter bar left the cases with it.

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

The server renders every stage. React hydrates from the bundle one screen before the section, because the CSP rejects Astro's inline island loader. Reduced motion and the global pause show how each stage ends; forced colours keep the list without the scene; no JavaScript shows all seven texts. The scene is hidden from assistive technology because the list carries the same information. "Historia de ejemplo" stays visible: nothing in the story is a client or a result. The kitchen photograph is licensed in `public/licenses/pexels-cocina.txt`. No dependency is added. This supersedes the light-led bands of 2026-12-23. `PerspectiveStudy.astro` still frames the story with the irregular upper boundary and the static star field of the earlier scene.

## Touch portfolio Coverflow, 2026-11-20

The user selected Swiper Coverflow as the only mobile/tablet treatment and removed the comparison selector, navigation arrows, visible counter, swipe hint and team link beneath the gallery. At widths up to 1250px or with coarse/non-hover input, horizontal swipes explore the three existing conceptual projects while vertical panning stays native. The closing desktop panel is hidden in this touch presentation. Keep only the gallery and existing project information/actions, with a modest gap before Nosotros; desktop retains its Trionn sequence.

Keyboard arrow navigation, project fragments, inactive-slide inert state, reduced-motion instant sliding and forced-colors/no-JavaScript normal-flow fallbacks remain. Tablet side previews stay inside their visual lane. Swiper is bundled locally and cleaned up on responsive changes and Astro navigation. Preserve the independent existing team hold and resolve team anchors against its normal-flow wrapper.

Validation: `docs/portfolio-touch.md` and `tests/e2e/portfolio-reveal.spec.ts`. Touch evidence comes from synthesized Chromium input rather than physical devices.

## Spanish and English navigation, 2026-11-19

The user replaced the public light/dark control with an ESP / ENG selector. `LanguageSwitcher.astro` uses native links, local SVG flags for Argentina and the United Kingdom, explicit language names for assistive technology, a visible active state and 44px minimum touch targets. The existing saved/system appearance still resolves automatically. Shared home and privacy components render complete Spanish and English documents at `/`, `/en/`, `/privacidad/` and `/en/privacy/`, including animation controls, conceptual artwork copy, team roles, contact, metadata and language alternates. Language changes retain the current section fragment. Preserve the existing brand and all scene behavior; headings and subheadings have no final periods.

## Approved charcoal dark palette, 2026-11-19

The user selected “Carbón” after comparing both proposed dark palettes side by side. The exact selected reading roles are background `#11151C`, surface `#1B2330`, primary ink `#EDF2F7`, muted ink `#ACB8CA`, and blue text `#AFC7FF`. Apply them to explicit dark mode and automatic mode with a dark system preference, including the privacy route and browser theme color. Preserve the light palette, fixed hero/system fields, cobalt artwork and existing interactions. This supersedes the previous midnight reading roles; the comparison in `artifacts/palette-comparison/` remains a historical selection artifact.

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

## Approach in liquid chrome, 2026-12-22

One normal block that neither pins nor reacts to scroll: a piece of chrome beside the text, with three tabs underneath. The megaphone (marketing) melts into the computer (technology); the megaphone then crashes into it and LPM appears (method). Each tab lasts eight seconds, choosing one stops the timer, and direct links open their tab. `docs/approach-scroll.md` records the films, timings and fallbacks.

## Staggered WarpText hero, 2026-11-16

The latest correction replaces the circular cursor, secondary revealed phrase and toggle with the supplied React Bits WarpText effect. The Spanish headline now reads “Somos una marca / de creatividad / colectiva.” with lines aligned left, right and centre, following the user's screenshot. `warp-text-shaders.ts` retains the supplied GLSL source; `warp-text.ts` adapts its texture, lens deformation, RGB dispersion, idle drift and click shockwaves to Astro using OGL without adding React. Rasterisation follows the live DOM line layout and local brand font. This heading is excluded from the general SplitText animation. The semantic heading remains available without JavaScript or graphics. Reduced motion holds the text still. The background retains its cobalt field and faint stars, removes the grain pass and increases the drawing resolution to avoid the previous pixelated texture. The hero retains the shared native retro arrow, hand and text cursors; only the circular magnifying lens is removed.

## Centered optical hero, 2026-11-16

Inspired by Monopo London. `AtmosphereHero.astro`, `atmosphere-hero.css` and `atmosphere-hero.ts` own the opening: a custom two-dimensional WebGL color field blends cobalt, cool blue and deep navy with flowing noise and faint stars, under a centered three-line Spanish statement and a single WhatsApp action. No model or 3D scene is loaded. Missing WebGL retains the CSS background, live text and links; reduced motion renders a static field; offscreen and hidden-page states suspend drawing.

## Scroll exit through the official silhouette, 2026-11-10

Latest spacing and 2.5D refinement: services remains in normal flow, with its heading immediately below the silhouette's closing point. Its existing section padding and the masthead height determine the handoff; a 16px allowance protects the final frames. This replaces the previous 90%-viewport blank interval. The outer window now uses a 1000px perspective, fine-pointer rotation up to 10.8 degrees on both axes, and bounded translation up to 30px x / 20px y. A separate inner media layer counter-translates by 60% of that travel, so the content follows at 40% of the frame's movement. GSAP quickTo smooths rotation over 500ms and position over 650ms. These relationships follow inspection of Zentry's public Intro and Frame modules, which combine a projected mask, pointer-driven Euler rotation, damping, and gentler media translation; LPM implements its own CSS perspective around the approved semioval. The pivot follows the shrinking window. Touch, reduced motion, cursor leave and exit retain their centering behavior. Direct section links land at the real services position.

The latest approved signature transition contracts the hero inside the exact outer semioval from the official LPM SVG, revealing the real services section behind it. The Zentry reference informs continuous retreat and depth; the supplied mark determines the shape. No UFO or abduction beam appears. `HeroReveal.astro`, `hero-reveal.css` and `hero-reveal.ts` compose two native sticky tracks, with one GSAP ScrollTrigger mapping absolute progress to the mask and scene transforms. The contour keeps its original 1154:752 proportions. The copy fades before the aperture would cut through it. The stage stays full size while its interior recedes, then disappears without reserving an empty chapter. Scrolling back reconstructs the opening.

The complete mobile opening remains scrollable before contraction begins. Services uses its live HTML; it becomes keyboard-accessible when exposed. Anchor navigation, direct hashes and history resolve to the end of the transition for services, while returning to `#inicio` restores the opening. Existing focus is preserved during wheel scrolling; deliberate Tab navigation out of the shrinking opening completes the transition and focuses a visible control. Reduced motion, forced colors, shared pause and no JavaScript retain the normal reading flow. This user-approved sequence supersedes the prior limit on adding a scroll signature at this boundary.

## Overview

**Creative North Star: "Otra perspectiva"**

The site expresses a different way of understanding real client problems. A cobalt field of flowing colour with a warping headline opens it; chrome that melts from one idea into the next explains the approach; an invented client's story shows the complete system; and grainy La Plata closes every page. Clear Spanish copy and direct contact supply confidence.

**Key Characteristics:**

- Continuous cold-light and charcoal reading fields around fixed dark brand scenes.
- Radio Canada Big messages at weight (700), quiet Plex explanations, mono labels and editorial italic emphasis.
- One illustration material, liquid chrome, for ideas; clay in the client's colours for the cases.
- Native retro cursors and a numbered station index preserve the established retro identity.
- Purposeful interactions with readable live content, direct actions, and accessible static behavior.

The alien, its CRT transmission, the galaxy sky, the converging eyes and the system cylinder are gone from the site and the code. Their decisions are in `docs/design-history.md`; do not bring them back from there without the user asking.

## Colors

Cold blue neutrals support reading; cobalt establishes presence and sky opens the optical forms.

### Primary

- **Cobalt action** (`blue`, `blue-strong`): theme-aware filled controls and hover. **Cobalt text** (`blue-text`) is independently lightened for dark-mode links.
- **Encounter cobalt** (`brand-cobalt`, `brand-cobalt-hover`): fixed artwork, opening action, team signal, and floating contact. Contact shares the active reading field and uses a theme-aware cobalt WhatsApp action.

### Secondary

- **Optical sky** (`sky`): fixed geometry, emphasis on dark brand fields, and concept artwork. The declared theme-specific sky override is not consumed by this artwork.

### Tertiary

- **Error red** (`error`, `dark-error`): validation and failed-submission feedback.

### Neutral

- **Cold reading field** (`bg`), **blue-white surface** (`surface`), **midnight ink** (`ink`), and **quiet slate** (`muted`) form the light appearance. Their `dark-` counterparts form the midnight appearance.
- **Encounter black** (`night`) and **on-night** are the dark editorial field and reading roles; the latter has a dark counterpart.
- **Fixed pale ink** (`fixed-ink`) and **fixed slate** (`fixed-muted`) support the home header and the client story. Navigation, node, and aperture colors are distinct dark tonal layers.
- Components consume active CSS roles. Fixed brand artwork remains independent. Unused pulse and signal declarations are not normative visual roles. Homepage selection uses cobalt with white text; yellow is not a decorative accent in the current refinement.

### Named Rules

**The Fixed Encounter Rule.** Keep the opening and the client story's scene dark in both appearances. Theme changes apply to the continuous reading field and active control roles.

**The Two Blues Rule.** Use blue for theme-aware filled actions and blue-text for theme-aware links. Fixed brand artwork uses brand-cobalt and sky, independent of dark-theme overrides.

## Typography

The supplied November 2026 brand guide now owns logo and typography. Radio Canada Big Bold (700) is the heading voice; its exact embedded 500/700 font files are served locally. IBM Plex Sans Regular/Semibold remains the reading voice. IBM Plex Mono Medium (500) sets the full brand descriptor, with Regular/Medium for labels and data. Newsreader Variable Italic (400) supplies editorial emphasis, including the supporting hero phrase.

The official LPM initials and inclined contour are one inseparable vector in `public/brand/lpm-logo.svg`, extracted unchanged from the supplied HTML guide. `BrandLogo.astro` supplies horizontal, stacked and compact signatures. The supplied profile PNG remains unchanged as `public/brand/lpm-profile.png`. Previous L/ marks are superseded.

**Display Font:** Radio Canada Big, with Arial and sans-serif fallbacks.

**Body Font:** IBM Plex Sans, with Arial and sans-serif fallbacks.

**Label/Mono Font:** IBM Plex Mono, with monospace fallback. The full descriptor uses Medium (500); form labels, conceptual status, service tags, and system markers use Regular (400).

**Editorial Font:** Newsreader Variable Italic, with Georgia and serif fallbacks. The frontmatter editorial-emphasis role is always italic in the source.

**Character:** Broad, tightly tracked display forms deliver the idea; practical sentence-case copy explains it. Balanced headline wrapping and intentional line breaks preserve complete words.

### Hierarchy

- **Display:** the frontmatter role describes the desktop hero headline. At and below (1100px), it uses `clamp(60px, 7.3vw, 80px)`; at (700px), `clamp(46px, 11.8vw, 72px)`; and at (500px), `clamp(42px, 11.8vw, 60px)`. The legal display uses weight (700) and a fluid (48-80px) role.
- **Editorial emphasis:** the supporting hero phrase uses the italic editorial-emphasis role, stepping to (26px) and (24px) at the existing breakpoints. Emphasized phrases on the privacy route also use Newsreader Italic (400).
- **Headline:** home section messages use the frontmatter role. Contact uses a fluid (48-76px) range. Team headings use weight (700) and fluid (36-52px) sizing.
- **Title:** portfolio names use title. Service headings use pillar-title at weight (700), stepping to (30px) at (700px) and (32px) at (500px). Method, capability, and smaller headings keep the established contextual (23-26px) family.
- **Body:** default reading text uses body; project, method, FAQ, and capability explanations use body-support; compact explanations and status use body-compact. Hero copy uses (17px), then (16px) at (1000px). Reading measures include hero (36ch desktop), service summaries (52ch), concepts (50ch), and legal introduction (65ch).
- **Controls:** primary actions retain the button role, and form values use input. Masthead text links are regular Plex Sans at (14px); action links retain their stronger interface weight. Every control keeps a minimum target of (44px). Form labels use label; publication status uses mono data while consent remains sans metadata. Compact spatial controls retain their regular (12px) role and line-height (1.4).
- **Small print:** informational captions use regular Plex (13px). Decorative concept canvases contain miniature artwork lettering; the footer retains its compact legal line (11px). These are not defaults for new body copy or controls.

### Named Rules

**The Expressive Head, Quiet Body Rule.** Use Radio Canada Big for headings, Plex Sans for reading and actions, Plex Mono for the descriptor and labels/data, and Newsreader Italic for editorial emphasis. Keep complete word boundaries at narrow widths.

## Layout

Home compositions use the full viewport width with fluid gutters `clamp(24px, 4.2vw, 80px)`. The television masthead separately uses (32px) gutters at (1100px) and (20px) at (700px). Reading sections retain the fluid root gutter in the current cascade. Visual grids remain uncapped; individual copy blocks keep readable measures. Legal reading content alone caps at (1056px). Minimum page width is (320px); anchor scrolling reserves (120px) above targets.

One continuous theme-aware reading field connects services, the system introduction, portfolio, About/team, contact, and footer. Fine dividers organize content. The approach pairs one chrome object with its text; the client story is a full-width dark scene within the field. Portfolio uses equal columns with matching frames; contact pairs direct actions with the form.

Reading chapters use the frontmatter section spacing. System and contact introduce their content with a fine rule and (64px) inner top space, reducing to (48px) at (700px). These are observed contextual relationships, not a uniform grid imposed on every component.

At (1000px), masthead links yield to the menu, and contact becomes one outer column. At (700px), editorial pairs and portfolio stack. At (500px), the primary hero action fills its width. At (430px), form fields and method steps become one column. The (1100px) and (1600px) rules tune hero/service density.

## Elevation & Depth

Tonal layers, chrome objects and the footer landscape carry depth. Open reading content and the transparent form container remain flat. The television masthead is frameless with no shadow or blur; its scrolled field and full-screen index remain dark.

### Shadow Vocabulary

- **Floating contact:** `0 6px 22px rgba(17,19,24,.2)` separates the persistent circular action.
- Legacy shared navigation elevation remains in the base stylesheet but is not the current home masthead treatment.

## Shapes

The common home radius is gently squared (8px): buttons and preview frames share it. Inputs and images use compact (4px) corners. The masthead, publication-status text, and the transparent form container are unboxed. Floating contact remains circular.

Dividers mix active ink at (16%) with transparency; field borders strengthen that share to (35%). Fixed-dark objects use pale blue hairlines. Inline SVG icons normally use (21px), stroke (1.7), and rounded ends/joins. Theme icons use (20px) and stroke (1.6). Logo lettering and decorative typography remain identity/artwork.

## Components

### Brand Signatures

The LPM initials and inclined outline are one exact vector drawing, never typeset lettering or a separately redrawn contour. Shared signatures consume `public/brand/lpm-logo.svg`; preserve its (1154:752) viewBox and aspect ratio. Horizontal navigation pairs a (96px) symbol with the Medium mono descriptor, separated by a fine vertical rule. At and below (700px), navigation hides the descriptor for the compact signature. The footer uses the stacked signature with a (170px) symbol and the full descriptor beneath. The combined-service center and television test card use the same canonical symbol. The supplied profile PNG is retained unchanged for image-based brand uses; favicon derivatives and the link preview follow these current assets and fonts.

### Buttons

Confident, readable actions with restrained color changes.

- Primary and outline variants have minimum height (52px), padding (14px 22px), and internal gap (24px). Home buttons do not lift on hover; primary fill darkens and outline hover introduces the active surface. The supporting privacy route retains its separate base hover treatment.
- Text actions remove horizontal padding, use an icon gap (14px), and hover to blue-text. The opening uses fixed pale text with sky hover.
- Navigation actions keep minimum targets (44px). Shared keyboard focus remains visible; scene and station controls use their specific sky indicators.
- Contact uses an active cobalt WhatsApp action with white text, direct email, and a labeled form on the same reading field.

### Chips

Publication status is unboxed blue-text metadata in the current portfolio. Keep the conceptual status visible and noninteractive; it is not an action or decorative badge.

### Cards / Containers

Ordinary reading text remains on the continuous reading field. Portfolio frames use the active surface, a fine border, and common radius with (32px) padding, reducing to (24px) at (700px) and (18px) at (500px). The form container is transparent and square, starting after a fine top rule with (32px) inner top space, then (24px) at (700px); it has no shadow.

### Inputs / Fields

Visible labels sit above fields with a gap (8px). Fields use the active surface, active ink, compact field radius, stronger fine border, and the input type role. Focus changes the border to blue-text and preserves the shared indicator. Textareas resize vertically with minimum height (128px). Keep consent, validation, status, and sending states semantic and visible; errors use the error role.

### Navigation

The home navigation now uses a compact, frameless television masthead, superseding the earlier home-island layout and glass treatment. It sits at the top edge, spans the viewport, and overlays the hero transparently with the cobalt logo and fixed pale links in either appearance. The existing dark field applies after scrolling or while the station menu is open. Redundant compact channel metadata is hidden in the masthead; the full-screen index keeps its numbered destinations. Its inner layout is uncapped and follows the shared fluid page gutters, with minimum height (92px); below (700px), height becomes (80px) with (20px) gutters. Links and controls retain minimum targets (44px). Main links use regular Plex Sans; station-index channel numbers and television labels use Plex Mono. Hover and active links gain a fine underline. The masthead retains the shared dark focus outline and pale halo; the station index uses a sky outline (2px), offset (5px).

The menu opens a full-screen dark station index with large Radio Canada Big section links, numbered channels, direct WhatsApp access, and an optional power-on replay. A geometric (4:3) television test card previews the focused or hovered channel beside the links; it is decorative and hides below (700px). At (1000px), the masthead's inline links yield to the menu control. Opening focuses the active channel, keeps background content inert, and contains keyboard focus in the masthead and index. Escape and the menu control close it and restore control focus; choosing a destination closes it and focuses the destination heading for menu or keyboard navigation.

Channels remain real section anchors in the continuous page. Active links expose `aria-current="location"`, and a polite status announces a selected destination. Enhancement preserves destination hashes and browser history; without JavaScript, the regular links remain visible in flow. System preference sets the initial appearance; explicit light/dark choices persist and apply before content paint.

The user-requested retro-to-new treatment adds finite television transitions: power-on opens from a central point through a horizontal line over (720ms), and section changes use a tuning sweep with channel identification over (460ms). These are navigation feedback, not a new global visual world or a scroll-driven sequence. Reduced motion, forced colors, global pause, and hidden-page state bypass or cancel the effect while completing the requested destination. Direct hash arrivals skip the opening, and the replay control is disabled when motion is unavailable.

### Native Pixel Cursor

The user-requested old-school treatment uses native PNG cursors (32px), shared by the homepage and privacy route when a fine pointer can hover and forced colors are off. The arrow hotspot is (4px, 1px); interactive targets use the pixel hand with hotspot (14px, 1px). Selectable text and editable fields use the matching cobalt/white pixel I-beam with hotspot (16px, 16px). Each URL includes its standard `default` or `pointer` fallback. Coarse pointers and forced-colors mode retain native cursors.

Reading text and editable fields use the retro I-beam PNG with the native `text` cursor as fallback. Disabled controls retain native wait or not-allowed affordances, and busy regions use progress. This specific pixel cursor is allowed; it introduces no JavaScript follower, trails, hidden pointer, or animation-frame work.

## Do's and Don'ts

### Do:

- **Do** use the supplied inseparable LPM vector and approved type roles, preserving fixed cobalt/sky artwork and separate active theme roles.
- **Do** pair expressive headings with readable Plex copy, bounded measures, and open content groups.
- **Do** keep the complete system readable and preserve live content without motion or JavaScript.
- **Do** preserve visible labels, consent, status feedback, keyboard focus, and direct WhatsApp access.
- **Do** label illustrative portfolio work as conceptual until client material is approved for publication.
- **Do** keep common home corners at (8px), fields at (4px), and reading chapters on one theme-aware field.
- **Do** scope the native pixel cursor to fine hover pointers and preserve editing, waiting, disabled, and forced-colors affordances.

### Don't:

- **Don't** restore the retired warm-paper editorial world when extending this identity.
- **Don't** add fake telemetry, arbitrary coordinates, terminal styling, sound, cursor followers, trails, `cursor: none`, or hijacked scrolling.
- **Don't** apply glass to reading or form surfaces.
- **Don't** reintroduce decorative yellow, tilted service cards, or unrelated colored chapters into this approved refinement.
- **Don't** add looping autoplay or unrelated animation sequences beyond the approved scenes above: the approach films, the client story, the Nosotros values, the footer landscape and the finite television transitions.
- **Don't** present concept imagery as approved client projects, results, or testimonials.
- **Don't** promote miniature text inside decorative concept artwork into a reading or control type role.

## Portfolio con recorrido horizontal

La referencia de Trionn elegida por el usuario reemplaza la grilla del portfolio por una banda editorial de paneles de medio viewport: apertura, tres ejemplos conceptuales y cierre. El scroll vertical desplaza los paneles horizontalmente y el tramo final retira la banda hacia la izquierda para revelar Nosotros. Conserva Radio Canada Big, las superficies del tema activo y los azules de LPM. Los proyectos entran con una breve inclinación y se estabilizan para su lectura.

La secuencia usa scroll nativo y posiciones absolutas de progreso para poder invertirse. Los paneles fuera de pantalla quedan fuera del foco. En móvil, pantallas bajas, movimiento reducido, colores forzados o sin JavaScript, se presenta una lista vertical completa. No se copian assets de Trionn. El tercer ejemplo de CRM y automatización se identifica como estudio conceptual. Contrato y revisión en `docs/portfolio-trionn.md`.
