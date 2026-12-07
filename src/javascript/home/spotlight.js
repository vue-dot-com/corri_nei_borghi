/**
 * spotlight.js — the "Prossima tappa" card of the homepage, or the end-of-season card when no
 * race is left.
 *
 * Used by: index.html.
 * Reads:   the current year of constants.js (races and trofeo). The words of the card are in
 *          index.html, in <template id="spotlight-next"> and <template id="spotlight-offseason">;
 *          this file fills their [data-field] elements and never writes visitor text itself.
 */

import { getNextGara } from "../core/dates.js";
import { createResponsiveImage } from "../core/images.js";
import {
  coverOf,
  createPin,
  formatNumber,
  parseKm,
  parseMeters,
  tappaUrl,
} from "../core/race.js";

/** The cover is half the container on large windows, full width below. */
const COVER_SIZES = "(min-width: 992px) 640px, 100vw";

/**
 * Renders the spotlight card into a container.
 * @param {import("../constants.js").Tappa} yearData - The current year.
 * @param {string} containerId - Id of the element that receives the card.
 */
export function renderSpotlight(yearData, containerId) {
  const container = document.getElementById(containerId);
  const next = getNextGara(yearData.gare);
  const card = next
    ? buildNextCard(next.gara)
    : buildOffseasonCard(yearData);
  container.replaceChildren(card);
}

/**
 * Clones a <template> of the page.
 * @param {string} id - Id of the template.
 * @returns {DocumentFragment}
 */
function cloneTemplate(id) {
  return document.getElementById(id).content.cloneNode(true);
}

/**
 * The element of a cloned template marked data-field="name".
 * @param {ParentNode} root
 * @param {string} name
 * @returns {HTMLElement | null}
 */
function field(root, name) {
  return root.querySelector(`[data-field="${name}"]`);
}

/**
 * Puts the cover image of a race into the media box of the card.
 * @param {ParentNode} root - The cloned template.
 * @param {import("../constants.js").Gara} gara
 */
function fillCover(root, gara) {
  const cover = coverOf(gara);
  const box = field(root, "cover");
  if (cover) {
    box.appendChild(
      createResponsiveImage(cover, `${gara.name} — ${gara.location}`, COVER_SIZES),
    );
  }
}

/**
 * Builds the card of the next race.
 * @param {import("../constants.js").Gara} gara
 * @returns {DocumentFragment}
 */
function buildNextCard(gara) {
  const root = cloneTemplate("spotlight-next");
  fillCover(root, gara);
  field(root, "pin").replaceWith(createPin(gara.isoDate));
  field(root, "location").textContent = gara.location;
  field(root, "name").textContent = gara.name;
  field(root, "description").textContent = gara.description;
  field(root, "dettagli").href = tappaUrl(gara);

  const logo = field(root, "logo");
  if (gara.logo) {
    logo.src = gara.logo;
  } else {
    logo.remove();
  }

  // Badges: the template holds one per value; a value that cannot be read hides its badge
  const competitiva = (gara.percorso && gara.percorso.competitiva) || {};
  const km = parseKm(competitiva.m && competitiva.m.km);
  const dislivello = parseMeters(competitiva.m && competitiva.m.dislivello);
  const partenza = gara.programma && gara.programma.partenzaBaby;
  fillBadge(root, "km", km === null ? "" : `${formatNumber(km)} km`);
  fillBadge(root, "dislivello", dislivello === null ? "" : `${formatNumber(dislivello)} m`);
  fillBadge(root, "partenza", partenza || "");

  const iscrizioni = field(root, "iscrizioni");
  if (gara.links && gara.links.iscrizioni) {
    iscrizioni.href = gara.links.iscrizioni;
  } else {
    // Registrations not open yet: a disabled link that cannot be followed
    iscrizioni.classList.add("disabled");
    iscrizioni.setAttribute("aria-disabled", "true");
    iscrizioni.removeAttribute("href");
  }
  return root;
}

/**
 * Writes a value into its badge, or removes the badge when the value is empty.
 * @param {ParentNode} root - The cloned template.
 * @param {string} name - Badge name: data-badge in the template.
 * @param {string} value
 */
function fillBadge(root, name, value) {
  const badge = root.querySelector(`[data-badge="${name}"]`);
  if (!badge) {
    return;
  }
  if (value) {
    badge.querySelector("[data-value]").textContent = value;
  } else {
    badge.remove();
  }
}

/**
 * Builds the end-of-season card: next year, final ranking, photos.
 * The cover is the photo of the last race.
 * @param {import("../constants.js").Tappa} yearData
 * @returns {DocumentFragment}
 */
function buildOffseasonCard(yearData) {
  const root = cloneTemplate("spotlight-offseason");
  const last = yearData.gare[yearData.gare.length - 1];
  if (last) {
    fillCover(root, last);
  }
  field(root, "nextYear").textContent = String(Number(yearData.year) + 1);
  const trofeo = yearData.trofeo || {};
  const classifica =
    trofeo.individuale || (trofeo.links && trofeo.links.classifiche) || "";
  const link = field(root, "classifica");
  if (classifica) {
    link.href = classifica;
  } else {
    link.remove();
  }
  return root;
}
