/**
 * cards.js — the stage cards of tappe.html: one card per race of the year, with cover, date
 * pin, badges, the four info buttons and the registration buttons.
 *
 * Used by: tappe.html.
 * Reads:   the current year of constants.js and config.babyRunFormUrl. The words of a card are in
 *          tappe.html, <template id="tappa-card">; this file fills its [data-field] elements.
 *
 * Each card is <li id="tappa-<borgo>">: the homepage links to tappe.html#tappa-<borgo>.
 * The four info buttons open the shared dialog (tappe/dialog.js) and carry the race's position
 * in data-gara. The look is in public/style/tappe.css.
 */

import { getNextGara } from "../core/dates.js";
import { createResponsiveImage } from "../core/images.js";
import { coverOf, createPin, formatCompetitiva, formatNumber, parseKm } from "../core/race.js";

/** Covers: 40 % of the container on large windows, full width below. */
const COVER_SIZES = "(min-width: 992px) 460px, 100vw";

/**
 * Renders the cards of the year and scrolls to the one named in the address (#tappa-<borgo>).
 * @param {import("../constants.js").Tappa} yearData - The current year.
 * @param {string} babyRunFormUrl - config.babyRunFormUrl; "" disables the Baby Run buttons.
 * @param {string} listId - Id of the <ol> that receives the cards.
 */
export function renderTappe(yearData, babyRunFormUrl, listId) {
  const list = document.getElementById(listId);
  const template = document.getElementById("tappa-card");
  const next = getNextGara(yearData.gare);
  const nextIndex = next ? next.index : yearData.gare.length;

  const cards = yearData.gare.map((gara, index) => {
    const state =
      index < nextIndex ? "done" : index === nextIndex ? "next" : "upcoming";
    return buildCard(template, gara, index, state, babyRunFormUrl);
  });
  list.replaceChildren(...cards);

  scrollToAddress();
}

/**
 * Builds one card from the template.
 * @param {HTMLTemplateElement} template - #tappa-card.
 * @param {import("../constants.js").Gara} gara
 * @param {number} index - Position of the race in the year.
 * @param {"done" | "next" | "upcoming"} state
 * @param {string} babyRunFormUrl
 * @returns {HTMLLIElement}
 */
function buildCard(template, gara, index, state, babyRunFormUrl) {
  const card = template.content.firstElementChild.cloneNode(true);
  const field = (name) => card.querySelector(`[data-field="${name}"]`);
  const borgo = gara.location.toLowerCase();

  card.id = `tappa-${borgo}`;
  card.classList.add(`cnb-tappa--${state}`);
  card.querySelectorAll("[data-status]").forEach((label) => {
    if (label.dataset.status !== state) {
      label.remove();
    }
  });

  const cover = coverOf(gara);
  if (cover) {
    field("cover").appendChild(
      createResponsiveImage(cover, `${gara.name} — ${gara.location}`, COVER_SIZES),
    );
  }
  field("pin").replaceWith(createPin(gara.isoDate));
  field("location").textContent = gara.location;
  field("name").textContent = gara.name;
  field("description").textContent = gara.description;
  if (gara.logo) {
    field("logo").src = gara.logo;
  } else {
    field("logo").remove();
  }

  fillBadges(card, gara);

  card.querySelectorAll("[data-dialog]").forEach((button) => {
    button.dataset.gara = String(index);
  });

  setLink(field("iscrizioni"), gara.links && gara.links.iscrizioni);
  setLink(field("babyrun"), babyRunFormUrl);
  // Only the card of the next race draws the eye to its registration button
  if (state !== "next") {
    field("iscrizioni").classList.remove("bouncing-text");
  }
  return card;
}

/**
 * Fills the badge row: non-competitive distance, competitive distance for women and men
 * ("4,5 km F · 6 km M"), first start time.
 * A badge whose value cannot be read is removed.
 * @param {HTMLElement} card
 * @param {import("../constants.js").Gara} gara
 */
function fillBadges(card, gara) {
  const percorso = gara.percorso || {};
  const competitiva = percorso.competitiva || {};
  const kmNonCompetitiva = parseKm(percorso.nonCompetitiva && percorso.nonCompetitiva.km);
  const partenza = gara.programma && gara.programma.partenzaBaby;
  const values = {
    km: formatCompetitiva(competitiva, "km"),
    nc: kmNonCompetitiva === null ? "" : `${formatNumber(kmNonCompetitiva)} km`,
    partenza: /^\d{1,2}[:.]\d{2}$/.test(partenza || "") ? partenza : "",
  };
  card.querySelectorAll("[data-badge]").forEach((badge) => {
    const value = values[badge.dataset.badge];
    if (value) {
      badge.querySelector("[data-value]").textContent = value;
    } else {
      badge.remove();
    }
  });
}

/**
 * Points a link button to a URL, or disables it when the URL is empty.
 * @param {HTMLAnchorElement} link
 * @param {string} url
 */
function setLink(link, url) {
  if (url) {
    link.href = url;
  } else {
    link.classList.add("disabled");
    link.setAttribute("aria-disabled", "true");
    link.removeAttribute("href");
  }
}

/**
 * Scrolls to the card named in the address (tappe.html#tappa-clusone). The cards did not exist
 * when the browser read the address, so it could not do it itself. Web fonts can still change
 * the height of the cards above: scroll again when they are ready.
 */
function scrollToAddress() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  const target = id ? document.getElementById(id) : null;
  if (target) {
    // No reveal for the card the visitor asked for: its slide-up would move it after the scroll
    target.removeAttribute("data-reveal");
    target.scrollIntoView();
    document.fonts.ready.then(() => target.scrollIntoView());
  }
}

/**
 * Puts the photo behind the title band: the cover of the next race, or of the last one in the
 * off-season. A decorative <img> with srcset (the band is full width), first child of the band;
 * without a cover the band stays maroon.
 * @param {import("../constants.js").Tappa} yearData
 * @param {string} bandId - Id of the band element.
 */
export function setBandImage(yearData, bandId) {
  const next = getNextGara(yearData.gare);
  const gara = next ? next.gara : yearData.gare[yearData.gare.length - 1];
  const cover = gara ? coverOf(gara) : "";
  if (cover) {
    const photo = createResponsiveImage(cover, "", "100vw", {
      lazy: false,
      className: "cnb-band__photo",
    });
    document.getElementById(bandId).prepend(photo);
  }
}
