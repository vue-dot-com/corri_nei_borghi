# Hosting and deploy

## The server

- **Aruba "Hosting Windows Basic"**: IIS 10, unlimited space and traffic, SSL included, **no database**.
- Server-side runtimes exist (PHP 8.3, .NET) but the site does not use them: it is static files only.
- `https://corrineiborghi.it/…` answers with a redirect (301) to `https://www.corrineiborghi.it/…`.
- The server is configured by `web.config` in the repository root. Nothing is set in the Aruba panel.

## Deploy

`.github/workflows/deploy-ftp.yml`: every push to `main` uploads the repository over FTP into
`./corrineiborghi.it/` (credentials are the GitHub secrets `FTP_HOST`, `FTP_USERNAME`, `FTP_PASSWORD`).
Only changed files are uploaded; files deleted from the repository are deleted from the server.

**Not deployed** (the `exclude:` list of the workflow):

| Path | Why |
|---|---|
| `.git*`, `.github/` | repository internals |
| `.claude/` | agents, plans, local settings |
| `tools/` | Python scripts run on the developer's computer |
| `docs/`, `README.md`, `CLAUDE.md` | documentation |

Anything else in the repository becomes public. Keep notes, drafts and secrets out of it or add them to
the list. There are no files to upload by hand.

## `web.config`

### MIME types

IIS serves only the file types it knows. These are declared under `/public`: `.md` (text/plain, the news
articles), `.webp`, `.avif`, `.mp4`, `.woff2`.

> **Rule: every `<mimeMap>` is preceded by `<remove fileExtension="…" />` for the same extension.**
> If the server already knows the type, a second declaration is a configuration error and IIS answers
> **HTTP 500 for the whole site**. The `<remove>` makes the pair safe in both cases.

To serve a new file type, add a `<remove>` + `<mimeMap>` pair in the same block.

### Cache

| Path | Browser cache | Rule for editing |
|---|---|---|
| `public/style`, `public/news`, anything else new under `public` | 10 minutes | edit the file in place |
| `src` (JavaScript, JSON data, HTML components) | 10 minutes | edit the file in place |
| `public/media`, `public/images`, `public/fonts`, `public/files` | 365 days | **new content = new file name** |
| the HTML pages in the root, `robots.txt`, `sitemap.xml` | `no-cache`: revalidated on every visit | edit the file in place |

After the 10 minutes the browser asks the server whether the file changed (`ETag` / `Last-Modified`) and
downloads it again only if it did. So an edit is live for every visitor within about 10 minutes, with no
renaming and no version numbers.

**Pages and their parts can be out of step for up to 10 minutes.** A page is always fresh, but the
stylesheets and components it loads may still be the copies of the visit before. When a change alters
the structure of a component together with its page (e.g. the homepage of redesign Phase 2), a returning
visitor who reloads within 10 minutes of the deploy can see a broken layout once; the next visit is
right. Accepted, because renaming files would cost more than it saves.

Until December 2026 the root pages had no cache header, so browsers kept them for a time they
guessed themselves (often days) and could pair an old page with new scripts. The `no-cache` default at the
top of `web.config` ended this. **Deploy it before a change that removes functions an old page calls**
(Phase 2 removed `startTimer` and the news functions from `utils.js`), and wait a few days, so that the
old pages have left the browsers.

### Why the stylesheet link is `style.css?v=2`

Until November 2026 everything under `/public` was cached for a year, the stylesheet included. To push a
CSS change it had to be copied to a new name (`style_v1.css`). Browsers that visited before still hold
`style.css` and `style_v1.css` and will not ask for them again for up to a year — a server setting cannot
reach a copy that is already in the browser.

`style.css?v=2` is an address no browser has stored, so everybody gets the file with the new 10-minute
rule. **The `?v=2` stays as it is forever; it is never bumped.** `style_v1.css` was deleted.

The same limit applies to anything else served under the old rule: a returning visitor may keep the old
copy of a news article that was edited later, or of an image that was compressed in place, until their
copy expires (at the latest one year after their visit). New files are not affected.

## After a deploy that touches `web.config`

The local preview is a Python server and ignores `web.config`, so this can only be checked live.
Do it as soon as the deploy finishes:

1. Open <https://www.corrineiborghi.it/>. If it shows an error 500, **revert the commit** and push.
2. Check the headers:

   ```bash
   curl -sI "https://www.corrineiborghi.it/public/style/style.css?v=2" | grep -i "cache-control\|content-type"
   ```
   expected: `cache-control: max-age=600`, `content-type: text/css`

   ```bash
   curl -sI https://www.corrineiborghi.it/src/data/config.json | grep -i cache-control
   ```
   expected: `cache-control: max-age=600`

   ```bash
   curl -sI https://www.corrineiborghi.it/public/images/2026_tappe_tile.webp | grep -i "cache-control\|content-type"
   ```
   expected: `cache-control: max-age=31536000`, `content-type: image/webp`

   ```bash
   curl -sI https://www.corrineiborghi.it/public/fonts/rubik-400.woff2 | grep -i "cache-control\|content-type"
   ```
   expected: `cache-control: max-age=31536000`, `content-type: font/woff2`

3. Open the homepage and the tappe page: news articles (`.md`) and photos (`.webp`) must load, and the
   text must be in the site fonts (Rubik, with headings in Bitter), not in the browser's default ones.

## History

- 2025-06: `/public` cached for 365 days.
- 2026-07-19: a first attempt to split the cache by folder was deployed and reverted the same evening
  (commits `86e6365`, `685df75`); on 2026-07-22 the stylesheet was copied to `style_v1.css` instead.
- 2026-11: cache split by folder as described above, `<remove>` before every
  MIME map, new MIME types for `.avif`, `.mp4`, `.woff2`.
