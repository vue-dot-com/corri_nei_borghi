/**
 * stats.js — the numbers of the stats band on the homepage: edition, number of borghi,
 * kilometres of all the races (Baby Run, non competitiva, competitiva femminile and maschile).
 *
 * Used by: index.html.
 * Reads:   config.edition (a Roman numeral, src/data/config.json) and the races of the current
 *          year. The labels are in index.html; each number goes into the element with
 *          data-stat="<name>", which also gets data-count-to for the counter animation of the
 *          motion layer (redesign Phase 3). A stat whose number cannot be computed is hidden.
 */

import { sumDistancesKm } from "../core/race.js";

/**
 * Converts a Roman numeral to a number: "XIX" → 19.
 * @param {string} roman
 * @returns {number} 0 when the text is not a Roman numeral.
 */
export function romanToNumber(roman) {
  const values = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const letters = String(roman || "").toUpperCase().split("");
  if (letters.length === 0 || letters.some((l) => !(l in values))) {
    return 0;
  }
  return letters.reduce((total, letter, i) => {
    const value = values[letter];
    const nextValue = values[letters[i + 1]] || 0;
    return total + (value < nextValue ? -value : value);
  }, 0);
}

/**
 * Fills the stats band.
 * @param {{ edition: string }} config - src/data/config.json.
 * @param {import("../constants.js").Tappa} yearData - The current year.
 * @param {string} containerId - Id of the band.
 */
export function renderStats(config, yearData, containerId) {
  const container = document.getElementById(containerId);

  // Every race of every stage: Baby Run (all its categories), non competitiva,
  // competitiva femminile and maschile
  const km = yearData.gare.reduce((sum, gara) => {
    const percorso = gara.percorso || {};
    const competitiva = percorso.competitiva || {};
    return (
      sum +
      [percorso.baby, percorso.nonCompetitiva, competitiva.f, competitiva.m]
        .map((race) => sumDistancesKm(race && race.km))
        .reduce((a, b) => a + b, 0)
    );
  }, 0);

  const stats = {
    edition: romanToNumber(config.edition),
    borghi: yearData.gare.length,
    km: Math.round(km),
  };

  container.querySelectorAll("[data-stat]").forEach((el) => {
    const value = stats[el.dataset.stat];
    if (value === undefined) {
      return; // unknown name: leave the element as written in the HTML
    }
    if (!value) {
      el.closest(".cnb-stats__item").hidden = true;
      return;
    }
    el.textContent = String(value);
    el.dataset.countTo = String(value);
  });
}
