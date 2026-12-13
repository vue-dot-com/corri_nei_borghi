# Guida ai contenuti

Ricette passo-passo per aggiornare il sito. Non serve toccare il codice: i contenuti stanno nei file
`.json` di `src/data/` e nelle cartelle di `public/`.

**Prima di cominciare**

- Prova sempre in locale prima di pubblicare (vedi [README](../README.md#anteprima-in-locale)).
- Nei file `.json` una stringa vuota `""` significa "non ancora disponibile": il sito disattiva il
  pulsante o usa un link alternativo. Non cancellare i campi, lasciali vuoti.
- Dopo la pubblicazione le modifiche a testi e dati sono visibili a tutti entro circa 10 minuti.
- **Immagini e PDF restano nella memoria del browser per un anno.** Se devi sostituirne uno con un
  contenuto diverso, dagli un nome nuovo e aggiorna il riferimento nel `.json`.

In questa guida `<anno>` è l'anno della stagione (`currentYear` in `src/data/config.json`) e `<borgo>` è
il nome del paese in minuscolo (`vertova`, `clusone`, …).

---

## Modificare o aggiungere una gara

File: `src/data/tappe/<anno>.json`, elenco `gare` (in ordine di data).

| Campo | Cosa contiene |
|---|---|
| `name`, `location`, `description` | nome della gara, borgo, testo della scheda |
| `date` | data come appare sul sito, es. `"11 Luglio"` |
| `isoDate` | la stessa data in formato `AAAA-MM-GG`, es. `"2026-07-11"`. **Serve al conto alla rovescia: se manca o è sbagliata il conto alla rovescia non funziona** |
| `logo` | logo della gara, in `public/images/logos/` |
| `imgCopertina` | immagine della scheda, usata solo se `foto.copertina` è vuoto |
| `programma` | orari di partenza, ritrovo, parcheggi, docce, ristoro, altro |
| `percorso` | per `baby`, `nonCompetitiva`, `competitiva` (`m` e `f`): `km`, `dislivello`, `img` (mappa in `public/images/courses/`) |
| `links.iscrizioni` | link Endu per iscriversi. Vuoto = pulsante "Iscriviti" disattivato |
| `links.classifiche` | link Endu ai risultati |
| `regolamento` | PDF del regolamento (vedi sotto) |
| `foto` | copertina e album (vedi sotto) |

Per aggiungere una gara copia un blocco `{ … }` esistente, incollalo nella posizione giusta e modifica i
valori. Il `location` deve essere unico nell'anno.

## Pubblicare una notizia

1. Scrivi il testo in un file Markdown in `public/news/`, con nome `AAAAMMGG_titolo-breve.md`.
2. Aggiungi una voce **in cima** a `src/data/news.json`:

   ```json
   {
     "title": "🏃 Titolo della notizia",
     "image": "public/media/<anno>/<borgo>/<anno>_<borgo>.webp",
     "bodyFile": "public/news/AAAAMMGG_titolo-breve.md",
     "published": true
   }
   ```

   - `image` è facoltativa (`""` per non mostrarla): senza immagine la scheda mostra la striscia
     della bandiera.
   - Con `"published": false` la notizia resta nascosta: utile per prepararla in anticipo.

   In home ogni notizia è una scheda: titolo, immagine e le prime righe del **primo paragrafo** del
   testo (titoli, tabelle e immagini vengono saltati). Scrivi quindi un primo paragrafo che si legga
   bene anche da solo. Le prime 6 notizie sono visibili, le altre compaiono con "Mostra tutte le news".

Per il resoconto di una tappa c'è l'agente `news-tappa` di Claude Code ("scrivi la news di Vertova"):
recupera le classifiche da Endu, scrive l'articolo e lo registra con `published: false`. Rileggilo
sempre prima di metterlo a `true`.

## Aggiungere le foto di una tappa

1. Salva la foto di copertina in formato WebP come `public/media/<anno>/<borgo>/<anno>_<borgo>.webp`.
2. Esegui l'ottimizzazione (vedi "Ottimizzare le immagini").
3. In `src/data/tappe/<anno>.json`, nella gara, compila `foto`:

   ```json
   "foto": {
     "description": "Foto a cura di …",
     "copertina": "public/media/<anno>/<borgo>/<anno>_<borgo>.webp",
     "category": [
       { "name": "Album 1", "link": "https://photos.app.goo.gl/…" },
       { "name": "Baby Run", "link": "https://photos.app.goo.gl/…" }
     ]
   }
   ```

   Con un solo album appare un pulsante "Foto"; con più album il pulsante "Foto" apre un menu con il
   nome di ogni album.
   La tappa compare nella pagina Media quando almeno un album ha il link, con la copertina e il testo
   di `description`. Se nessuna gara dell'anno ha album, la pagina mostra un messaggio al posto delle
   schede.

## Ottimizzare le immagini

Da eseguire ogni volta che aggiungi una copertina, un'immagine `…_tappe_tile.webp`, una mappa di
percorso, il logo di una tappa, un'immagine degli sponsor o il banner dei comuni. La prima volta installa la libreria necessaria:

```bash
pip install -r tools/requirements.txt
```

Poi, dalla cartella principale del progetto:

```bash
python tools/optimize-images.py
```

Lo strumento:

- crea accanto a copertine, `…_tappe_tile` e mappe tre copie più leggere (`-480`, `-960`, `-1600`);
- converte davvero in WebP le immagini che sono JPEG o PNG con il nome cambiato in `.webp` (rinominare
  un file non lo alleggerisce) e comprime gli originali troppo grandi, una volta sola. Loghi delle tappe,
  sponsor, banner e foto della pagina Contatti vengono anche rimpiccioliti alla misura che serve;
- elimina dalle foto i dati nascosti (fotocamera, posizione GPS);
- alla fine stampa quanto spazio ha risparmiato.

Per vedere cosa farebbe senza modificare nulla: `python tools/optimize-images.py --dry-run`.

Nei file `.json` continua a indicare sempre il file originale (`2026_clusone.webp`), mai le copie.

Se sostituisci una foto con un'altra **mantenendo lo stesso nome**, le copie vecchie restano: rigenerale
con `python tools/optimize-images.py --force public/media/<anno>/<borgo>` (ma, per via della memoria del
browser, è meglio usare un nome nuovo).

## Classifiche

- **Risultati su Endu** (caso normale): metti il link in `links.classifiche` della gara. Vale per tutte
  e quattro le classifiche.
- **Link separati o PDF**: compila `nonCompetitiva.m`, `nonCompetitiva.f`, `competitiva.m`,
  `competitiva.f` con il link diretto, oppure con il percorso di un PDF caricato in
  `public/files/rankings/`. Se compilati hanno la precedenza su `links.classifiche`.
- **Classifica del circuito**: in fondo al file, `trofeo.links.classifiche` (oppure `trofeo.individuale`
  e `trofeo.squadre` per link separati).

Nella pagina Classifiche ogni gara ha un pulsante "Apri le classifiche" che porta alla pagina Endu
della gara (`links.classifiche`), dal giorno della gara; prima, o se non c'è nessun link, la scheda
mostra "Classifiche dopo la gara". Se compili anche i link separati (`nonCompetitiva`, `competitiva`),
il pulsante apre un menu con quei file e con "Tutti i risultati su Endu". Se la classifica individuale e quella a squadre del circuito portano
alla stessa pagina, compare una sola scheda per entrambe. Le edizioni dal 2011 al 2023 sono in `archive.html`, scritte a mano.

## Regolamenti

- **Regolamento di una tappa**: carica il PDF come `public/files/regulations/<anno>_<borgo>.pdf` e
  scrivi quel percorso nel campo `regolamento` della gara. Nella pagina Regolamenti ogni gara ha la sua
  scheda; se il campo è vuoto la scheda resta, con la scritta "In arrivo".
- **Regolamento del circuito**: carica `public/files/regulations/<anno>_circuito.pdf`. La grande scheda
  rossa in cima a `regolamenti.html` punta a quel nome. Il testo del regolamento si modifica
  direttamente in `regolamenti.html` (una sezione `cnb-rules__section` per argomento).

## Modulo Baby Run

Il link del modulo Google è in un solo punto: `babyRunFormUrl` in `src/data/config.json`. Lo usano le
schede delle tappe e la pagina Iscrizioni (`iscrizioni.html`), che è la pagina delle preiscrizioni
alla Baby Run: non è nel menu, ci si arriva dalla notizia delle preiscrizioni. Le gare si prenotano su
Endu dalla scheda di ogni tappa.

## Contatti

Il modulo di `contatti.html` non invia nulla: apre il programma di posta di chi scrive, con il messaggio
già compilato, verso l'indirizzo del circuito. Indirizzo della sede e codice fiscale della scheda a destra
sono scritti in `contatti.html` (come nel footer).

## Immagini della home (hero)

`src/data/hero.json` elenca le foto della testata della home: si alternano ogni 7 secondi con un lento
zoom (chi ha chiesto al sistema "meno animazioni" vede solo la prima). L'ordine del file è l'ordine di
apparizione; la prima foto è quella che si carica subito, quindi scegli la più bella. Ogni voce ha:

- `src`: la copia `-1600.webp` di una copertina;
- `alt`: una breve descrizione in italiano;
- `focal`: il punto della foto che deve restare visibile quando viene ritagliata (es. `"center 40%"`).

Per usare un video al posto delle foto, imposta `"video": { "src": "public/media/….mp4", "poster":
"public/media/….webp" }` (video muto, in loop, leggero: pochi MB). Con `"video": null` tornano le foto.

## Il resto della home

Quasi tutta la home si aggiorna da sola dai dati della stagione (`src/data/tappe/<anno>.json`):

- **conto alla rovescia** e scheda **"Prossima tappa"**: la prima gara con `isoDate` uguale o
  successivo a oggi. Nel giorno della gara compare "Ci vediamo questa sera a …". Finite le gare, la
  scheda diventa "Ci vediamo nel <anno+1>!" con il link alla classifica finale (`trofeo.individuale`,
  altrimenti `trofeo.links.classifiche`);
- **striscia delle tappe**: una puntina per gara, con la copertina (`foto.copertina`, altrimenti
  `imgCopertina`); cliccando la foto si apre la scheda della gara nella pagina Tappe. Dopo la gara
  compaiono i link "Classifica" (`links.classifiche`) e "Foto" (se c'è almeno un album);
- **numeri**: edizione (da `edition` in `config.json`), numero di borghi, km di tutte le gare
  sommati: Baby Run (ogni categoria), non competitiva, competitiva femminile e maschile. Conta solo
  le distanze con l'unità (`"700 mt"`, `"1,2 km"`): un `"700"` da solo non viene sommato;
- la scheda "Prossima tappa" mostra i km della competitiva (femminile e maschile, es.
  "4,5 km F · 6 km M") e la prima partenza se i campi contengono un numero
  (es. `"6,4 km"`, `"130m"`, `"18:45"`); se no il valore viene nascosto.

I testi fissi (titolo, lettera del direttivo, etichette) sono in `index.html`; la lettera ha date
scritte a mano da aggiornare a ogni stagione.

## La pagina Tappe

Anche la pagina Tappe si costruisce dai dati della stagione, una scheda per gara:

- **foto**: `foto.copertina`, altrimenti `imgCopertina`. Dietro al titolo di ogni pagina interna
  (Tappe, Classifiche, Media, Regolamenti, Contatti, Iscrizioni, Archivio) c'è la stessa foto: quella
  della prossima gara dell'anno in corso (dell'ultima, finita la stagione). Senza foto il titolo resta
  su fondo bordeaux;
- **etichette**: km della non competitiva, km della competitiva femminile e maschile (es.
  "4,5 km F · 6 km M"; un solo valore se sono uguali), orario della Baby Run come "Prima partenza".
  Un'etichetta senza un numero leggibile non compare;
- **Programma, Percorso, Regolamento, Classifiche** aprono una finestra con i dati della gara; le
  righe vuote non vengono mostrate. Percorso ha una sezione apribile per gara (Baby Run, non
  competitiva, competitiva femminile, competitiva maschile); le mappe hanno tutte la stessa cornice e
  si aprono a tutta grandezza toccandole. Mappa e GPX della competitiva valgono per entrambe, se non
  sono indicati in `competitiva.f` / `competitiva.m`. Classifiche: i link `nonCompetitiva` / `competitiva` se ci sono,
  altrimenti `links.classifiche`;
- **Iscrizione** (`links.iscrizioni`) e **Iscrizione Baby Run** (`babyRunFormUrl` in `config.json`):
  disattivati se il link è vuoto.

I testi fissi della scheda e delle finestre sono in `tappe.html`, dentro i `<template>`.

## Passare alla nuova stagione

```bash
python tools/new-year.py 2027
```

Lo script aggiorna anno ed edizione in `config.json` e nelle pagine, sposta l'anno più vecchio
nell'archivio, crea `src/data/tappe/2027.json` partendo dalle gare dell'anno prima (con date e link
svuotati) e alla fine **stampa l'elenco delle cose da fare a mano**: date delle gare, testi con le date
in `index.html` e `regolamenti.html`, nuove immagini (`2027_tappe_tile.webp`,
`2027_banner_comuni.webp`: se ha misure diverse, aggiorna `width` e `height` in
`src/components/sponsor.html`), regolamento del circuito, ottimizzazione delle immagini, foto della home.

Controlla tutto con `git diff` prima di pubblicare.

## Pubblicare

Il sito va online da solo quando le modifiche arrivano sul ramo `main` di GitHub (dettagli in
[HOSTING.md](HOSTING.md)). Non c'è nulla da caricare a mano.
