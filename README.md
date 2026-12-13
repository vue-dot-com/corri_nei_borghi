# Corri nei Borghi

Sito web del circuito podistico **Corri nei Borghi** — Val Seriana, Bergamo.
Online su <https://corrineiborghi.it>.

È un sito statico: pagine HTML, fogli di stile, JavaScript senza framework e dati in file JSON.
**Non c'è nessuna fase di build**: i file di questo repository sono esattamente quelli che finiscono sul
server.

## Documentazione

| Documento | Lingua | A cosa serve |
|---|---|---|
| [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) | IT | Come aggiornare i contenuti: gare, notizie, foto, classifiche, regolamenti, cambio stagione |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | EN | Come funziona il sito: caricamento delle pagine, mappa dei file, funzioni, dati |
| [docs/HOSTING.md](docs/HOSTING.md) | EN | Server Aruba, `web.config`, cache, pubblicazione |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | EN | Colori, caratteri e componenti grafici, con le regole per usarli |
| [CLAUDE.md](CLAUDE.md) | EN | Regole per lavorare al sito con Claude Code e agenti disponibili |

## Anteprima in locale

Serve solo Python 3. Dalla cartella principale del progetto:

```bash
python tools/serve.py
```

poi apri <http://localhost:8919/>. Aprire i file `.html` con un doppio clic non funziona: le pagine
caricano componenti e dati con `fetch`, che richiede un server.

Usa `tools/serve.py` e non `python -m http.server`: il server semplice di Python non dice al browser
per quanto tenere i file, e il browser dopo una modifica può mescolare la pagina nuova con fogli di
stile e componenti vecchi (impaginazione rotta, riquadri vuoti). Se succede lo stesso, ricarica con
**Ctrl+Maiusc+R**.

L'anteprima non legge `web.config`: tipi di file e cache si possono verificare solo sul sito online
(vedi [docs/HOSTING.md](docs/HOSTING.md)).

## Struttura

```
corri_nei_borghi/
├── index.html, tappe.html, classifiche.html, archive.html,
│   media.html, regolamenti.html, contatti.html, iscrizioni.html
├── styleguide.html          campionario di colori, caratteri e componenti (non è nel menu)
├── web.config               configurazione del server (IIS)
├── robots.txt, sitemap.xml
├── public/
│   ├── style/               fogli di stile: tokens.css, style.css, chrome.css, home*.css, band.css,
│   │                        years.css e uno per pagina (tappe.css, classifiche.css, media.css,
│   │                        regolamenti.css, contatti.css, iscrizioni.css, archive.css)
│   ├── fonts/               caratteri Bitter e Rubik, con le licenze
│   ├── images/              loghi, sponsor, mappe dei percorsi, volantini
│   ├── media/               foto di copertina, per anno e borgo
│   ├── news/                notizie in Markdown
│   └── files/               PDF di regolamenti e classifiche
├── src/
│   ├── components/          pezzi di pagina riutilizzati (menu, footer, schede…)
│   ├── data/                contenuti: config.json, tappe/<anno>.json, news.json…
│   └── javascript/          constants.js (carica i dati), core/ (menu, componenti, date,
│                            immagini, anni, popover, foto della testata), home/ e tappe/
│                            (le parti della home e della pagina Tappe), un file per
│                            ciascuna delle altre pagine
│                            (classifiche.js, media.js, regolamenti.js, contatti.js)
├── tools/                   script da eseguire a mano
├── docs/                    documentazione
└── .claude/agents/          agenti di Claude Code
```

## Strumenti

| Comando | Quando |
|---|---|
| `python tools/new-year.py <anno>` | Una volta l'anno, per aprire la nuova stagione |
| `python tools/optimize-images.py` | Dopo aver aggiunto copertine, mappe di percorso, l'immagine delle tappe, loghi, sponsor o il banner dei comuni |

`optimize-images.py` richiede la libreria Pillow, da installare una volta sola:

```bash
pip install -r tools/requirements.txt
```

Entrambi sono spiegati in [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md).

## Tecnologie

- HTML5, CSS3, JavaScript (moduli ES), nessun framework e nessun build tool
- Bootstrap 5.3.3 (da CDN)
- `marked` 15.0.12 (da CDN, versione fissata) per mostrare le notizie scritte in Markdown
- Caratteri Bitter e Rubik, ospitati sul sito (`public/fonts/`), licenza SIL OFL

## Pubblicazione

Ogni push sul ramo `main` pubblica il sito su Aruba via FTP con GitHub Actions
(`.github/workflows/deploy-ftp.yml`). Le cartelle `.claude/`, `tools/`, `docs/` e i file `README.md` e
`CLAUDE.md` non vengono caricati sul server.

Il lavoro si fa su un ramo a parte e arriva su `main` con una pull request: il modello in
`.github/pull_request_template.md` elenca i controlli da fare prima.
