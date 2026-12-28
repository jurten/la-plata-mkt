# Design history

Decisions the site no longer follows, moved out of `DESIGN.md` on 2026-12-28 so that file describes only what exists. The text is as it was written: “current” and “latest” mean the date of each section, and the files it names were removed in the same cleanup unless `DESIGN.md` mentions them. Git keeps the code.

## Circular Gallery on phones and tablets, 2026-11-19

The user supplied React Bits CircularGallery and approved its integration for the complete system at widths up to 1250px. Preserve its shaders, curved open arc, right-to-left travel, drag inertia and snapping; use local textures containing all seven existing text cards in the brand fonts, with the original HTML retained for assistive technology. The user's final correction removes all visible controls, counter and hint. Retain drag and keyboard navigation, native vertical page scrolling, and hidden/offscreen suspension. Fit the full rotated cards at the bottom of the arc, reserve vertical clearance and cap card height at 460px. Reduced motion, forced colours, missing WebGL2 and no JavaScript retain the complete normal-flow cards. Desktop uses the 3D cylinder described below. This supersedes the tablet ellipse experiment. See `docs/system-circular-gallery.md`.

## System scene and desktop cylinder, 2026-11-16 (cylinder 2026-12-20)

Full-width refinement: the system scene now spans the viewport with no outer reading-field gutters, rounded container or divider line. An original irregular SVG boundary, informed by the supplied A24 Backrooms reference, connects the reading field to the fixed dark sky. Its six-second GSAP morph suspends offscreen, on hidden documents, with the orbit's pause state, reduced motion and forced colours. A deterministic static field of 170 blue-white stars (85 on mobile) needs no canvas or continuous rendering. Inner page gutters protect the orbit's cards. The desktop cards ride the cylinder described below.

Desktop cylinder, 2026-12-20: at the user's request the desktop orbit is replaced by a horizontal CSS 3D cylinder, informed by Codrops' On-Scroll 3D Carousel and GreenSock's 3D Carousel. `src/lib/system-cylinder.ts` stands the seven concepts plus an inert, `aria-hidden` second lap (14 slots) on a ring whose radius is 0.74 viewport widths, seen from 7 degrees above. The ring is wider than the screen, so the side cards leave both edges. Cards turned away show an empty plate instead of mirrored text, and depth is shown with brightness rather than opacity so cards stay solid. The orbit line is the ring's track, projected into an SVG on the title's plane.

The title is split around the ring: "El sistema" above and "completo" below, staggered and set large. It sits at the ring's centre depth, so front cards pass before it and back cards behind it; the stage height guarantees the front card never covers it. The ring drifts right to left (one pass of the seven concepts every 40 s), scrolling adds momentum, horizontal drag turns it with inertia, and click or keyboard focus brings a concept to the front. Hovering does not slow it. Reduced motion stops the drift and scroll spin and makes bringing a concept forward instant. The global pause, hidden tab and off-screen state suspend it. No JavaScript and forced colours keep the ordered grid. No dependency is added; the previous Orbit Images engine and its notice were removed.

## Full-screen approach and converging eyes, 2026-11-16

The user approved a scroll-controlled sequence inspired by Codrops' On-Scroll Shape Morph: the communication eye starts large on the left with marketing copy on the right, crosses to the right while its fill and Aa become the technology outline and code symbol, then meets a returning communication eye in the centre. Compression at contact reveals the intact official LPM logo and “Nuestro método”, using the existing connection description. This supersedes the former three service rows for the approach presentation. Preserve the three service lists and contact links as normal-flow disclosures below the scene, followed by the existing capabilities and solution paths.

`ServicesSection.astro`, `approach.css` and `approach.ts` own the scene. One paused GSAP timeline follows absolute ScrollTrigger progress across three viewport heights; native CSS sticky supplies the full-height stage. Reversing, fast scrolling, resizing, stage links, direct hashes and history resolve to consistent poses. The native three-link index gives explicit access to the reading stops. Scene text is excluded from the global SplitText controller. Existing hero exit delegates the scene's reading destinations and tolerates the optical hero's absent alien portrait.

On mobile, the eye and copy stack with shorter horizontal travel. Eye lettering scales with its contour; the final mark also fits viewport height to avoid text overlap on short desktops. Insufficient height, reduced motion, forced colours, pause and no JavaScript use the three original semantic articles in normal flow. Teardown explicitly clears owned animation styles after resizing so static content cannot remain clipped. The scene inherits both reading themes and adds no dependency, rendering loop, image or factual claim. Validation and source attribution are recorded in `docs/approach-scroll.md`.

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

## Generative hero sky, 2026-11-10

The latest user refinement requires only independent stars, with no constellation groups or connecting lines. Density is doubled to 300 blue-white stars on desktop and 128 on mobile; star radii are 60% larger. Each full page reload generates a fresh sky. This supersedes the previous prohibition on starfields and the blank-black background fallback, while the alien itself remains 3D-only. A page-scoped random seed preserves the arrangement through resizing and delayed 3D loading; no stored seed or HTTP-cache invalidation is involved. Three subtle depth layers respond to pointer input through the existing renderer. The cached scene passes through the existing CRT and clear ray. A static 2D version of the same sky remains during loading, reduced motion and graphics failures, and is hidden in forced colors. No new continuous animation loop or dependency is added.

## Native Disclosures

Service summaries reveal the existing service lists with native `details`/`summary`, so they remain usable without JavaScript. A blue-text summary and an (18px) plus icon identify the action; opening rotates the icon (45deg) over (180ms). All-capability and starting-path disclosures use full-width, divided rows with minimum height (76px). Preserve content in the HTML and native keyboard behavior.

## Perspective Scene

The complete semantic journey stays readable in both states. Segmented controls select "Una pieza" or "El sistema" with pressed state; a text action toggles the same choice and a live caption explains it. The whole view is the server-rendered default. With motion allowed, JavaScript starts at one piece, then enables the scene. There is no autoplay loop or scroll takeover.

Clipping and orbit transform transition over (1000ms) with `cubic-bezier(.16, 1, .3, 1)`; orbit opacity and node color use (600ms). Desktop attention widens horizontally; the vertical mobile journey changes the aperture direction and removes the orbit. No JavaScript and reduced motion show the complete static journey. A change to reduced motion restores the whole view. The 3D alien below is the additional user-requested motion treatment.

## 3D Alien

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

## Overview with the alien opening, 2026-11-09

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

## Centered optical hero, first version, 2026-11-16

The user's latest direction removes the alien from the homepage and replaces its headline and composition with a Monopo London inspired opening. This supersedes all historical alien, CRT, cursor and sky requirements for the hero below. Keep the existing logo, reading sections, contact paths and silhouette scroll exit. The opening now uses a centered three-line Spanish statement, a single WhatsApp action and small supporting text along the bottom. A custom two-dimensional WebGL color field blends cobalt, cool blue and deep navy with flowing noise, grain and faint stars; no model or 3D scene is loaded on the homepage. The old alien study route is historical.

## The hero pointer lens, 2026-11-16

A 230px pointer lens magnifies the color field, separates RGB channels and reveals a second Spanish phrase through a circular text mask. Hide the native cursor only while the lens is active on a fine pointer; controls restore their ordinary pointer. Touch and keyboard visitors use the explicit “Otra perspectiva” toggle to read the complete second phrase. Reduced motion renders a static field and preserves both ways to read the message; offscreen and hidden-page states suspend drawing. Missing WebGL retains the CSS background, live text, toggle and links. No JavaScript retains the main statement and contact action. `AtmosphereHero.astro`, `atmosphere-hero.css` and `atmosphere-hero.ts` own this opening.

## Smooth approach and idle playback, 2026-11-16

The user's latest approach refinement adds a 480ms eased catch-up to native scroll, softer eye convergence and logo arrival, and short opacity/vertical text transitions in place of full-article rectangular masks. Optical artwork stays transparent CSS geometry clipped to its own contour, and the official SVG remains intact; no rectangular raster background or blur is added. Approach headings omit final periods.

A restrained pause/countdown control sits at the upper right of the scene. Six seconds without scrolling advances to the next reading stop over 2.8 seconds, waits again for technology, and finishes at “Nuestro método” without looping or leaving the section. Native scene links travel over 1.6 seconds. Scroll, touch, pointer and keyboard input interrupt playback and restart the timer. Focused reading links, an open menu/inert main, hidden document and offscreen scene suspend it. Static accessibility fallbacks hide the timer. Existing GSAP owns the finite countdown and easing; teardown removes all component-owned work. Initial fragment arrival waits for load/fonts independently of resize refreshes. See `docs/approach-scroll.md` and `tests/e2e/approach-playback.spec.ts`.

## The signature eye, 2026-11-09

The signature eye uses unequal elliptical corners (78% 18% 78% 18%) and slight rotation. The three service marks express communication, technology, and their union within this same optical vocabulary. An elliptical clipping field expands the perspective scene. The irregular clearing ray remains an authored signature, not a shape for ordinary interface containers.

## Drag cursors for the system orbit, 2026-11-19

The orbit advertises dragging on hover with the open pixel palm `retro-grab.png` (editable SVG source, 32px, hotspot 16/16). Pressing closes it immediately via `:active`; active dragging retains the closed palm through pointer capture. Release restores the open palm. Both assets follow the existing cobalt/white/dark pixel style and apply only to fine hover pointers outside forced colours.

While the system orbit is actively dragged, `retro-grabbing.png` uses a closed 32px pixel hand with a (16px, 16px) hotspot, matching the existing blue/white fill and dark outline. `retro-grabbing.svg` is its editable source. The cursor applies to the stage and all descendants during pointer capture, then restores the normal cursor on release/cancellation. Touch and forced-colours modes keep the native grabbing fallback.
