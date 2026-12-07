/**
 * race.js — small readers of the race data: numbers out of prose fields, the cover of a race,
 * the date pin.
 *
 * Used by: index.html (home/spotlight.js, home/stages.js, home/stats.js). Meant for the tappe
 *          page too (Phase 4 of the redesign).
 * Reads:   Gara objects of src/data/tappe/<year>.json (via constants.js).
 *
 * The data fields are prose written by hand ("6 km", "6,4 km", "6.4 km (4 giri percorso rosso)",
 * "100m circa", "122 mt"). The parsers are lenient and return null when they find no number:
 * the caller then hides the value instead of showing something wrong.
 */

import { pinParts } from "./dates.js";

/**
 * First number followed by "km" in a prose field.
 * @param {string} text - e.g. "6,4 km" or "6.4 km (4 giri percorso rosso)".
 * @returns {number | null} Kilometres, or null.
 */
export function parseKm(text) {
  const match = /(\d+(?:[.,]\d+)?)\s*km/i.exec(text || "");
  return match ? Number(match[1].replace(",", ".")) : null;
}

/**
 * First number followed by "m" / "mt" / "metri" in a prose field.
 * @param {string} text - e.g. "100m circa" or "122 mt".
 * @returns {number | null} Metres, or null.
 */
export function parseMeters(text) {
  const match = /(\d+(?:[.,]\d+)?)\s*(?:m|mt|metri)\b/i.exec(text || "");
  return match ? Number(match[1].replace(",", ".")) : null;
}

/**
 * Formats a number the Italian way: "6,4".
 * @param {number} value
 * @returns {string}
 */
export function formatNumber(value) {
  return new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 }).format(value);
}

/**
 * The cover image of a race: the local photo (it has resized copies) when there is one,
 * the remote "imgCopertina" otherwise.
 * @param {import("../constants.js").Gara} gara
 * @returns {string} Image path or URL; "" when the race has no image.
 */
export function coverOf(gara) {
  return (gara.foto && gara.foto.copertina) || gara.imgCopertina || "";
}

/**
 * Address of a race's card on the tappe page: "tappe.html#tappa-clusone".
 * The id is set by generateTappeCards (utils.js).
 * @param {import("../constants.js").Gara} gara
 * @returns {string}
 */
export function tappaUrl(gara) {
  return `tappe.html#tappa-${encodeURIComponent(gara.location.toLowerCase())}`;
}

/**
 * Creates the date pin of the flyer (style.css, .cnb-pin) for a race day.
 * @param {string} isoDate - "YYYY-MM-DD".
 * @returns {HTMLTimeElement}
 */
export function createPin(isoDate) {
  const { weekday, day, month } = pinParts(isoDate);
  const pin = document.createElement("time");
  pin.className = "cnb-pin";
  pin.dateTime = isoDate;
  [
    ["cnb-pin__weekday", weekday],
    ["cnb-pin__day", day],
    ["cnb-pin__month", month],
  ].forEach(([className, text]) => {
    const span = document.createElement("span");
    span.className = className;
    span.textContent = text;
    pin.appendChild(span);
  });
  return pin;
}
