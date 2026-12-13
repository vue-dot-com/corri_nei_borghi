# Design system

Colours, lettering and shared components of the site, and the rules for using them.
The brand is fixed: it follows the logo (`public/images/logos/`) and the flyer
(`public/images/2025_volantino.webp`, `public/images/2026_tappe_tile.webp`).

To see everything described here, open `styleguide.html` in the local preview
(<http://localhost:8919/styleguide.html>). It reads the values from the CSS, so it cannot be out of date.

## Files

| File | Content | Loaded by |
|---|---|---|
| `public/style/tokens.css` | Fonts, CSS variables (the tokens), Bootstrap variables set to the brand, reduced-motion switch | every page |
| `public/style/style.css` | Base rules (body, headings), shared components, motion (reveals, hover, focus, pulse) | every page |
| `public/style/chrome.css` | Navbar, footer, sponsor band | every page |
| `public/style/home.css` | Homepage, part 1: sections, hero, countdown, stats band | `index.html` |
| `public/style/home-stages.css` | Homepage, part 2: "Prossima tappa" card, stage strip | `index.html` |
| `public/style/home-news.css` | Homepage, part 3: news cards, article dialog, letter of the board | `index.html` |
| `public/style/band.css` | Title band of the inner pages (`.cnb-band`) | every inner page |
| `public/style/years.css` | Year picker (`.cnb-years`) | `classifiche.html`, `media.html` |
| `public/style/tappe.css` | Stage cards, shared info dialog | `tappe.html` |
| `public/style/classifiche.css` | Trophy cards, result card per race | `classifiche.html` |
| `public/style/media.css` | Album tiles, "photos coming" message | `media.html` |
| `public/style/regolamenti.css` | PDF document cards, regulation text cards | `regolamenti.html` |
| `public/style/contatti.css` | Form card and information card side by side | `contatti.html` |
| `public/style/iscrizioni.css` | Baby Run form card | `iscrizioni.html` |
| `public/style/archive.css` | Reskin of the static PDF list (year headings, pill links) | `archive.html` |
| `public/fonts/` | Font files and their licences | `tokens.css` |
| `styleguide.html`, `src/javascript/styleguide.js` | The living reference | — |

**Load order in every page:** Bootstrap CSS (CDN) → `tokens.css` → `style.css?v=2` → `chrome.css` → page file(s)
(`index.html`: `home.css` → `home-stages.css` → `home-news.css`; `tappe.html`: `band.css` → `tappe.css`;
the other inner pages: `band.css` → [`years.css` →] their own file).
Our files come after Bootstrap, so a rule with the same selector as Bootstrap's wins without `!important`
and without an id in front. Keep this order in a new page.

The homepage files are new (Phase 2), `band.css` and `tappe.css` too (Phase 4), the other page files and
`years.css` in Phase 5. Every page has its own file; the pre-redesign `pages.css` and the "older rules"
section of `style.css` were removed in Phase 6. No stylesheet outside `tokens.css` holds a literal colour
(translucent white is `color-mix(in srgb, var(--cnb-white) N%, transparent)`).

## Colours

Sampled from the image files. Use the variable, never the hex value.

| Token | Value | Source | Use |
|---|---|---|---|
| `--cnb-red` | `#7f2b2b` | logo swirl | navbar, footer, headings, links, second button |
| `--cnb-red-flyer` | `#8f2937` | flyer lower band | large maroon surfaces (hero overlay) |
| `--cnb-orange` | `#ef8a16` | logo runners | accent, background of the main button, underline of the current page |
| `--cnb-gold` | `#f7b942` | flyer date pins | date pin, small text and icons on maroon |
| `--cnb-white` | `#ffffff` | flyer | text on maroon, cards |
| `--cnb-ink` | `#1b1210` | — | body text, label of the main button |
| `--cnb-surface` | `#fdfaf6` | — | page background |
| `--cnb-line` | `#e7ded6` | — | hairlines, card borders |
| `--cnb-muted` | `#6b5d58` | — | secondary text |
| `--cnb-red-100` … `-900` | | tints and shades of the maroon | `700` is the brand colour |
| `--cnb-orange-100` … `-900` | | tints and shades of the orange | `500` is the brand colour |
| `--cnb-flag-1` … `-7` | | peace-flag strip of the flyer | only through `--cnb-flag-gradient` |
| `--cnb-flag-gradient` | | seven equal bands | `.cnb-flag-strip`, dialog header |
| `--cnb-hero-overlay` | | maroon to transparent | over a photo, under white text |

No other hue is added. A new neutral must be warm (towards the maroon), not a cold grey.

### Contrast: which pairs may carry text

Ratios are WCAG 2, computed from the values above (the style guide shows them live).

| Pair | Ratio | Allowed for |
|---|---|---|
| white on maroon | 9.2 : 1 | any text |
| gold on maroon, maroon on gold | 5.2 : 1 | any text, icons |
| ink on orange | 7.3 : 1 | any text — the label of the main button is **ink**, not white |
| maroon on surface / white | 8.8 : 1 / 9.2 : 1 | any text |
| orange on maroon, maroon on orange | 3.6 : 1 | large display text only (24 px or more, 19 px or more if bold) |
| white on orange, orange on white | 2.5 : 1 | **never for text** |

Consequences already applied: navbar links are white (gold on hover) and the current page has an orange
line, not orange text; the main button is ink on orange.

The subtitle "XIX^ Edizione…" of the inner pages was orange on a light background (inline style). Since
Phases 4 and 5 it is the gold kicker of the maroon title band on every inner page.

On the homepage hero the text is white on a photo. It stays readable because of two layers under it:
`--cnb-hero-overlay` (maroon from the bottom) and a dark veil on the left (`.cnb-hero__shade`). The year is
gold, not orange. Choose hero photos whose lower left is not white (snow, sky): the veil helps, but less.

## Lettering

| Role | Family | Weights | Token |
|---|---|---|---|
| Headings, wordmark | **Bitter** (slab serif) | 700, 800 | `--font-display` |
| Text, menus, buttons, labels | **Rubik** (geometric sans) | 400, 500, 700 | `--font-body` |
| Article bodies | Bitter | 400, 400 italic | `--font-editorial` |

- They are the closest free matches to the lettering of the logo and the flyer, not the original
  typefaces (the names are not known). The logo and the flyer stay images.
- `h1` is uppercase, weight 800; `h2`–`h6` keep their case, weight 700. `.cnb-display` is the large
  uppercase title.
- Only the weights above exist as files. Another weight is drawn by the browser from the nearest one.
- Sizes: `--text-xs` … `--text-4xl`. From `--text-lg` up they grow with the window (`clamp()`).

### Font files

Self-hosted in `public/fonts/` (no request to Google): `bitter-400.woff2`, `bitter-400-italic.woff2`,
`bitter-700.woff2`, `bitter-800.woff2`, `rubik-400.woff2`, `rubik-500.woff2`, `rubik-700.woff2`.

- Source: the npm packages `@fontsource/bitter` and `@fontsource/rubik`, version 5.3.0, files
  `<family>-latin-<weight>-<style>.woff2` (Latin subset: it has the Italian accented letters).
- Licence: SIL Open Font License 1.1, `public/fonts/OFL-bitter.txt` and `OFL-rubik.txt`. Keep them next
  to the fonts.
- `public/fonts` is cached for one year: **a changed font is a new file name** (and a new `url()` in
  `tokens.css`), never the same name with different content.
- To change a family: replace the `@font-face` blocks and the `--font-*` variables in `tokens.css`.
  Nothing else names the fonts.

## Space, shape, motion

| Tokens | Values |
|---|---|
| `--space-1` … `--space-8` | 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4 rem |
| `--radius-sm`, `--radius`, `--radius-lg`, `--radius-pill` | 0.375, 0.75, 1.25 rem, pill |
| `--shadow-sm`, `--shadow`, `--shadow-lg` | card at rest, raised, floating |
| `--transition-fast`, `--transition` | 150 ms, 300 ms, with `--ease` |
| `--nav-height` | height of the fixed navbar (bar + flag strip); `body` has this `padding-top` |
| `--container-max` | 1320 px, width of the navbar, footer and sponsor content |

**Reduced motion:** `tokens.css` stops every CSS animation and transition for visitors who ask their
system for less motion. JavaScript that animates must check `prefers-reduced-motion` itself
(example: `home/hero.js` shows only the first photo, without zoom, and the poster instead of a video).

**Motion layer** (`style.css` §4, `src/javascript/motion.js`):

| What | How to use it |
|---|---|
| Reveal on scroll | `data-reveal="fade-up"` (fades in, slides up 1.5 rem) or `"fade-in"`; optional `style="--reveal-delay: 120ms"`. The page must import `motion.js` and call `initMotion()`; without it the attribute does nothing and the element is simply visible. Do not put it on the hero or anything in the first screen of a page: it would appear late |
| Count-up | `data-count-to="19"` on an element whose text is the number |
| Button feedback | every `.btn` rises 1 px with a shadow under the pointer (not inside `.btn-group`) |
| Card feedback | every `.card` gets a deeper shadow under the pointer, without moving |
| Focus | links show the orange focus ring with the keyboard, like buttons and fields |
| `.cnb-link` | link without underline whose underline grows from the left under the pointer |
| `.bouncing-text` | ISCRIVITI buttons: an orange ring pulses three times, two seconds after the page opens (it was a bounce; the class name stays because cached pages use it) |

Reveals use the CSS `translate` property and hover effects use `transform`, so the two never cancel each
other. Only devices with a real pointer get hover effects (`@media (hover: hover)`).

**Homepage hero motion:** slow zoom of each photo ("Ken Burns", `cnb-kenburns`) and a crossfade between
two stacked slides. Timings are written twice and must change together: `--hero-fade` / `--hero-zoom` in
`home.css` and `FADE_MS` / `SLIDE_MS` in `src/javascript/home/hero.js`.

## Bootstrap bridge

Bootstrap 5.3.3 stays. `tokens.css` sets its variables, so its components take the brand as they are:

| Bootstrap | Becomes |
|---|---|
| `--bs-primary`, links, active tabs, `.text-bg-primary` | maroon |
| `.btn-primary` | ink on orange — the main action |
| `.btn-secondary` | white on maroon — the second action |
| `.btn-outline-primary`, `.btn-outline-secondary` | maroon outline |
| body font, body colour, heading colour | Rubik, ink, maroon |
| focus ring of buttons, fields, links | orange |
| radius, border colour | `--radius-*`, `--cnb-line` |

Bootstrap writes some colours as literals inside a component (buttons, accordion icon, progress bar,
dropdown). Those are set per component at the end of `tokens.css`; add a new one there.

## Components

| Class | File | What it is |
|---|---|---|
| `.cnb-flag-strip` | `style.css` | The peace-flag line: under the navbar, above the footer |
| `.cnb-link` | `style.css` | Link with an underline that grows under the pointer (see "Motion layer") |
| `.cnb-kicker` | `style.css` | Small uppercase label above a title |
| `.cnb-display` | `style.css` | Large uppercase title in Bitter 800 |
| `.card` | `style.css` | Bootstrap card with the brand border, radius and shadow |
| `.cnb-pin` + `__weekday`, `__day`, `__month` | `style.css` | Date pin of the flyer, maroon on gold |
| `.cnb-badge`, `--gold`, `--solid` | `style.css` | Small label for a value |
| `.modal-header` | `style.css` | Dialog header: maroon, white title, flag strip |
| `.cnb-nav…`, `.cnb-offcanvas…` | `chrome.css` | Navbar, see below |
| `.cnb-social` | `chrome.css` | Round icon links; only on maroon |
| `.cnb-footer…` | `chrome.css` | Footer: brand, page links, contacts |
| `.cnb-sponsor…` | `chrome.css` | Sponsor band: white cards (the logos have a white background) |
| `.cnb-btn-ghost` | `home.css` | Button for dark backgrounds: white outline and text, filled white on hover |
| `.cnb-hero…` | `home.css` | Homepage hero: media layer, shade, title, actions, scroll cue |
| `.cnb-countdown…` | `home.css` | Four countdown tiles on the hero, or one message |
| `.cnb-stats…` | `home.css` | Band of big numbers |
| `.cnb-spotlight…` | `home-stages.css` | "Prossima tappa" card (cover, pin, logo, badges, actions) |
| `.cnb-stages…`, `.cnb-stage…` | `home-stages.css` | Stage strip: pins on a dashed gold route; states `--done`, `--next` (orange ring), `--upcoming` |
| `.cnb-news-card…`, `.cnb-article` | `home-news.css` | News card; Markdown article inside the dialog |
| `.cnb-letter…`, `.hl-yellow`, `.hl-green` | `home-news.css` | Folded letter (`<details>`); highlighted words (gold, flag green; ink text) |
| `.cnb-band…` | `band.css` | Title band of an inner page, right under the navbar: kicker (gold), title, text (white) on maroon, or on a photo (`.cnb-band__photo`) under a maroon veil (66 % even on phones; from 768 px 76 % on the left to 10 % on the right). No flag strip of its own: the navbar's closes it |
| `.cnb-tappa…` | `tappe.css` | Stage card: photo left from 992 px (on top below), pin, status label (maroon on `red-100`; ink on orange for the next race), badges, info buttons, registration buttons; states `--done`, `--next` (orange outline), `--upcoming` |
| `.cnb-years`, `.cnb-years__btn` | `years.css` | Year picker: pill buttons; the chosen one (`aria-pressed="true"`) white on maroon |
| `.cnb-trofeo…`, `.cnb-result…` | `classifiche.css` | Trophy card (maroon, flag strip, `--both` across the row, `.disabled` without URL); result card per race (pin, borgo, "Apri le classifiche" link or dropdown, or "dopo la gara"); from 768 px the cards join into one table that does not clip (first and last row round their own corners), so the dropdown shows |
| `.cnb-album…`, `.cnb-media-empty` | `media.css` | Album tile: cover with the borgo on a maroon gradient, credit, "Foto" link or dropdown (the tile does not clip, so the menu shows); empty-year message |
| `.cnb-doc…`, `.cnb-rules…` | `regolamenti.css` | PDF document card (maroon "PDF" tag, title, meta, action; `--circuit` large maroon card with gold tag, `--missing` "In arrivo"); regulation section card (orange left rule) |
| `.cnb-contact…` | `contatti.css` | Contact page: form card, information card (photo, `<dl>`, social buttons); side by side from 992 px, same height |
| `.cnb-signup…` | `iscrizioni.css` | Baby Run pre-registration page: form card around the Google Form |
| `.cnb-archive` | `archive.css` | Old-editions page: year headings across the row, each PDF a pill link with a "PDF" tag |
| `.cnb-dl`, `.cnb-dialog…` | `tappe.css` | Label / value rows in a dialog (side by side from 576 px), dialog sections, Percorso accordion (length on the right of the header), course maps in one 4:3 frame (`object-fit: contain`) |

New classes start with `cnb-` and are named `block__part--variant`.

### Navbar

- Two fragments: `src/components/header.html` (wider than 1200 px) and `offcanvas_header.html`
  (1200 px or narrower). The limit is written twice: `DESKTOP_QUERY` in
  `src/javascript/core/components.js` and the media query for `--nav-bar-height` in `tokens.css`.
  Change both together.
- `#navbar` (the container in the page) gets the class `scrolled` after 20 px of scroll. The desktop bar
  gets lower, the logo smaller, and the bar turns slightly see-through with a blur.
- The blur is on `.cnb-nav::before`, not on `.cnb-nav`: `backdrop-filter` on the nav itself would confine
  the mobile side panel, which is inside the nav, to the height of the bar.
- The current page is marked by `setActivePage` through the ids `*-nav-link`, the same in both fragments.

### Sponsor logos

Where a pointer can hover, the logos are grey and take their colours under the pointer. On touch screens
they are always in colour.

## Adding something

1. A new colour, size or shadow is a token in `tokens.css` first; then use the variable.
2. A component used by more than one page goes in `style.css` and gets a sample in `styleguide.html`.
   A rule for one page goes in that page's file (`home*.css`, `tappe.css`, `classifiche.css`, …).
3. Check the text pair in the contrast table before combining two colours.
4. Keep each CSS file's table of contents (the comment at the top) true.
