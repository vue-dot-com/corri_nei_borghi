/**
 * classifiche.js — the rankings of one year on classifiche.html: the two circuit rankings
 * (individual, teams; one combined card when both are on the same page) and one row per race
 * with an "Apri le classifiche" link (Endu), or a menu when the race has its own ranking files.
 *
 * Used by: classifiche.html.
 * Reads:   one Tappa of constants.js (src/data/tappe/<year>.json): trofeo.individuale,
 *          trofeo.squadre, trofeo.links.classifiche; for each race nonCompetitiva.f/m,
 *          competitiva.f/m (direct links, often PDFs, optional) and links.classifiche (Endu).
 *          The words are in classifiche.html: <template id="result-row"> and the trophy cards.
 *
 * A race that has not been run yet shows "Classifiche dopo la gara" instead of links.
 * The look is in public/style/classifiche.css.
 */

import { parseIsoDate, startOfDay } from "./core/dates.js";
import { createPin } from "./core/race.js";

/**
 * Fills the page for one year: the year in the title, the trophy links, the race rows.
 * @param {import("./constants.js").Tappa} yearData - The year to show.
 * @param {{ yearId: string, trophyId: string, listId: string }} ids - Ids of the page elements.
 */
export function renderClassifiche(yearData, ids) {
  document.getElementById(ids.yearId).textContent = String(yearData.year);
  fillTrophies(document.getElementById(ids.trophyId), yearData.trofeo || {});

  const template = document.getElementById("result-row");
  const today = startOfDay().getTime();
  const rows = yearData.gare.map((gara) => {
    const done = parseIsoDate(gara.isoDate).getTime() <= today;
    return buildRow(template, gara, done);
  });
  document.getElementById(ids.listId).replaceChildren(...rows);
}

/**
 * Points the trophy cards to their rankings: the direct link when set, the circuit page on
 * Endu otherwise. When both rankings are on the same page, one combined card ("both") replaces
 * the two. A card without any link is disabled.
 * @param {HTMLElement} container - Element holding the [data-trofeo] links.
 * @param {import("./constants.js").Trofeo} trofeo
 */
function fillTrophies(container, trofeo) {
  const fallback = (trofeo.links && trofeo.links.classifiche) || "";
  const urls = {
    individuale: trofeo.individuale || fallback,
    squadre: trofeo.squadre || fallback,
  };
  urls.both = urls.individuale;
  const same = urls.individuale === urls.squadre;
  container.querySelectorAll("[data-trofeo]").forEach((link) => {
    const key = link.dataset.trofeo;
    // hidden, not removed: the cards are filled again when the visitor picks another year
    link.hidden = same ? key !== "both" : key === "both";
    setLink(link, urls[key]);
  });
}

/**
 * Builds the row of one race from the template.
 * @param {HTMLTemplateElement} template - #result-row.
 * @param {import("./constants.js").Gara} gara
 * @param {boolean} done - True when the race day is today or past.
 * @returns {HTMLLIElement}
 */
function buildRow(template, gara, done) {
  const row = template.content.firstElementChild.cloneNode(true);
  const field = (name) => row.querySelector(`[data-field="${name}"]`);

  field("pin").replaceWith(createPin(gara.isoDate));
  field("location").textContent = gara.location;
  field("name").textContent = gara.name;

  const endu = (done && gara.links && gara.links.classifiche) || "";
  const files = done ? rankingFiles(gara) : {};
  const hasFiles = Object.values(files).some(Boolean);

  if (!endu && !hasFiles) {
    field("links").remove();
    return row;
  }
  field("later").remove();

  if (!hasFiles) {
    // The usual case: every category is on the race's Endu page
    field("open").href = endu;
    field("menu").remove();
    return row;
  }
  field("open").remove();
  const urls = { ...files, endu };
  row.querySelectorAll("[data-link]").forEach((link) => {
    const url = urls[link.dataset.link];
    if (url) {
      link.href = url;
    } else {
      link.parentElement.remove();
    }
  });
  return row;
}

/**
 * The race's own ranking files (nonCompetitiva / competitiva, f / m: PDFs or direct links, rarely
 * set), keyed like the [data-link] menu items of the template. When the women's and men's link
 * are the same file it is given once, under "nc" or "c".
 * @param {import("./constants.js").Gara} gara
 * @returns {{ nc?: string, ncF?: string, ncM?: string, c?: string, cF?: string, cM?: string }}
 */
function rankingFiles(gara) {
  const files = {};
  [
    ["nc", gara.nonCompetitiva],
    ["c", gara.competitiva],
  ].forEach(([key, pair]) => {
    const f = (pair && pair.f) || "";
    const m = (pair && pair.m) || "";
    if (f && f === m) {
      files[key] = f;
    } else {
      files[`${key}F`] = f;
      files[`${key}M`] = m;
    }
  });
  return files;
}

/**
 * Points a link to a URL, or disables it when the URL is empty.
 * @param {HTMLAnchorElement} link
 * @param {string} url
 */
function setLink(link, url) {
  if (url) {
    link.href = url;
    link.classList.remove("disabled");
    link.removeAttribute("aria-disabled");
  } else {
    link.classList.add("disabled");
    link.setAttribute("aria-disabled", "true");
    link.removeAttribute("href");
  }
}
