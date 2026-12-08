/**
 * regolamenti.js — the regulation PDF of each race of the year, as document cards on
 * regolamenti.html (the circuit regulation card is static HTML, above them).
 *
 * Used by: regolamenti.html.
 * Reads:   the current year of constants.js (src/data/tappe/<year>.json): for each race
 *          location, name, isoDate, regolamento (PDF path; "" when not published yet).
 *          The words are in regolamenti.html: <template id="regolamento-card">.
 *
 * A race without a PDF still gets its card, marked "in arrivo", so the visitor sees that it
 * will come. The look is in public/style/regolamenti.css.
 */

import { pinParts } from "./core/dates.js";

/**
 * Fills a list with one document card per race.
 * @param {import("./constants.js").Tappa} yearData - The current year.
 * @param {string} listId - Id of the <ul> that receives the cards.
 */
export function renderRegolamenti(yearData, listId) {
  const list = document.getElementById(listId);
  const template = document.getElementById("regolamento-card");
  const cards = yearData.gare.map((gara) => buildCard(template, gara));
  list.replaceChildren(...cards);
}

/**
 * Builds the card of one race from the template.
 * @param {HTMLTemplateElement} template - #regolamento-card.
 * @param {import("./constants.js").Gara} gara
 * @returns {HTMLLIElement}
 */
function buildCard(template, gara) {
  const card = template.content.firstElementChild.cloneNode(true);
  const field = (name) => card.querySelector(`[data-field="${name}"]`);
  const { day, month } = pinParts(gara.isoDate);

  field("location").textContent = gara.location;
  field("meta").textContent = `${day} ${month} · ${gara.name}`;

  const link = field("link");
  if (gara.regolamento) {
    link.href = gara.regolamento;
    field("missing").remove();
  } else {
    // No PDF yet: the card stays; an <a> without href is not a link
    link.removeAttribute("target");
    card.classList.add("cnb-doc--missing");
    field("action").remove();
  }
  return card;
}
