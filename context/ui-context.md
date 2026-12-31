# UI Context

## Visual Thesis

Termospec should look like a modern industrial engineering company: technical, precise, confident, and premium. The design should avoid generic SaaS styling and generic HVAC stock-template patterns.

The visual language should combine:

- deep technical navy surfaces
- brand red (`#DF0210`) accents
- white space for clarity
- strong typography
- structured industrial layouts
- subtle motion, not playful animation
- product/service visibility directly in navigation

## Theme

Primary direction: light content sections with dark technical hero/feature surfaces.  
The site is not dark-only, but the deep brand color should anchor key sections.

## Brand Colors

Source: the client-approved October 2026 homepage PSD. Tokens live in `app/assets/css/main.css` (`@theme`) and replace the earlier burgundy/violet palette across the whole site.

| Role | Token | Value |
| --- | --- | --- |
| Brand red (CTA, accents, icons) | `brand` | `#DF0210` |
| Deep navy surfaces / ink | `ink` | `#0A1847` |
| Darker navy (footer utility cards, map) | `ink-deep` | `#000B3B` |
| Heading navy | `heading` | `#101844` |
| Secondary text | `muted` | `#424971` |
| Page surface | `surface` | `#F6F7F8` |
| Form fields | `field` | `#F3F3F3` |
| Header utility chips | `chip` | `#EBEBEB` |
| Logo placeholders | `placeholder` | `#E2E2E2` |
| Dividers | `line` | `#DEE2F4` |
| Signal yellow (legacy, no longer used on the homepage/footer) | `signal` | `#F9CD34` |

## Tailwind Token Usage

Use token-based utilities only after mapping them in Tailwind v4.

Recommended names:

- `bg-page`
- `bg-soft`
- `bg-deep`
- `bg-deep-elevated`
- `text-primary`
- `text-secondary`
- `text-muted`
- `text-inverse`
- `text-brand`
- `bg-brand`
- `border-subtle`
- `border-inverse`
- `bg-accent-soft`

Do not use random raw classes like `text-zinc-700`, `bg-slate-950`, `from-purple-900`, or hardcoded hex values inside components.

Nuxt UI's `primary` colour is the brand red: `app/app.config.ts` sets `ui.colors.primary: "brand"` and `main.css` derives the `--color-brand-50…950` shades from `--color-brand` in an `@theme static` block (500 = `#DF0210`). Nuxt UI's `neutral` is still its default slate. Nuxt UI also registers semantic utilities (`text-muted`, `text-dimmed`, `bg-muted`, `border-muted`, `text-default`…) that take precedence over same-named `--color-*` tokens; `text-muted` is re-pointed to `--color-muted` with `@theme inline { --text-color-muted: … }` in `main.css`. Do not name new colour tokens after Nuxt UI semantic utilities, and do not fix such clashes with `:root` variable overrides (the cascade-layer order changes after client navigation).

## Typography

Host Grotesk (variable weights 300–800, self-hosted through `@nuxt/fonts`) is the single family for UI, body and headings, replacing DM Sans per the PSD. Homepage type is specified against the 1920 px artboard and scales with viewport through `clamp(…, vw, …)`; shared helpers `.design-shell` (111 rem max, `--design-gutter` ≈ 73 px at 1920), `.design-heading`, `.design-lead`, `.design-subheading`, `.design-body` and `.design-button` (pill CTA) live in `main.css`. Pages and sections open directly with their heading: the PSD labels above headings (red rule + uppercase tracked text) were removed on every page (owner decision, 2026-12-21). Do not reintroduce them.

Type scale (owner decision, 2026-12-22). Every page text uses one of these sizes; do not write `text-[clamp(…)]` or `text-sm`/`text-base`/`text-lg` in page components. The utilities set only the size, the `.design-*` helpers add colour, weight and line height.

| Class | px at 1440 / 1920 | Use |
| --- | --- | --- |
| `text-xs` | 12 / 12 | language switch, badges |
| `type-small` | 15.2 / 16.8 | labels, captions, pills, footer links |
| `type-body`, `.design-body`, `.design-button` | 18.2 / 20.8 | copy, lists, navigation, every button |
| `type-lead`, `.design-lead` | 20.4 / 23.6 | intros, small card titles |
| `type-subheading`, `.design-subheading` | 24 / 27.5 | headings inside a section |
| `type-subtitle` | 33 / 38 | panel titles, timeline years, catalogue family |
| `type-title` | 44 / 52 | page titles outside the homepage (client request, 2026-12-23), service names, large card titles |
| `.design-heading` | 58 / 70 | homepage section headings |
| hero title | 53–61 / 58–74 (follows the window height) | homepage slides only |

Text has to react to the browser zoom (client request, 2026-12-29). A size in `vw` alone cancels it, so every step is `clamp(min rem, fixed px + vw, max rem)` with about half of the size in the fixed part; `tests/text-zoom.test.ts` checks this.

Slide titles and page titles are in capitals (class `uppercase`; content files keep normal spelling) and headings have no full stop at the end (client request, 2026-12-29). Section headings inside a page stay in sentence case.

Exceptions with fixed Tailwind sizes: the search dialog, the display-settings panel and Studio tools.

No divider lines on the pages (owner decision, 2026-12-22): lists, cards, the footer and menus are separated by white space. What remains is the rule above the hero facts (client's PSD), the timeline axis on `/o-firmie`, the category separators in the red catalogue index and the search dialog.

Cross-browser rules (client report of text shifting between Edge and Chrome): the page scrollbar has a fixed styled width (12 px `::-webkit-scrollbar` in Chromium/Safari, `scrollbar-width: thin` in Firefox) so every browser gets the same content width; do not add `scrollbar-width`/`scrollbar-color` for Chromium, as that switches the styled bar off. Do not set `text-rendering: geometricPrecision` (it changes glyph widths per engine). Text whose font size depends on the window height (`svh`) must get its width in `em`, as the hero title does (`lg:max-w-[11.5em]`), so line breaks do not depend on the browser's toolbar height.

Polish text rules: one-letter words stay with the next word, `–` is the only dash, and quotation marks are `„…”`. Content from Studio gets non-breaking spaces at render time from `withPolishTypography` (`app/utils/typography.ts`), so never put them in `content/`; copy written directly in a template uses `&nbsp;`.

Typography direction:

- Big, confident headings.
- Short paragraphs.
- Technical labels in uppercase only when useful; no labels above headings.
- Avoid long, dense homepage paragraphs.
- Use Polish copy by default.

## Layout Principles

- Full-width sections with controlled inner max-width.
- Use clear vertical rhythm: large section padding, not cramped blocks.
- Industrial content should feel ordered: grids, split layouts, specification blocks, process rows.
- Cards are acceptable, but avoid over-carded SaaS grids.
- Use strong hierarchy: headline → short explanation → technical/product categories → CTA.
- Keep product/service pages scannable.

## Owner Style Direction

The owner prefers a more editorial, image-led industrial layout over oversized marketing claim sections.

Use this direction when changing company/about pages:

- Avoid empty split sections where one side contains a huge headline and the other side contains long body copy.
- Avoid oversized poster-style H2 blocks such as the current `/o-nas` "Pozycja lidera..." section unless the owner explicitly asks for that treatment.
- Prefer wide industrial imagery, strong grid rhythm, calm typography, and content that feels placed into a composed page rather than a generic landing-page section.
- Let facts, photos, spacing, and sequence carry credibility. Do not rely on massive text scale alone.
- Keep page sections connected visually to the surrounding page, especially when the owner has already designed adjacent sections manually.

## Product Catalogue Direction

The product catalogue should be a functional B2B technical catalogue, not a landing-page hero, app dashboard, documentation template, or e-commerce listing.

Current navigation and sheet layout (index: owner-approved variant A, 2026-11-16; content: owner-approved layout of 2026-12-21, made for the first real product descriptions; supersedes conflicting older bullets in this file):

- The `/produkty` index (`ProductCatalogueIndex` with `links-to-pages`) has the same category → family → model levels as the product mega-menu (owner request, 2026-12-31; until then it stopped at families). Families and categories without families are links to their own addresses (`ProductCatalogueIndexBranch`); the arrow beside the name shows their models without leaving the page, and opening the page shows them too. Models are links to the page of their family (`#<model>`), and the chosen one is marked in the index and in the list. Branches without models have no arrow. Opening a category with families (`Agregaty chłodnicze`, `Parowniki`) also shows its page: name, render of the first family, `Rodziny produktów` as pill links and the full category description. In the mega-menu the names of categories and families change its preview instead of opening a page.
- The content opens with one header: linked breadcrumbs for families (`Produkty › category`), the family (or category) name as the `h1` of its page (`h2` on `/produkty`), one red `wyślij zapytanie` button and the family/category render on the right. This is the only inquiry button above the product sheet; below `lg` it is hidden, because the sticky bar has it.
- No divider lines anywhere in the catalogue content (owner feedback, 2026-12-21): sections, parameters and lists are organised by white space and one shared axis. `ProductCatalogueSection` puts the section title in a `13rem` left column and the content on the right (stacked in narrow containers); the authored sheet follows the same axis. Technical-data tables use alternate `surface` rows.
- Order below the header: `Najważniejsze parametry` (label/value list from `specs`), models, `Opis` (client copy, max `72ch`) with the parent category text collapsed under it (`O kategorii: …`), then the authored model sheet. Sections without data are omitted.
- `ProductCatalogueModels` lists every model as a pill under a counted title (`11 modeli w tej rodzinie`). Only models with an authored sheet (`hasProductContent` in `app/utils/product-catalogue.ts`) are buttons (navy, `– zobacz kartę ↓`) that scroll to the sheet; the others are plain text with one shared note about getting the parameters by inquiry, and become buttons once their record is filled in. Since 2026-12-22 no model has a sheet (owner decision). A menu or search link to a model without a sheet outlines its pill in red. Descriptive entries are a red-dash list titled `Zakres oferty` when there are no models. Do not invent parameters to fill gaps.
- Authored sheets use `.design-subheading` section titles, `text-heading`/`text-muted` copy, a smaller model title than the family name, and end with a navy `Zapytaj o <model>` inquiry block.
- Below `lg` the index is hidden behind a full-width red `Wybierz produkt` button showing the current family; it opens the index in place and closes after a family or category is chosen, scrolling to the content.

- `/produkty` opens with a low page heading (`h1` `Katalog produktów`, tighter than `PageIntro`; owner decision, 2026-12-21, for consistency with the other subpages), followed directly by the catalogue workspace. Do not add a hero, live counters, catalogue stats panel, or marketing preface above the index/content grid.
- Treat `/produkty` as one complete catalogue surface: a narrow technical left-side product index from the `sm` breakpoint, local search, expandable category controls, product/family quick navigation, full product-family sheets, service/support scope, and related realization context.
- Below `lg`, one bar (`ProductCatalogueBar`) stays under the header while the catalogue scrolls (owner request, 2026-12-23): the red `Wybierz produkt` selector with the open family lies on a navy tray whose lower edge is the `wyślij zapytanie` link, so both read as one shape (owner request). The index opens from the bar over the dimmed content at any scroll position and closes after a choice, a tap outside or Escape; it must not become a cramped app-style sidebar. The bar height is `--catalogue-bar`, which the `scroll-mt-*` of the catalogue content uses.
- Product-family entries should use the available page width to show a business-readable product overview, product media, parameters, applications, features, components, service/support scope, source-based technical descriptions, and related realizations without sending users to product detail routes.
- The left panel should feel like a classic industrial product index: approximately `18rem` wide, thin separators, sentence-case semibold main labels (`0.95rem`; nested families and models `text-sm` medium), visible local search, a restrained burgundy active category, and one expanded nested list showing the families or models that belong to that category.
- Category rows use the existing Nuxt UI `UCollapsible` primitive for a restrained height reveal and chevron rotation. Opening a category only reveals its nested index; it must not scroll the page, and scroll-linked catalogue activity must not automatically open or close the user's chosen index section.
- Nested index items (families and models on `/produkty`, models in the mega-menu) navigate directly to the matching family or model in the catalogue content; avoid counts, badges, decorative marks, and extra explanatory copy in this navigation.
- The left catalogue index starts directly with local search; do not add a separate dark title strip above it.
- Product entries must not show e-commerce language or purchase-style CTAs such as "kup teraz". Inquiry links (`zapytaj o <model>`, `wyślij zapytanie`) read as technical inquiry support and lead to `/#kontakt`.
- Keep the catalogue aligned with the current homepage direction: white industrial surfaces, burgundy technical accents, strong product and realization imagery where available, no divider lines in the content (white space and alignment instead), restrained typography, square geometry, and no box shadows.
- If final product photography or product-specific realization data is missing, do not invent named case studies. Use existing product media and visible realization materials, and keep final verification as an open question in `progress-tracker.md`.

## Border Radius

One scale for the whole site (owner decision, 2026-12-22), defined in `app/assets/css/main.css`. Do not write radii by hand (`rounded-[…]`, `rounded-2xl`).

| Class | Value | At 1520 px | Use |
| --- | --- | --- | --- |
| `rounded-card` | `clamp(1.5rem, 2.6vw, 3.1rem)` | 40 px | Large cards, panels, menu panels, photos |
| `rounded-box` | card × 0.618 | 24 px | Small cards, boxes inside cards, mobile menu rows |
| `rounded-detail` | card × 0.382 | 15 px | Small elements: search results, table rows, segmented control |
| `rounded-full` | height / 2 | – | Buttons, chips, badges, the header bar |
| `rounded-nested-<n>` | card − `n` spacing steps, at least `detail` | – | An element in the corner of a `rounded-card` with padding `p-<n>` |

- Nesting rule: inner radius = outer radius − gap, so both arcs share one centre. It applies only when the gap is smaller than the outer radius; otherwise use the scale. The header bar is a pill for the same reason: 22 px button + 14 px gap = 36 px, half of its height.
- The headquarters composite uses `.headquarters-cutout`: the file has square photo corners and the mask rounds them with the card radius at every width. A different photo chosen in Studio gets `rounded-card`.

## Buttons

Button and call-to-action labels start with a lowercase letter on every page (`zobacz produkty`, `wyślij zapytanie`, `zapytaj o TS-150`), as in the homepage PSD.

Primary button:

- brand red background
- white text
- subtle hover darkening or lift
- used for contact / key CTA

Secondary button:

- white or transparent on dark sections
- border based on context
- never generic gray if token is available

Avoid outline buttons that look unfinished. Secondary actions should still feel intentional.

## Navigation

Navigation is critical.

The owner-confirmed `koncesja` link ends the list of page links after `kontakt` on desktop and mobile. Search, locale, funding and accessibility remain utility controls. The `/koncesja` content area stays visually empty until the owner supplies content.

### Desktop

- Top navbar with logo, primary links, and CTA.
- Use a mega menu for products/solutions.
- Mega menu must show visible product/service groups, not only text links.
- Recommended groups:
  - Rozwiązania dla kopalń i tuneli
  - Chłodzenie / wentylacja / klimatyzacja przemysłowa
  - Serwis i modernizacja
  - Pompy ciepła / HVAC, only if confirmed as current offer
- Mega menu should have:
  - category title
  - short description
  - 2–5 links per group
  - highlighted CTA/contact block

Current product mega menu implementation:

- The global header keeps the client-requested floating rounded format (not the PSD's full-width bar): a white `rounded-full` bar with a soft shadow, inset by `--site-header-gap` from the top and aligned to `.design-shell`. Inside it uses the new styles: vector logo `/images/brand/termospec-logo.svg`, bold capitalised navy links with red active/hover state, and grey utility chips for search, PL/EN, accessibility (navy when open) and the EU funding mark. Mega-menu panels open below it on the same axis. Mobile uses the same floating rounded bar (`rounded-[1.5rem]`). `--site-header-height` = gap + bar height and drives hero centring, page top offsets, anchor scroll margins and the sticky catalogue index.
- Desktop product and service controls open a separate rounded white panel below the bar. The product panel mirrors the catalogue: a burgundy searchable accordion index on the left and the selected family/category render with model label and a catalogue link on the right. Its height is capped at `min(42rem, 100dvh - 7.25rem)`; the index scrolls independently and the image fits the remaining preview height. Categories containing models directly use the same hierarchy as grouped series: a dark group heading followed by compact, light model links in a wrapping row; service shortcuts remain sourced from `data/services.ts`.
- The accessibility-settings control is part of the desktop navigation action cluster directly after the PL/EN switch. It uses the same warm neutral circular treatment and 44 px height as search and language controls; there is no separate floating accessibility button outside the navigation.
- The accessibility control opens a compact panel aligned under the navigation bar rather than a separate page or floating widget. It is a white `rounded-card` panel without divider lines: three text-size tiles (`Zwykły`, `Większy`, `Największy`), then one full-width switch tile per setting (`Wysoki kontrast`, `Podkreślone linki`, `Większe odstępy w tekście`, `Mniej ruchu`) with a one-line explanation, and a reset button. The whole tile is the click target.
- The desktop service mega-menu renders the five confirmed service categories as five equal numbered surface tiles (red number, bold label, red arrow; hover turns navy). `Serwis 24/7` appears only once in that list; there is no separate emergency-service aside duplicating it.
- Simple content pages (`/dofinansowania`, `/rodo`) open with the shared `PageIntro` (`type-title` title + optional lead) on the surface background, followed by one white rounded content card with `.design-body` copy, red-dash bullets and numbered clauses without divider lines. On `/dofinansowania` the amounts and dates sit in a `surface` box beside the introduction, and the description runs in two columns from `lg` up. `/koncesja` intentionally stays visually empty (owner decision) with only the header offset.
- `/o-firmie` uses the same PSD system on one continuous surface background with white cards (no white section bands; owner decision, 2026-12-22), with `type-title` headings, numbered navy/white value cards, red-year timeline on a thin axis); no beige surfaces remain.
- `/uslugi` uses the homepage PSD system on one continuous surface background, like `/o-firmie`: intro with the `Usługi` heading/lead and five numbered white index cards (`Serwis 24/7` navy), then every service in the same frame (`ServiceSection`): name, intro and `wyślij zapytanie` on the left with a photo of equal height on the right, one wide white scope card with a three-column list (`ServiceScope`), and supporting texts side by side without cards (`ServiceDetails`). Exceptions: `Serwis 24/7` is a navy card with the phone box at the top instead of a photo; `Obróbka metali` lists its processes in one row and its machines as expandable `<details>` cards, the first one open (`ServiceMachines`); `Usługi spawalnicze` stays short and has no photo until the client supplies one. The page closes with a navy contact panel. The red `Serwis 24/7` phone box is the shared `ServiceHotline` component (also used on the homepage).
- Below `xl`, the header collapses to a rounded white logo bar with circular search (the same magnifier icon as the desktop search chip) and menu controls. The open state is a deep-navy full-screen panel opening with the white vector logo (`/images/brand/termospec-logo-white.svg`, as in the footer), large primary navigation, compact product/service accordions, the 24-hour service number, locale controls, and the EU funding mark in its original colours on a white plaque (never recoloured with filters).

- Desktop navigation follows the confirmed order `O firmie`, `Produkty`, `Usługi`, `Kontakt`, `Szukaj`; `Aktualności` is removed and the logo remains the home link.
- `Produkty` and `Usługi` use Nuxt UI `UNavigationMenu` for hover/focus trigger and viewport behavior.
- `ProductMegaMenu` reuses `ProductCatalogueIndex` from `/produkty`, including its search and category → family → model hierarchy sourced from Studio-editable `content/catalogue.yml`. Category/family/model selection updates the compact preview without navigating; its link opens the selected catalogue hash. Use the same verified family/category render as the catalogue and omit absent artwork. Editorial future-development notes stay hidden. Arrow Down on the desktop product link focuses the menu search.
- Main categories and uppercase subcategories have optional render slots. Do not show invented image placeholders while final client renders are unavailable.
- `ServiceMegaMenu` lists the five confirmed service categories and links them to anchored sections on `/uslugi`.
- The desktop service mega menu highlights `Serwis 24/7` with a navy tile (red on hover) and white text. Its visible gap below the navigation bar is implemented as padding inside the active hover region, so moving the pointer from the bar to the service or product panel does not close the menu. `Produkty` and `Usługi` are real route links while retaining hover/focus panel opening.
- Global search uses the existing Nuxt UI/Nuxt Content search dialog from the compact search pill on desktop and the circular search control on mobile.
- Search results are organized as explicit `Oferta`, `Firma`, `Kontakt i dokumenty`, and query-only `Strony i treści` groups. The shared Nuxt UI command palette uses visible group labels and dividers; do not restore the previous unlabelled flat stream of navigation documents. Below `sm`, a content result stacks its breadcrumb (small, one line), title (up to two lines) and matched text (one line), so long breadcrumbs cannot hide the title; desktop keeps the single-line row. Matches are highlighted in the brand red through Nuxt UI `primary`.
- Below the `xl` breakpoint, the desktop header is replaced by a compact rounded logo/search/menu bar and a full-screen navigation panel.

### Mobile

- Use the implemented full-screen off-canvas menu from `SiteHeader`: main navigation on the left/full width and a secondary utility column on tablets.
- Keep the confirmed order `O firmie`, `Produkty`, `Usługi`, `Kontakt`, `Szukaj`; do not restore `Aktualności`.
- `Produkty` expands to the complete hierarchy from `data/navigation.ts` and includes a direct `pełny katalog` link.
- `Usługi` expands to the five confirmed categories and includes a direct `/uslugi` index link.
- Search is the final main-menu row. On desktop, languages and the mandatory EU funding mark sit in the utility area; on mobile, funding, languages, and the offer CTA remain in the menu utility area.
- Lock background scroll and remove the underlying page from keyboard interaction while the menu is open.

## Footer

- Deep-navy `SiteFooter` from the PSD: white vector logo, positioning paragraph, contact lines, registry line (`KRS • NIP • REGON • Kapitał zakładowy`, wrapping only between entries); `Firma` and `Informacje` link columns (only existing pages: `Informacje` = `dofinansowania`, `koncesja`, `RODO`) with white bold uppercase headings, `tracking-tight` and without a red dash (one shared `labelClass` with the utility cards); a red `Porozmawiajmy o Twoim projekcie` card with the service photo and navy `wyślij zapytanie` button; two darker `Kariera` / `Serwis 24/7` utility cards (`Zgłoś awarię` dials the service hotline); rule and copyright with the current year. The previous yellow footer and certificate pills are retired.

## Contact Section

- `HomeContactForm`: navy rounded panel (heading, lead, `Adres`/`Kontakt` columns, red `Serwis 24/7` phone box anchored to the bottom; the two columns stack between `lg` and `xl`, phone numbers never break and a fax extension may wrap) beside a white rounded `Napisz do nas` card: topic pills as mailto links (`bg-field`, ink text, navy on hover), red `napisz e-mail` and light `zadzwoń` pill buttons, the e-mail address with a red `skopiuj adres` text button (Clipboard API with a selection fallback, polite live region), the reply-time note, and a click-to-load map panel (`bg-ink-deep`, address with a red pin, white `pokaż mapę` and outlined `otwórz w Mapach Google` buttons).

## Error Page

- `app/error.vue`: no header or footer; the navy wordmark top left, then one white rounded card on the light surface with a red uppercase eyebrow (`Błąd 404`), `type-title` title, `design-lead` text, a red primary pill (`strona główna →`) and light `bg-field` pills for catalogue, services and contact, and a line with office phone, red 24/7 number and e-mail (44 px touch targets).

## Homepage Sections

- Order: hero → scope (surface) → realizations (white) → contact (surface) → partners (white) → footer. Each section opens with a three-line `.design-heading` on the left 58 % and a bottom-aligned `.design-lead` on the right.
- Scope cards are equal white cards with red numbers, red masked PSD icons (`/images/home/ikona-*.png`), red-dash lists and red pill actions; no card is colour-emphasised. The headquarters image is the PSD roof-cutout composite as one static transparent WebP — this supersedes the earlier owner request to drop the cutout, because the client's new design reintroduces it.
- The yellow scope/partners background motif and the deep-navy partners panel are retired.

## Imagery

- Prefer real industrial photos, machines, installations, tunnels, mines, engineering details.
- Avoid generic smiling business stock photos.
- If real photos are low quality, use them selectively and support them with strong layout/typography.
- Do not overuse decorative gradients.
- Homepage hero media is art-directed per breakpoint: each slide defines a desktop and mobile source plus its focal position in Studio-editable `content/home.yml`, and `HomeHero` selects them through `<picture>`. Keep headings, descriptions, CTAs, and explanatory labels in HTML rather than baking them into hero images, except for the explicitly supplied full-frame machining artwork.
- The homepage hero follows the PSD: full-screen pre-darkened banners with copy placed directly on the image (no glass column), red/outline pill CTAs, a fact row under a white rule and a navy carousel capsule. On desktop the copy block is vertically centred in the visible area below the fixed header (`--site-header-height` + equal `--hero-gap` above and below), and titles are sized/wide enough to stay within three lines. Superseded description: the homepage hero used the approved full-screen photographic carousel with a glass content band. On desktop, the active image fills the viewport while a deep-ink translucent, blurred column occupies the left `42%` at full height; the image remains subtly visible beneath the column and clearly visible beside it. The column contains the authored caption, DM Sans title, lead, two actions and three existing company facts. On mobile, the same glass surface becomes a lower panel so the photograph retains a clear upper reveal. A compact deep-ink carousel capsule stays at the lower-right edge with direct numbered selectors, autoplay progress and previous/next controls. The explicit machining artwork remains a text-free full-frame exception. The existing global navigation must not be restyled or rebuilt as part of this hero composition.

## Motion

Motion should be subtle:

- navbar/mega menu reveal
- section entrance
- image parallax only if smooth and restrained
- no bouncy or playful animation
- no excessive animated background effects

## Accessibility

- High contrast between text and backgrounds. Informational text must reach 4.5:1: on light surfaces use `text-heading`, `text-ink` or `text-muted` (never `text-ink/<60` opacities); on navy use `text-white` down to `text-white/55`; on the brand-red catalogue index every label is full white (selection is shown by the background tint and `aria-current`). Red text on navy is for decoration (dashes, arrows) only. Disabled controls are exempt and are marked `disabled`.
- Touch targets are at least 44 px below `xl` (footer and contact links, catalogue index rows below `lg`, hero carousel controls, form topic pills, locale buttons in the mobile menu, logo links). Desktop-only pointer targets may stay smaller (header PL/EN chip).
- Form fields show a full brand-red ring on focus.
- Buttons and links must be keyboard accessible.
- Do not communicate state using color alone.
- Accessibility panel settings are attributes on `<html>` (`data-accessibility-text-size`, `-contrast`, `-links`, `-spacing`, `-motion`); their rules are together in `main.css`, outside the cascade layers so that they win over utilities.
- Text size: body text grows by 20% / 40%, headings (2rem and up) by 10% / 20%. `postcss/text-scale.mjs` multiplies every `rem`/`px`/`vw`/`cqw` font size at build time, so new text needs no extra work. Do not set `font-size` in inline styles; it would not scale. Avoid `whitespace-nowrap` on long text and fixed heights on text containers.
- With enlarged text the header switches to the compact bar and full-screen menu below 94rem (`Większy`) or 112.5rem (`Największy`), using `data-header-layout`.
- High contrast: black on white, black instead of navy, darker red `#B0000C`, 2 px frames on cards and chips, darkened hero photos. Aim for 7:1; the active row of the red catalogue index is the known exception (6.1:1).
- Use semantic headings and landmarks.
- The PL/EN switch (`SiteLanguageSwitcher`) shows the open language as a filled chip and the other one as a link with its own `lang`/`hreflang`; it keeps the size of the earlier placeholder.
- English labels in the desktop bar must stay as short as they are: at 1024 and 1280 px there are only about 10 px to spare, which is why the link reads `About`, not `About us`.

## Product Catalogue Current Decision

`/produkty` must not start with a hero, compact intro, intro poster, stats panel, counters panel, or marketing section.

The catalogue begins below the fixed header as a contained technical workspace aligned with the site's other sections:

- use the shared `.design-shell` width and gutters (same axis as the homepage); the sticky index offset follows `--site-header-height`,
- split the workspace into two visually separate rounded panels,
- render the left catalogue navigation on the Termospec brand-red surface with white text,
- render the flexible right catalogue content panel on white,
- keep the navigation sticky on desktop and stack both panels on smaller screens.

Desktop layout:

- `clamp(18rem, 19vw, 23rem)` catalogue index panel,
- flexible confirmed category-taxonomy panel,
- controlled active state in the left nine-category index,
- a `clamp(1.25rem, 1.6vw, 1.9rem)` gap between panels; both panels and the mega-menu use `rounded-card`,
- catalogue, model and mega-menu headings use bold Host Grotesk with the homepage `-0.015em` tracking; model codes and table values are set in the regular sans (tabular numerals), not monospace,
- no decorative shadows.

The catalogue is a working B2B product surface, not a landing page.

Catalogue content treatment:

- the right panel opens with a quiet editorial category heading instead of a second dark navigation register,
- the active family/category render sits in one balanced soft-surface stage with a large DM Sans family name and a separate white media field,
- exact models form a clearly labelled horizontal selector; active models use the brand-red fill, inactive models use the shared soft surface, and overflowing sets scroll horizontally,
- the selected model is introduced once with its model name, optional range and authored lead; the family render is not duplicated inside that model introduction,
- primary specifications form one label/value list, while longer technical sections use plain headings and white space rather than divider lines or repeated numeric prefixes,
- the detailed product description starts with one paired purpose chapter: verified narrative copy uses a deep-ink field and authored application areas form the adjacent technical list, eliminating the repeated `Zastosowanie` heading,
- authored gallery media forms a wide image-led chapter before the longer operating description; no placeholder media is generated when the gallery is empty,
- operating and circulation sections use a calm two-column editorial register, while complete technical data retains a full-width table,
- features, components, related products, service scope and downloads form one responsive soft-surface register and disappear when their source arrays are empty,
- authored related applications/projects render as the final image-and-copy chapter; no project content is invented in the component,
- typoszereg and custom-range copy remain compact descriptive rows,
- editorial notes from the client brief stay in Nuxt Studio data but are not rendered as public catalogue copy,
- optional category/subcategory renders occupy a dedicated right-side media cell only when verified artwork exists,
- verified category and subcategory renders use a larger product-family stage so the machine is legible before the model list,
- placed `content/products/*` records use a compact title/lead disclosure at their taxonomy location; opening it reveals the full inline technical sheet with supplied media, specifications, authored sections, applications, features, components, and service scope, while empty fields disappear instead of producing placeholders,
- category-only detailed records follow all of the category's family rows, so a category always opens with its taxonomy rather than a long product description,
- family model/type entries form one compact horizontal selector below the family render instead of separate boxed grid cells; the active model is a solid burgundy pill with white text and overflowing sets scroll horizontally,
- selecting a model reveals its authored product details directly below the tab strip when a matching placed product record exists; a model without authored details changes selection without creating an empty placeholder,
- do not show fake render placeholders before the client provides the August artwork.
