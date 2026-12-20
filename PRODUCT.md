# La Plata Marketing

<!-- impeccable:product-schema 1 -->

## Platform

web

## Product Purpose

Present La Plata Marketing to prospective clients in Argentina and make starting a WhatsApp conversation the primary visitor outcome.

## Users

Confirmed market: Argentina.

Existing website audience: professionals, established businesses, service companies, and SMEs. This is repository evidence, retained as current information rather than a newly confirmed audience segmentation.

## Positioning

The user confirmed three pillars on 2026-10-29:

1. Communication and marketing.
2. Technology.
3. The combination of the first two.

The third pillar must explain the connected offering; it must not be presented as an unrelated list of tools.

## Operating Context

- The original continuous bilingual landing remains intact at `/` and `/en/`. The user explicitly corrected the scope: only add the new URLs, without changing the landing's content, layout, sections, menu presentation or animations. Its existing navigation/footer links may point to the new pages. Preserve all original section fragments on the landing.
- Additional independent pages are `/trabajos/`, `/nosotros/`, `/contacto/` and `/privacidad/`, paired with `/en/work/`, `/en/about/`, `/en/contact/` and `/en/privacy/`. Their content and scene styles stay isolated from the landing. At the user's subsequent request, all pages share the original landing navbar through TelevisionNavigation.astro, including its four destinations, language selector, eye indicator, sticky behavior and mobile television menu. Interior pages use its opaque background and route-based active state; Enfoque returns to the landing section in the current language.
- WhatsApp and direct email remain available throughout. Contact includes the form using the existing API, Turnstile and Resend, with company and phone optional. Demo delivery must never claim that an email was sent. The working method remains on the original landing and is also available in About; no FAQ is restored.
- Existing implementation: Astro, TypeScript, original CSS, Fontsource, Cloudflare Workers, Turnstile, and Resend.
- Preserve working contact handling and publication controls during a visual redesign.
- On 2026-12-20 the user approved a pilot program to earn real, publishable results before any results guarantee. `/piloto/` and `/en/pilot/` offer limited places, a 90-day engagement at a pilot price and a process guarantee (measurement and first campaign live in 14 days or the first month is free). The page states that no client results are published yet. A results guarantee ("+X% in Y time or your money back") needs measured pilot data and written client consent first. The landing is not linked to the pilot without explicit authorization.

## Capabilities and Constraints

Existing public information includes websites, landing pages, ecommerce, maintenance, Meta Ads, measurement, optimization, CRM, automations, integrations, booking tools, consulting, commercial systems, and process design.

The current information must be preserved. Reorganizing information into the three pillars is authorized; new factual claims or material rewrites are not implicitly approved.

## Brand Commitments

- Use the official LPM logo and typography supplied in the November 2026 brand files. This latest logo/type-only update supersedes the previous L/ mark and Bricolage headings; preserve the core cobalt/sky colors and established blue extraterrestrial world.
- Preserve existing information.
- Communicate creativity, confidence, and originality.
- Latest direction: blue, alien, mysterious, visually striking; an extraterrestrial perspective expresses a different way of understanding client problems. This explicitly replaces the prior predominantly light editorial preference.
- The supplied blue alien image is a mood reference. Use original authored imagery, an immediately recognizable extraterrestrial presence, and the existing cobalt as a core color.
- Keep precise typography, restrained functional glass, and readable content; the opening can be a fixed dark brand field in either appearance.
- The user supplied DMCG, Mobbin, Pear, and Mac Moss Studio as references.
- One purposeful signature interaction, with restrained transitions elsewhere. An expanded perspective should communicate the connection between the three pillars.
- Use the existing approach and method as the basis for About.
- The 2026-11-09 refinement preserves the blue 3D alien, hero CRT interference, neon clearing ray, native retro cursor, and television channel menu. The user rejected a redesign that removed that identity. Zentry informs hierarchy and restraint within the established world; it does not authorize replacing the brand or adding commercial claims.
- The subsequent supplied-brand update is limited to logo and typefaces. The LPM initials and inclined outline form one exact drawing; use the guide-extracted vector and supplied profile image. Radio Canada Big Bold is the heading voice, IBM Plex Sans supports reading, IBM Plex Mono carries the descriptor and labels/data, and Newsreader Italic provides editorial emphasis. Preserve layout, transparent initial navigation, colors, content, alien/CRT effects, and behavior.

## Evidence on Hand

- Existing information: `src/pages/index.astro` and `src/pages/privacidad.astro`.
- Existing brand palette: `src/styles/global.css` and `src/lib/themes.ts`.
- Current brand sources: supplied `LPM_Guia_de_marca.html`, `LPM_Iconografia.xlsx`, and `LPM_Foto_de_perfil.png`; canonical vector `public/brand/lpm-logo.svg`, unchanged profile image `public/brand/lpm-profile.png`, and shared `src/components/BrandLogo.astro`.
- Existing conceptual case information: `src/lib/case-studies.ts`.
- The user confirmed there is no approved portfolio material available for publication. Do not treat named cases, client identities, results, or testimonials as approved.
- Repository captures in `artifacts/` are historical visual evidence, not verification of the current live site.

## Product Principles

- Make the three pillars and their relationship easy to understand.
- Give visitors a direct path to WhatsApp without requiring a form.
- Ground every public claim in existing information or explicit approval.
- Present conceptual work as conceptual work.
- Maintain the same identity and level of care across the complete experience.

## Open Decisions

- No deadline was supplied.
- No new team biography, credentials, photographs, or approved client evidence was supplied.
- On 2026-11-19 the user requested a complete English version and an ESP / ENG language selector with flags in place of the light/dark control. Language links preserve the current section and have native no-JavaScript fallbacks.
- The public appearance switch is removed. Preserve saved appearance and system-preference rendering, the approved palettes, and the fixed cobalt opening.
