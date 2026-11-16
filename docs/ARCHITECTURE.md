# Architecture

How the site is put together. One page; kept true by the `docs-sync` agent.

The site is static: HTML pages, one stylesheet, two JavaScript files, JSON data. There is no build step —
the files in the repository are the files on the server.

## How a page loads

```
index.html (or any other root page)
 │
 ├─ <head>   public/style/style.css?v=2  →  Bootstrap 5.3.3 CSS (CDN)  →  Google Fonts (Source Serif 4)
 │
 └─ end of <body>
     1. Bootstrap JS bundle (CDN)
     2. src/javascript/utils.js          classic script: its functions are globals
     3. inline <script type="module">
          import constants from "./src/javascript/constants.js"
            └─ fetches src/data/config.json, archive-years.json, news.json and one
               src/data/tappe/<year>.json for each year in config.dataYears
          fetchAndInsertNavbar(page)     → src/components/header.html (wider than 1200 px)
                                           or offcanvas_header.html (otherwise)
          fetchAndInsertComponent(...)   → sponsor.html, footer.html, page components
          generate…(constants.tappe, …)  → builds cards / tables / dialogs from the data
```

- Each page has empty containers (`<div id="navbar">`, `#sponsor`, `#footer`, …). JavaScript fetches an
  HTML fragment from `src/components/` and writes it into the container.
- `constants.js` uses top-level `await`, so the inline script runs only when all the data is loaded.
- `contatti.html` and `regolamenti.html` need no data: their inline script is a classic one and does not
  import `constants.js`.
- All URLs are relative, so the site works from any folder.

## File map

```
*.html                     the eight pages (see the table below)
web.config                 IIS: MIME types and cache            → docs/HOSTING.md
robots.txt, sitemap.xml
public/
  style/style.css          the only stylesheet
  images/                  logos/, sponsor/, courses/ (course maps), flyers, <year>_tappe_tile.webp
  media/<year>/<borgo>/    one cover photo per stage: <year>_<borgo>.webp
  news/                    news articles in Markdown
  files/regulations/       regulation PDFs: <year>_<borgo>.pdf, <year>_circuito.pdf
  files/rankings/          ranking PDFs of the older editions
src/
  components/              HTML fragments (table below)
  data/                    JSON content (section "Data")
  javascript/constants.js  data loader
  javascript/utils.js      every other function (index below)
tools/
  new-year.py              season rollover
  optimize-images.py       image copies and compression
  requirements.txt         Pillow, for optimize-images.py
docs/                      this documentation
.claude/agents/            news-tappa, site-qa, docs-sync
.claude/launch.json        local preview ("static", port 8919)
.github/workflows/deploy-ftp.yml      deploy on push to main
.github/pull_request_template.md
```

## Pages

Every page loads `style.css`, Bootstrap, `utils.js`, and inserts the navbar, `sponsor.html` and `footer.html`.

| Page | Also loads | What its script does |
|---|---|---|
| `index.html` | `constants.js`, `marked` (CDN), `countdown.html`, `news.html`, `accordion_news_item.html` | `startTimer`, `generateNewsAccordionItems`, `countNews`, `enablePopovers`, `showMoreText`; buttons `#button-color` (→ tappe), `#button-classifiche`, `#button-babyrun` |
| `tappe.html` | `constants.js`, `card.html`, `programma.html`, `percorso.html`, `regolamento.html`, `classifica.html` | `generateTappePageContent` (one card and four dialogs per race) |
| `classifiche.html` | `constants.js`, `year_tab_button.html` | `generateClassificheHTML`, `generateYearsNavTabs` |
| `media.html` | `constants.js`, `card_media.html`, `year_tab_button.html` | `generateMediaCards`, `generateYearsNavTabs` |
| `archive.html` | `constants.js` | nothing else: the rankings of the old editions are static HTML |
| `regolamenti.html` | — | download button → `public/files/regulations/<year>_circuito.pdf` |
| `contatti.html` | — | `validateFormAndSend` (opens the visitor's mail program, nothing is sent by the site) |
| `iscrizioni.html` | `constants.js` | sets the Baby Run Google Form as `src` of the `iframe` |

## Components (`src/components/`)

| File | Used by | Notes |
|---|---|---|
| `header.html` | all pages, wider than 1200 px | nav links have ids `home-`, `tappe-`, `regolamenti-`, `classifiche-`, `media-`, `contatti-nav-link`; `setActivePage` depends on them |
| `offcanvas_header.html` | all pages, 1200 px or narrower | same ids |
| `footer.html`, `sponsor.html` | all pages | `sponsor.html` contains the year (`<year>_banner_comuni.webp`), rewritten by `new-year.py` |
| `countdown.html` | `index.html` | `startTimer` writes into `.countdown-content` |
| `news.html`, `accordion_news_item.html` | `index.html` | accordion shell and one item per news |
| `card.html` | `tappe.html` | stage card with the four dialog buttons and four placeholder dialogs |
| `programma.html`, `percorso.html`, `regolamento.html`, `classifica.html` | `tappe.html` | dialog templates; ids become `modal-<name>-<borgo>` |
| `card_media.html` | `media.html` | photo card |
| `year_tab_button.html` | `classifiche.html`, `media.html` | one tab per year |
| `carousel.html` | nothing | unused |

## JavaScript

`src/javascript/constants.js` — default export `{ config, years, tappe, news }` (see "Data"). It also holds
the JSDoc type definitions of the data (`Gara`, `Programma`, `Percorso`, `Foto`, `Trofeo`, `Tappa`, `News`).

`src/javascript/utils.js` — classic script, every function is a global:

| Function | What it does |
|---|---|
| `fetchAndInsertComponent(path, id)` | Fetches an HTML fragment and writes it into `#id` |
| `fetchAndInsertNavbar(page)` | Inserts the desktop or offcanvas header (again on every resize), then `resizeHeaderLogo` and `setActivePage` |
| `setActivePage(id)` | Marks the nav link of the current page as `active` |
| `resizeHeaderLogo()` | Shrinks the header logo after scrolling (desktop only) |
| `enablePopovers()` | Activates Bootstrap popovers |
| `setElementAttibutes(el, attrs)` | Sets several attributes on an element |
| `convertDates(tappe, year)` | `isoDate` of each race of the year → timestamps |
| `startTimer(tappe, year, id)` | Countdown to the next race; "Ci vediamo questa sera a …" on race day; off-season message when no race is left |
| `showMoreText()` | Expands / collapses the introduction text on the homepage (below 1200 px) |
| `generateNewsAccordionItems(news, id)` | One accordion item per published news; Markdown rendered with `marked` |
| `countNews()` | Writes the number of news into the badge |
| `generateTappePageContent(tappe, year, ids, babyRunFormUrl)` | Entry point of `tappe.html`: cards first, then dialogs |
| `generateTappeCards(tappe, year, id, babyRunFormUrl)` | One `card.html` per race, with buttons wired to that race's dialogs |
| `generateModalsForCards(tappe, year, name)` | Fills the dialogs of one kind for every race |
| `generateProgrammaModalBodyContent(gara)`, `generatePercorsoModalBodyContent(gara)`, `generateRegolamentoModalBodyContent(gara)`, `generateClassificaModalBodyContent(gara)` | HTML of each dialog body |
| `generateClassificheHTML(tappe, year, ids)` | Rankings table and trophy links of a year |
| `generateYearsNavTabs(tappe, curYear, id)` | Year tabs |
| `generateMediaCards(tappe, year, id)` | Photo cards of a year, or a "coming soon" bar when there is none |
| `validateFormAndSend(formClass)`, `sendEmail()` | Contact form validation, then a `mailto:` link |

The race is identified everywhere by `gara.location.toLowerCase()` (element ids, dialog ids).

## Data (`src/data/`)

| File | Content |
|---|---|
| `config.json` | `currentYear`, `edition` (Roman numeral), `siteName`, `siteUrl`, `babyRunFormUrl`, `dataYears` (the years that have a `tappe/<year>.json`, three at most) |
| `tappe/<year>.json` | `{ year, gare[], trofeo }`. Each `gara`: `name`, `location`, `date` (text shown), `isoDate` (`YYYY-MM-DD`, used by the countdown), `logo`, `description`, `imgCopertina` (remote cover used by the tappe card), `programma`, `percorso` (`baby`, `nonCompetitiva`, `competitiva.m/f`; `km`, `dislivello`, `img`, `gpx`), `nonCompetitiva` / `competitiva` (`m`, `f`: direct ranking links, optional), `links` (`iscrizioni`, `classifiche`), `regolamento` (PDF path), `foto` (`description`, `copertina`, `category[] { name, link }`). `trofeo`: `individuale`, `squadre`, `links.classifiche` |
| `news.json` | Array, newest first: `title`, `image` (optional), `bodyFile` (Markdown file in `public/news/`) or `body`, `published` (only `true` is shown) |
| `archive-years.json` | Years shown only in `archive.html` |
| `hero.json` | Slides for a future homepage hero; **not read by any page yet**. `video`: `null`, or `{ src, poster }`. `slides[]`: `src` (a `-1600.webp` copy), `alt` (Italian), `focal` (CSS `object-position`) |

Empty strings mean "not available yet": the code disables the button or falls back to another link.

## Images

`tools/optimize-images.py` handles `public/media/**`, `public/images/*_tappe_tile.webp` and
`public/images/courses/*`. For every image it writes three copies next to the original:

```
2026_clusone.webp   →   2026_clusone-480.webp   2026_clusone-960.webp   2026_clusone-1600.webp
```

- The three copies **always exist** (an image is never enlarged: a 900 px original gives 900 px copies),
  so code can build the names without checking.
- Data files keep pointing to the original name. No page uses the copies yet; they are there for the
  `srcset` work of the next phases.
- Originals wider than 1920 px or heavier than 500 KB are compressed in place, once (the tool signs the
  files it writes and never compresses a signed original again).

## Third-party code

| What | Where | Version |
|---|---|---|
| Bootstrap CSS + JS bundle | jsDelivr, all pages | 5.3.3, with integrity hash |
| `marked` (Markdown) | jsDelivr, `index.html` only | not pinned |
| Source Serif 4 | Google Fonts, all pages | — |

## Season rollover

`python tools/new-year.py <year>` updates `config.json` and `archive-years.json`, creates
`tappe/<year>.json` from the previous one, replaces the year and the edition in `index.html`,
`tappe.html`, `iscrizioni.html`, `regolamenti.html`, `contatti.html` and `src/components/sponsor.html`,
and prints the list of manual steps. Details in [CONTENT_GUIDE.md](CONTENT_GUIDE.md).
