# Corri nei Borghi — rules for AI-assisted work

Website of the running circuit "Corri nei Borghi" (Val Seriana, Bergamo): <https://corrineiborghi.it>.
One developer maintains it. Keep every change small, plain and documented.

Read first: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (how the site works),
[docs/HOSTING.md](docs/HOSTING.md) (server, cache, deploy),
[docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) (colours, fonts, components),
[docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) (how content is added, in Italian).

## Hard constraints

1. **No build step.** Plain HTML, CSS and vanilla JavaScript (ES modules). No npm, bundler, framework or
   TypeScript. Libraries come from a CDN with a pinned version, or are vendored as files.
2. **The repository is the site.** A push to `main` uploads it as-is over FTP. Whatever is not excluded in
   `.github/workflows/deploy-ftp.yml` becomes public.
3. **Static hosting** (Aruba Hosting Windows Basic, IIS, no database). No server-side code.
4. **Bootstrap 5.3.3 stays.** Modals, offcanvas, grid and form validation depend on it.
5. **The brand is fixed**: colours and lettering follow the logo and the flyer. Use the variables of
   `public/style/tokens.css`, never a literal colour or font, and check the contrast table in
   [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) before putting text on a colour.

## Conventions

- **Relative paths only** for pages, components, data and assets (`src/...`, `public/...`, never `/src/...`).
  The site must work from any folder and from any static server.
- **No year or edition in JavaScript or CSS.** They come from `src/data/config.json` (`currentYear`,
  `edition`). The literal year / edition appear only in the HTML files that `tools/new-year.py` rewrites
  (list in that script). A new HTML file containing the year must be added to that list.
- **Content is data.** Races are in `src/data/tappe/<year>.json`, news in `src/data/news.json` +
  `public/news/*.md`. Do not hard-code content in JavaScript.
- **One file, one responsibility, about 300 lines at most.** Every file starts with a comment: what it
  does, which pages use it, which data it reads. Every function has JSDoc.
- **Languages:** Italian for everything a visitor reads, for `README.md` and `docs/CONTENT_GUIDE.md`.
  English for code, comments and the other documents.
- **Images:** after adding a cover, a tappe tile, a course map, a stage logo, a sponsor image or the
  banner, run `python tools/optimize-images.py`. It creates the `-480` / `-960` / `-1600` copies (covers,
  tiles, maps) and re-encodes as real WebP, scaled down, every original that is a renamed JPEG / PNG or
  too heavy. Data files always point to
  the original file name; only `src/data/hero.json` points to a `-1600` copy.

## Cache (read before renaming or replacing a file)

- `public/style`, `public/news` and `src` are cached for **10 minutes**: just edit the file.
  Never rename a file or add `?v=` to get past the cache.
- `public/media`, `public/images`, `public/fonts`, `public/files` are cached for **one year**: never
  replace a file there with different content under the same name — give it a new name.
- The stylesheet link is `public/style/style.css?v=2`. The `?v=2` is permanent and is never bumped;
  [docs/HOSTING.md](docs/HOSTING.md) explains why it exists.
- `web.config`: every `<mimeMap>` needs a `<remove>` for the same extension before it. A duplicate map
  takes the whole site down with HTTP 500, and the local preview cannot show it.

## How to check a change

- Preview: launch configuration `static` in `.claude/launch.json` (`python tools/serve.py 8919`), then
  `http://localhost:8919/`. Not `python -m http.server`: it sends no cache header and the browser mixes
  new pages with old cached stylesheets and components.
- Check **all eight pages**, not only the one you changed: they share the stylesheets,
  `src/javascript/core/` and the components. After a CSS change also open `styleguide.html`. Console clean, no failed request, 375 / 768 / 1280 px. The `site-qa` agent does this.
- The preview is Python, production is IIS: MIME types and cache headers can only be checked on the live
  site after the deploy.

## Agents (`.claude/agents/`)

| Agent        | Job                                                                                                 | Writes                               |
| ------------ | --------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `news-tappa` | Writes the recap article of a stage (Italian) and registers it in `news.json`                       | `public/news/`, `src/data/news.json` |
| `site-qa`    | Opens every page at three widths, checks console, network and functions, returns a pass/fail report | nothing                              |
| `docs-sync`  | Compares the documentation with the code and fixes the documentation                                | `README.md`, `CLAUDE.md`, `docs/`    |

## Workflow

- A change is not finished until the documents it touches are updated.
- **Do not commit, push or deploy.** The developer reviews every change and commits it. Agents never do, they only suggest a meaningful commit to use.
