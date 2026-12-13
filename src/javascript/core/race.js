/**
 * race.js — small readers of the race data: numbers out of prose fields, the cover of a race,
 * the date pin.
 *
 * Used by: index.html (home/spotlight.js, home/stages.js, home/stats.js), tappe.html
 *          (tappe/cards.js), every inner page (core/band.js).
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
 * Sum of every distance written in a prose field, in kilometres. Fields that list several
 * categories count each one: "Under 8: 700 mt | 12-13 anni: 1,2 km" gives 1.9.
 * A number without a unit ("700") is not counted: it could be anything.
 * @param {string} text
 * @returns {number} 0 when the field has no distance.
 */
export function sumDistancesKm(text) {
  const pattern = /(\d+(?:[.,]\d+)?)\s*(km|mt|metri|m)\b/gi;
  let total = 0;
  for (const match of String(text || "").matchAll(pattern)) {
    const value = Number(match[1].replace(",", "."));
    total += match[2].toLowerCase() === "km" ? value : value / 1000;
  }
  return total;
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
 * One value of the competitive race for women and for men, e.g. "4,5 km F · 6 km M".
 * When both are the same it is written once ("6 km"); a value that cannot be read is left out.
 * @param {{ f?: Object, m?: Object }} competitiva - gara.percorso.competitiva.
 * @param {"km" | "dislivello"} key - The field to read in competitiva.f and competitiva.m.
 * @returns {string} "" when neither value can be read.
 */
export function formatCompetitiva(competitiva, key) {
  const parse = key === "km" ? parseKm : parseMeters;
  const unit = key === "km" ? "km" : "m";
  const read = (side) => parse(competitiva && competitiva[side] && competitiva[side][key]);
  const f = read("f");
  const m = read("m");
  if (f !== null && f === m) {
    return `${formatNumber(f)} ${unit}`;
  }
  return [
    f === null ? "" : `${formatNumber(f)} ${unit} F`,
    m === null ? "" : `${formatNumber(m)} ${unit} M`,
  ]
    .filter(Boolean)
    .join(" · ");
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
 * The id is set by renderTappe (tappe/cards.js).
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
