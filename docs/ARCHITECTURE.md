# Architecture

How the site is put together. One page; kept true by the `docs-sync` agent.

The site is static: HTML pages, a few stylesheets, a few JavaScript files, JSON data. There is no build
step — the files in the repository are the files on the server.

## How a page loads

```
index.html (or any other root page)
 │
 ├─ <head>   Bootstrap 5.3.3 CSS (CDN)  →  public/style/tokens.css  →  style.css?v=2  →  chrome.css
 │           →  home.css + home-stages.css + home-news.css (index.html)
 │           or band.css + the page's own file: tappe.css, classifiche.css and
 │           media.css (+ years.css), regolamenti.css, contatti.css, iscrizioni.css, archive.css
 │           tokens.css loads the fonts from public/fonts/
 │
 └─ end of <body>
     1. Bootstrap JS bundle (CDN)
     2. inline <script type="module">
          import constants from "./src/javascript/constants.js"
            └─ fetches src/data/config.json, archive-years.json, news.json and one
               src/data/tappe/<year>.json for each year in config.dataYears
          import { fetchAndInsertComponent, fetchAndInsertNavbar }
            from "./src/javascript/core/components.js"
          fetchAndInsertNavbar(page)     → src/components/header.html (wider than 1200 px)
                                           or offcanvas_header.html (otherwise)
          fetchAndInsertComponent(...)   → sponsor.html, footer.html, page components
          render…(yearData, …)           → builds cards / dialogs from the data (page modules)
```

- The stylesheets come after Bootstrap, in this order, so that our rules win by position. What each one
  holds is in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

- Each page has empty containers (`<div id="navbar">`, `#sponsor`, `#footer`, …). JavaScript fetches an
  HTML fragment from `src/components/` and writes it into the container.
- `constants.js` uses top-level `await`, so the inline script runs only when all the data is loaded.
- `contatti.html` needs no data: its inline module imports `core/components.js`, `motion.js` and
  `contatti.js`.
- All URLs are relative, so the site works from any folder.

## File map

```
*.html                     the eight pages (see the table below) and styleguide.html
web.config                 IIS: MIME types and cache            → docs/HOSTING.md
robots.txt, sitemap.xml
public/
  style/tokens.css         fonts, CSS variables, Bootstrap set to the brand   → docs/DESIGN_SYSTEM.md
  style/style.css          base rules and shared components
  style/chrome.css         navbar, footer, sponsor band
  style/home.css           rules of index.html: sections, hero, countdown, stats
  style/home-stages.css    rules of index.html: "Prossima tappa" card, stage strip
  style/home-news.css      rules of index.html: news cards, article dialog, letter
  style/band.css           title band of the inner pages (.cnb-band)
  style/years.css          year picker of classifiche.html and media.html (.cnb-years)
  style/tappe.css          rules of tappe.html: stage cards, info dialog
  style/classifiche.css    rules of classifiche.html: trophy cards, one result card per race
  style/media.css          rules of media.html: photo tiles in a grid
  style/regolamenti.css    rules of regolamenti.html: PDF document cards, regulation text
  style/contatti.css       rules of contatti.html: form card and information card
  style/iscrizioni.css     rules of iscrizioni.html: Baby Run form card
  style/archive.css        rules of archive.html: reskin of the static PDF list
  fonts/                   Bitter and Rubik (.woff2) and their licences
  images/                  logos/, sponsor/, courses/ (course maps), flyers, <year>_tappe_tile.webp
  media/<year>/<borgo>/    one cover photo per stage: <year>_<borgo>.webp
  news/                    news articles in Markdown
  files/regulations/       regulation PDFs: <year>_<borgo>.pdf, <year>_circuito.pdf
  files/rankings/          ranking PDFs of the older editions
src/
  components/              HTML fragments (table below)
  data/                    JSON content (section "Data")
  javascript/constants.js  data loader
  javascript/core/band.js         photo behind the title band of the inner pages
  javascript/core/components.js   navbar and component insertion
  javascript/core/dates.js        race dates, next race, date-pin parts
  javascript/core/images.js       names of the -480/-960/-1600 copies, srcset, <img> builder
  javascript/core/race.js         numbers out of prose fields, cover of a race, date pin
  javascript/core/years.js        year picker of the inner pages
  javascript/core/popovers.js     Bootstrap popovers (index.html)
  javascript/home/*.js            the parts of index.html (table below)
  javascript/motion.js            reveals on scroll, count-up numbers
  javascript/tappe/*.js           the parts of tappe.html (cards.js, dialog.js)
  javascript/classifiche.js       rankings of classifiche.html
  javascript/media.js             photo tiles of media.html
  javascript/regolamenti.js       regulation cards of regolamenti.html
  javascript/contatti.js          contact form of contatti.html
  javascript/styleguide.js        live parts of styleguide.html
tools/
  new-year.py              season rollover
  optimize-images.py       image copies and compression
  serve.py                 local preview server (sends Cache-Control: no-cache)
  requirements.txt         Pillow, for optimize-images.py
docs/                      this documentation
.claude/agents/            news-tappa, site-qa, docs-sync
.claude/launch.json        local preview ("static", port 8919)
.github/workflows/deploy-ftp.yml      deploy on push to main
.github/pull_request_template.md
```

## Pages

Every page loads Bootstrap, `tokens.css`, `style.css`, `chrome.css` and `core/components.js`, and
inserts the navbar, `sponsor.html` and `footer.html`. All scripts are ES modules (no globals). Every inner
page has the maroon title band (`band.css`, `<header class="cnb-band" id="<page>-band">`) with the
cover of the current year's next race behind it (`core/band.js`, `setBandImage`; the same photo on every
inner page), and imports `motion.js`.

| Page | Also loads | What its script does |
|---|---|---|
| `index.html` | `home.css`, `home-stages.css`, `home-news.css`, `constants.js`, `core/dates.js`, `home/*.js`, `marked` (CDN), `countdown.html`, `news.html`, `src/data/hero.json` | A first inline module starts the hero (`initHero`) and the motion layer (`initMotion`) without waiting for the data; the second one calls `startCountdown`, `renderSpotlight`, `renderStages`, `renderStats`, `renderNews`, `enablePopovers`. `#button-color` is a link to `tappe.html`. The photo of each stage in the strip and the "Dettagli" links open `tappe.html#tappa-<borgo>`. The words of the spotlight and of one stage are `<template>`s in the page |
| `tappe.html` | `band.css`, `tappe.css`, `constants.js`, `core/*.js`, `tappe/*.js`, `motion.js` | `setBandImage`, `renderTappe` (one card per race), `wireTappaDialog` (one shared dialog `#tappa-dialog`), `initMotion`. Each card is `<li id="tappa-<borgo>">`; when the address ends with `#tappa-<borgo>` the page scrolls there once the cards exist. The words of the card and of the four dialog bodies are `<template>`s in the page |
| `classifiche.html` | `band.css`, `years.css`, `classifiche.css`, `constants.js`, `core/band.js`, `core/dates.js`, `core/years.js`, `classifiche.js`, `motion.js` | `setBandImage` (current year, whatever year is picked), `renderYearPicker` (one button per loaded year) and `renderClassifiche` for the chosen year: two trophy cards (`trofeo.individuale`, `trofeo.squadre`), or one combined card when both point to the same page, and one result card per race from `<template id="result-row">` |
| `media.html` | `band.css`, `years.css`, `media.css`, `constants.js`, `core/*.js`, `media.js`, `motion.js` | `setBandImage` (current year), `renderYearPicker` and `renderMedia`: one photo tile per race with an album (`<template id="media-tile">`), else the `#media-empty` message |
| `archive.html` | `band.css`, `archive.css`, `constants.js`, `core/band.js`, `core/dates.js` | `setBandImage`, nothing else: the rankings of the old editions are static HTML, restyled by `archive.css` only (not restructured) |
| `regolamenti.html` | `band.css`, `regolamenti.css`, `constants.js`, `core/band.js`, `core/dates.js`, `regolamenti.js`, `motion.js` | `setBandImage`; the circuit regulation card (`public/files/regulations/<year>_circuito.pdf`) and the regulation text are static HTML; `renderRegolamenti` adds one PDF card per race from `<template id="regolamento-card">` ("In arrivo" when `regolamento` is empty) |
| `contatti.html` | `band.css`, `contatti.css`, `constants.js`, `core/band.js`, `core/dates.js`, `contatti.js`, `motion.js` | `setBandImage`, `wireContactForm` (Bootstrap validation, then opens the visitor's mail program; nothing is sent by the site) |
| `iscrizioni.html` | `band.css`, `iscrizioni.css`, `constants.js`, `core/band.js`, `core/dates.js`, `motion.js` | `setBandImage`; Baby Run pre-registration page (not in the menu; the Baby Run news links to it): sets the Google Form as `src` of the `iframe`. Races are booked on Endu from the tappe cards |
| `styleguide.html` | `styleguide.js`, `motion.js` | `fillSwatches`, `fillContrastTable`, `initMotion`. Reference of the design system for the developer: `noindex`, not in `sitemap.xml`, not in the menu |

## Components (`src/components/`)

| File | Used by | Notes |
|---|---|---|
| `header.html` | all pages, wider than 1200 px | nav links have ids `home-`, `tappe-`, `regolamenti-`, `classifiche-`, `media-`, `contatti-nav-link`; `setActivePage` depends on them |
| `offcanvas_header.html` | all pages, 1200 px or narrower | same ids; the side panel is a Bootstrap offcanvas |
| `footer.html`, `sponsor.html` | all pages | `sponsor.html` contains the year (`<year>_banner_comuni.webp`), rewritten by `new-year.py` |
| `countdown.html` | `index.html` | four tiles (`[data-unit]`) and a message; the race-day and off-season sentences are its `data-message-*` attributes. Filled by `home/countdown.js` |
| `news.html` | `index.html` | news grid, `<template id="news-card">`, shared dialog `#news-modal`. Filled by `home/news.js` |

## JavaScript

`src/javascript/constants.js` — default export `{ config, years, tappe, news }` (see "Data"). It also holds
the JSDoc type definitions of the data (`Gara`, `Programma`, `Percorso`, `Foto`, `Trofeo`, `Tappa`, `News`).

`src/javascript/core/components.js` — ES module, imported by the inline script of every page:

| Export | What it does |
|---|---|
| `fetchAndInsertComponent(path, id)` | Fetches an HTML fragment and writes it into `#id` |
| `fetchAndInsertNavbar(page)` | Inserts the desktop or the offcanvas header and marks the current page. When the window crosses 1200 px it inserts the other one (closing the mobile menu first). Adds the class `scrolled` to `#navbar` after 20 px of scroll |
| `setActivePage(id)` | Gives the nav link with that id the class `active` and `aria-current`, and removes them from the others |

`src/javascript/motion.js` — `initMotion()`, imported by `index.html` and `styleguide.html`; a page that
uses the attributes below imports it too (every inner page except `archive.html`). It hides and then fades in
every `[data-reveal]` element (`"fade-up"` or `"fade-in"`, optional `--reveal-delay`; elements that appear
together are staggered) the first time it is on screen, and counts `[data-count-to]` numbers up from 0.
A MutationObserver picks up elements added later (components, cards built from data). After its fade the
element loses `data-reveal`, so its own transitions (hover) apply again. With `prefers-reduced-motion` or
without IntersectionObserver it does nothing and every element stays visible. CSS: `style.css` §4.

`src/javascript/core/dates.js` — `getYearData(tappe, year)`, `parseIsoDate(iso)` (local midnight),
`startOfDay(now)`, `getNextGara(gare, now)` (first race whose day is today or later, with `index`, `date`,
`isToday`; `null` in the off-season), `pinParts(iso)` (Italian weekday / day / month). Countdown,
spotlight and stage strip all use `getNextGara`, so they always agree.

`src/javascript/core/band.js` — `setBandImage(yearData, bandId)`, imported by every inner page with the
current year's data: puts a decorative `<img class="cnb-band__photo">` (srcset) of the next race's cover
(`coverOf`; the last race in the off-season) at the start of the title band. No cover, no year data or no
band: nothing changes, the band stays maroon.

`src/javascript/core/images.js` — `hasVariants(path)` (true for the folders handled by
`optimize-images.py`, false for remote URLs), `originalPath`, `variantPath(path, width)`, `srcsetFor(path)`,
`createResponsiveImage(path, alt, sizes, { lazy, className })`.

`src/javascript/core/race.js` — `parseKm`, `parseMeters` (first number in a prose field, or `null`), `sumDistancesKm` (every distance in a
prose field added up, in km; a number without unit is skipped),
`formatNumber` (Italian), `coverOf(gara)` (`foto.copertina`, else `imgCopertina`), `tappaUrl(gara)`
(`tappe.html#tappa-<borgo>`), `createPin(iso)`, `formatCompetitiva(competitiva, "km" | "dislivello")`
(women's and men's value of the competitive race: `"4,5 km F · 6 km M"`, once when equal).

Homepage modules (`src/javascript/home/`), each imported by `index.html`:

| Module | Export | What it does |
|---|---|---|
| `hero.js` | `initHero(id)` | Reads `hero.json`; video, or two stacked slides with zoom and crossfade every 7 s; paused while the tab is hidden; first slide only under reduced motion |
| `countdown.js` | `startCountdown(gare, id)` | Ticks the four tiles to local midnight of race day; race-day and off-season sentences |
| `spotlight.js` | `renderSpotlight(yearData, id)` | Next-race card (cover, pin, logo, km badge for women and men (`formatCompetitiva`), first start badge, Endu link) or end-of-season card |
| `stages.js` | `renderStages(yearData, railId, prevId, nextId)` | One pin per race with state done / next / upcoming; scrolls the next one into view; prev / next buttons |
| `stats.js` | `renderStats(config, yearData, id)` | Edition (Roman → number), borghi, km of every race of the year (Baby Run categories, non competitiva, competitiva F and M, via `sumDistancesKm`); also sets `data-count-to` for the counters |
| `news.js` | `renderNews(news, id)` | Published news as cards (excerpt = first paragraph), first 6 visible, shared dialog filled on open |

Modules of `tappe.html` (`src/javascript/tappe/`):

| Module | Export | What it does |
|---|---|---|
| `cards.js` | `renderTappe(yearData, babyRunFormUrl, listId)` | One card per race from `<template id="tappa-card">`: cover (`coverOf`, srcset), date pin, status done / next / upcoming, logo, badges (non-competitive km, competitive km for women and men, first start; a badge whose value cannot be read is removed), four info buttons (`data-dialog`, `data-gara` = position of the race), Iscrizione / Baby Run links (disabled when empty). Then scrolls to `#tappa-<borgo>` |
| `dialog.js` | `wireTappaDialog(yearData, dialogId)` | On `show.bs.modal` reads the button that opened the dialog and fills title and body from `<template id="dialog-programma">` / `-percorso` / `-regolamento` / `-classifica`; rows without a value are removed; values are written as text. Percorso is a Bootstrap accordion, one item per race (Baby Run, non competitiva, competitiva femminile, competitiva maschile; length in the header when the field starts with it; first item open); course maps (`createResponsiveImage`) sit in a fixed 4:3 frame that links to the full-size file. Map and GPX of the competitive race come from `competitiva.f` / `.m` when set there, else from `competitiva` |

`src/javascript/styleguide.js` — ES module, `styleguide.html` only: `fillSwatches()` and
`fillContrastTable()` read the CSS variables and write colours, hex values and contrast ratios.

Modules of the other inner pages:

| Module | Export | What it does |
|---|---|---|
| `core/years.js` | `renderYearPicker(tappe, currentYear, containerId, onChange)` | One button per loaded year, newest first, `aria-pressed` on the chosen one; calls `onChange(year)` on click. Used by `classifiche.html` and `media.html` |
| `classifiche.js` | `renderClassifiche(yearData, ids)` | Year in the heading; the two trophy cards point to `trofeo.individuale` / `trofeo.squadre`, else `trofeo.links.classifiche`; when both URLs are the same the combined card `[data-trofeo="both"]` is shown instead (cards are `hidden`, not removed, since the year can change; no URL: card disabled). One result card per race: date pin, borgo, name, and from race day on one "Apri le classifiche" link to `links.classifiche` (Endu, every category on one page). When the race also has its own files (`nonCompetitiva` / `competitiva` `f` / `m`, e.g. 2024 Rovetta) the button opens a dropdown with those files (one item when F and M are the same file) and "Tutti i risultati su Endu". A race not run yet, or without any link, shows "Classifiche dopo la gara". The Endu page is not embedded: in an iframe it shows its own ad-consent banner and site menu |
| `media.js` | `renderMedia(yearData, ids)` | One tile per race with at least one `foto.category[].link`: cover (`coverOf`, srcset), date pin, borgo, credit, a "Foto" link (one album) or a "Foto" Bootstrap dropdown with one item per album (several); albums open in a new tab; `#media-empty` when no race has an album |
| `regolamenti.js` | `renderRegolamenti(yearData, listId)` | One PDF card per race (`regolamento`); without a PDF the card stays, marked "In arrivo", not a link |
| `contatti.js` | `wireContactForm(formSelector)` | On submit: no page reload; invalid → Bootstrap messages; valid → `mailto:` link (address stored base64-encoded) with name, email and message in the body |

`src/javascript/core/popovers.js` — `enablePopovers()`, imported by `index.html`: creates a Bootstrap
popover for every `[data-bs-toggle="popover"]` (the "Iscrizioni chiuse" wrapper of the ISCRIVITI button,
commented out in the page while registrations are open).

The race is identified by `gara.location.toLowerCase()` in element ids (`tappa-<borgo>`) and by its
position in `gare[]` inside a page (`data-gara`).

## Data (`src/data/`)

| File | Content |
|---|---|
| `config.json` | `currentYear`, `edition` (Roman numeral), `siteName`, `siteUrl`, `babyRunFormUrl`, `dataYears` (the years that have a `tappe/<year>.json`, three at most) |
| `tappe/<year>.json` | `{ year, gare[], trofeo }`. Each `gara`: `name`, `location`, `date` (text shown), `isoDate` (`YYYY-MM-DD`, used by the countdown), `logo`, `description`, `imgCopertina` (remote cover, used when `foto.copertina` is empty), `programma`, `percorso` (`baby`, `nonCompetitiva`, `competitiva.m/f`; `km`, `dislivello`, `img`, `gpx`), `nonCompetitiva` / `competitiva` (`m`, `f`: direct ranking links, optional), `links` (`iscrizioni`, `classifiche`), `regolamento` (PDF path), `foto` (`description`, `copertina`, `category[] { name, link }`). `trofeo`: `individuale`, `squadre`, `links.classifiche` |
| `news.json` | Array, newest first: `title`, `image` (optional), `bodyFile` (Markdown file in `public/news/`) or `body`, `published` (only `true` is shown) |
| `archive-years.json` | Years shown only in `archive.html` |
| `hero.json` | Media of the homepage hero, read by `home/hero.js`. `video`: `null`, or `{ src, poster }` (a muted looping video replaces the slides). `slides[]`, in order: `src` (a `-1600.webp` copy), `alt` (Italian), `focal` (CSS `object-position`, also the origin of the zoom) |

Empty strings mean "not available yet": the code disables the button or falls back to another link.

## Images

`tools/optimize-images.py` handles `public/media/**`, `public/images/*_tappe_tile.webp` and
`public/images/courses/*`. For every image it writes three copies next to the original:

```
2026_clusone.webp   →   2026_clusone-480.webp   2026_clusone-960.webp   2026_clusone-1600.webp
```

- The three copies **always exist** (an image is never enlarged: a 900 px original gives 900 px copies),
  so code can build the names without checking.
- Data files keep pointing to the original name. `core/images.js` builds the copy names
  (`srcsetFor`, `createResponsiveImage`); every image built from data uses them.
- Originals that are not a real WebP (a JPEG or PNG renamed `.webp`), wider than 1920 px or heavier
  than 500 KB are re-encoded in place as WebP, once (the tool signs the files it writes and never
  re-encodes a signed original again). Same picture, so the same name is safe in the 1-year cache.
  A camera MPO file (JPEG with a preview picture) is processed, not mistaken for an animation.
- `REENCODE_ONLY` images get no copies, only that in-place WebP re-encoding, scaled down to a maximum
  width: stage logos `public/images/logos/*` (400 px), `public/images/sponsor/*` (1600 px),
  `public/images/*_banner_comuni.webp` (2400 px), `public/images/contatti.webp` (1200 px). PNG
  sources (logos, banners) are encoded at quality 90 or more, photos at 80.

## Third-party code

| What | Where | Version |
|---|---|---|
| Bootstrap CSS + JS bundle | jsDelivr, all pages | 5.3.3, with integrity hash |
| `marked` (Markdown) | jsDelivr, `index.html` only | 15.0.12, with integrity hash. Newer majors no longer ship `marked.min.js`: check the file name before upgrading |
| Bitter, Rubik (fonts) | vendored in `public/fonts/`, all pages | `@fontsource` 5.3.0, Latin subset, SIL OFL |

## Season rollover

`python tools/new-year.py <year>` updates `config.json` and `archive-years.json`, creates
`tappe/<year>.json` from the previous one, replaces the year and the edition in `index.html`,
`tappe.html`, `iscrizioni.html`, `regolamenti.html`, `contatti.html` and `src/components/sponsor.html`,
and prints the list of manual steps. Details in [CONTENT_GUIDE.md](CONTENT_GUIDE.md).
