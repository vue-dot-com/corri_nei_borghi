/**
 * dates.js — race dates: the races of a year, the next race, the parts of a date pin.
 *
 * Used by: index.html (home/countdown.js, home/spotlight.js, home/stages.js), every inner page
 *          (core/band.js) and the pages that pick a year (getYearData).
 * Reads:   the Tappa objects of constants.js (src/data/tappe/<year>.json); each race has
 *          an "isoDate" (YYYY-MM-DD).
 *
 * Dates are read as local days (Italian time on a visitor's phone in Italy): a race is
 * "today" from midnight to midnight of its own day, wherever the visitor is.
 */

/** Milliseconds in one day. */
export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Returns the data of one year.
 * @param {Array<import("../constants.js").Tappa>} tappe - Every loaded year.
 * @param {number} year - The year wanted.
 * @returns {import("../constants.js").Tappa | undefined} The year, or undefined when it was not loaded.
 */
export function getYearData(tappe, year) {
  return tappe.find((tappa) => tappa.year == year);
}

/**
 * Turns an "isoDate" into the local midnight that starts that day.
 * @param {string} isoDate - "YYYY-MM-DD".
 * @returns {Date} Local midnight of that day.
 */
export function parseIsoDate(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Returns the local midnight that starts the given moment's day.
 * @param {Date} [now] - The moment; default: now.
 * @returns {Date}
 */
export function startOfDay(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Finds the next race of a list: the first one whose day is today or later.
 * The countdown, the spotlight and the stage strip all call this, so they always agree.
 * @param {Array<import("../constants.js").Gara>} gare - The races of one year, in calendar order.
 * @param {Date} [now] - The moment to compare with; default: now.
 * @returns {{ gara: import("../constants.js").Gara, index: number, date: Date, isToday: boolean } | null}
 *   The next race, its position in the list, its day and whether it is today;
 *   null when every race is over (off-season).
 */
export function getNextGara(gare, now = new Date()) {
  const today = startOfDay(now).getTime();
  const index = gare.findIndex(
    (gara) => parseIsoDate(gara.isoDate).getTime() >= today,
  );
  if (index === -1) {
    return null;
  }
  const date = parseIsoDate(gare[index].isoDate);
  return {
    gara: gare[index],
    index,
    date,
    isToday: date.getTime() === today,
  };
}

/**
 * The three lines of a date pin, in Italian: "SAB" / "11" / "luglio".
 * @param {string} isoDate - "YYYY-MM-DD".
 * @returns {{ weekday: string, day: string, month: string }}
 */
export function pinParts(isoDate) {
  const date = parseIsoDate(isoDate);
  const weekday = new Intl.DateTimeFormat("it-IT", { weekday: "short" })
    .format(date)
    .replace(".", "")
    .toUpperCase();
  const month = new Intl.DateTimeFormat("it-IT", { month: "long" }).format(
    date,
  );
  return { weekday, day: String(date.getDate()), month };
}
