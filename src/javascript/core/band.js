/**
 * band.js — the photo behind the title band of an inner page (<header class="cnb-band">).
 *
 * Used by: every inner page (tappe, classifiche, media, regolamenti, contatti, iscrizioni,
 *          archive), each with its band's own id.
 * Reads:   the races of the current year (src/data/tappe/<year>.json via constants.js):
 *          the cover of the next race, of the last one in the off-season.
 *
 * The look of the band and of the photo is in public/style/band.css (.cnb-band__photo).
 * Every page shows the same photo, so the bands match from page to page.
 */

import { getNextGara } from "./dates.js";
import { createResponsiveImage } from "./images.js";
import { coverOf } from "./race.js";

/**
 * Puts the photo behind the title band: the cover of the next race, or of the last one in the
 * off-season. A decorative <img> with srcset (the band is full width), first child of the band;
 * without a cover, or without the band, nothing changes and the band stays maroon.
 * @param {import("../constants.js").Tappa | undefined} yearData - The current year.
 * @param {string} bandId - Id of the band element.
 */
export function setBandImage(yearData, bandId) {
  const band = document.getElementById(bandId);
  if (!band || !yearData) {
    return;
  }
  const next = getNextGara(yearData.gare);
  const gara = next ? next.gara : yearData.gare[yearData.gare.length - 1];
  const cover = gara ? coverOf(gara) : "";
  if (cover) {
    const photo = createResponsiveImage(cover, "", "100vw", {
      lazy: false,
      className: "cnb-band__photo",
    });
    band.prepend(photo);
  }
}
