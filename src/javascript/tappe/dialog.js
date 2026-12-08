/**
 * dialog.js — the one shared dialog of tappe.html. The four info buttons of every card open it
 * (Programma, Percorso, Regolamento, Classifiche); it is filled with that race's data when it opens.
 *
 * Used by: tappe.html.
 * Reads:   the current year of constants.js. The words are in tappe.html, in
 *          <template id="dialog-programma">, "dialog-percorso", "dialog-regolamento",
 *          "dialog-classifica"; this file fills their [data-row] / [data-field] / [data-link]
 *          elements and removes the rows that have no value. Values are written as text, never HTML.
 */

import { createResponsiveImage } from "../core/images.js";
import { formatNumber, parseKm } from "../core/race.js";

/** Course maps: the dialog is at most 800 px wide. */
const MAP_SIZES = "(min-width: 992px) 720px, 100vw";

/** Fills the body of the dialog for one kind of button. */
const FILLERS = {
  programma: fillProgramma,
  percorso: fillPercorso,
  regolamento: fillRegolamento,
  classifica: fillClassifica,
};

/**
 * Wires the shared dialog: on opening, it reads which button opened it (data-dialog = kind,
 * data-gara = position of the race) and fills title and body.
 * @param {import("../constants.js").Tappa} yearData - The current year.
 * @param {string} dialogId - Id of the dialog (#tappa-dialog).
 */
export function wireTappaDialog(yearData, dialogId) {
  const dialog = document.getElementById(dialogId);
  const title = dialog.querySelector(".modal-title");
  const body = dialog.querySelector(".modal-body");

  dialog.addEventListener("show.bs.modal", (event) => {
    const button = event.relatedTarget;
    const gara = button && yearData.gare[Number(button.dataset.gara)];
    const fill = button && FILLERS[button.dataset.dialog];
    if (!gara || !fill) {
      return;
    }
    title.textContent = `${button.textContent.trim()} · ${gara.location}`;
    const content = document
      .getElementById(`dialog-${button.dataset.dialog}`)
      .content.cloneNode(true);
    fill(content, gara);
    body.replaceChildren(content);
    body.scrollTop = 0;
  });
}

/**
 * Writes values into the rows of a cloned template: each [data-row="name"] gets its value in its
 * [data-value] child (or in itself); a row whose value is empty is removed.
 * @param {ParentNode} root
 * @param {Object<string, string>} values
 */
function fillRows(root, values) {
  root.querySelectorAll("[data-row]").forEach((row) => {
    const value = values[row.dataset.row];
    if (!value) {
      row.remove();
      return;
    }
    (row.querySelector("[data-value]") || row).textContent = value;
  });
}

/**
 * Programma: start times, meeting point, parking, showers, refreshments, other notes.
 * @param {DocumentFragment} root
 * @param {import("../constants.js").Gara} gara
 */
function fillProgramma(root, gara) {
  const p = gara.programma || {};
  const competitiva = p.partenzaCompetitiva || {};
  fillRows(root, {
    partenzaBaby: p.partenzaBaby,
    partenzaNonCompetitiva: p.partenzaNonCompetitiva,
    partenzaCompetitivaF: competitiva.f,
    partenzaCompetitivaM: competitiva.m,
    ritrovo: p.ritrovo,
    parcheggi: p.parcheggi,
    docce: p.docce,
    ristoro: p.ristoro,
    altro: p.altro,
  });
}

/**
 * Percorso: one accordion item per race (Baby Run, non competitiva, competitiva femminile,
 * competitiva maschile) with length, climb, course map (-960 copy, link to the full size) and GPX
 * link. The header shows the length when the field starts with it. An item with nothing to show is removed; the first one left
 * is open.
 * @param {DocumentFragment} root
 * @param {import("../constants.js").Gara} gara
 */
function fillPercorso(root, gara) {
  const percorso = gara.percorso || {};
  const competitiva = percorso.competitiva || {};
  // Map and GPX of the competitive race are shared by women and men; some years keep them per side
  const side = (key) => {
    const data = competitiva[key] || {};
    return {
      km: data.km,
      dislivello: data.dislivello,
      img: data.img || competitiva.img,
      gpx: data.gpx || competitiva.gpx,
    };
  };
  const sections = {
    baby: percorso.baby || {},
    nonCompetitiva: percorso.nonCompetitiva || {},
    competitivaF: side("f"),
    competitivaM: side("m"),
  };

  root.querySelectorAll("[data-section]").forEach((section) => {
    const data = sections[section.dataset.section] || {};
    const label = section.querySelector('[data-field="label"]').textContent.trim();

    const map = section.querySelector('[data-row="img"]');
    if (data.img) {
      const link = map.querySelector('[data-field="mapLink"]');
      link.href = data.img;
      link.appendChild(
        createResponsiveImage(data.img, `Mappa del percorso ${label} di ${gara.location}`, MAP_SIZES),
      );
    } else {
      map.remove();
    }
    const gpx = section.querySelector('[data-row="gpx"]');
    if (data.gpx) {
      gpx.href = data.gpx;
    } else {
      gpx.remove();
    }

    fillRows(section.querySelector("dl"), { km: data.km, dislivello: data.dislivello });
    // Only a field that starts with the length ("4,5 km", "6.4 km (4 giri…)"): in texts like
    // "Under 8: 700 mt | 12-13 anni: 1,2 km" the first km is not the length of the race
    const km = /^\s*\d+(?:[.,]\d+)?\s*km\b/i.test(data.km || "") ? parseKm(data.km) : null;
    section.querySelector('[data-field="summary"]').textContent =
      km === null ? "" : `${formatNumber(km)} km`;

    if (!section.querySelector("dd, img, a[href]")) {
      section.remove();
    }
  });

  openFirstItem(root);
}

/**
 * Opens the first accordion item of a cloned template (the template has them all closed).
 * @param {ParentNode} root
 */
function openFirstItem(root) {
  const first = root.querySelector(".accordion-item");
  if (first) {
    const button = first.querySelector(".accordion-button");
    button.classList.remove("collapsed");
    button.setAttribute("aria-expanded", "true");
    first.querySelector(".accordion-collapse").classList.add("show");
  }
}

/**
 * Regolamento: the PDF link, or the "not available yet" sentence.
 * @param {DocumentFragment} root
 * @param {import("../constants.js").Gara} gara
 */
function fillRegolamento(root, gara) {
  const link = root.querySelector('[data-field="pdf"]');
  const missing = root.querySelector('[data-field="missing"]');
  if (gara.regolamento) {
    link.href = gara.regolamento;
    missing.remove();
  } else {
    link.remove();
  }
}

/**
 * Classifiche: four links (non competitiva / competitiva, women / men). Each goes to its own
 * ranking when the data has one, to the race's results page on Endu otherwise. Without the
 * results page the links are replaced by the "not available yet" sentence.
 * @param {DocumentFragment} root
 * @param {import("../constants.js").Gara} gara
 */
function fillClassifica(root, gara) {
  const fallback = (gara.links && gara.links.classifiche) || "";
  const nc = gara.nonCompetitiva || {};
  const c = gara.competitiva || {};
  const urls = { ncF: nc.f, ncM: nc.m, cF: c.f, cM: c.m };
  const missing = root.querySelector('[data-field="missing"]');
  const links = root.querySelector('[data-field="links"]');

  if (!fallback && !Object.values(urls).some(Boolean)) {
    links.remove();
    return;
  }
  missing.remove();
  root.querySelectorAll("[data-link]").forEach((link) => {
    const url = urls[link.dataset.link] || fallback;
    if (url) {
      link.href = url;
    } else {
      link.remove();
    }
  });
}
