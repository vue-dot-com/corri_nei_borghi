/**
 * stages.js — the stage strip of the homepage: the races of the year as the date pins of the
 * flyer, joined by a dashed route line, on a rail that scrolls sideways.
 *
 * Used by: index.html.
 * Reads:   the current year of constants.js. The words of one stage are in index.html,
 *          <template id="stage-item">; this file fills its [data-field] elements.
 *
 * Each stage gets one state class: cnb-stage--done (day passed: ranking and photo links),
 * cnb-stage--next (orange ring) or cnb-stage--upcoming. The look is in home.css, "Stage strip".
 */

import { getNextGara } from "../core/dates.js";
import { createResponsiveImage } from "../core/images.js";
import { coverOf, createPin, tappaUrl } from "../core/race.js";

/** The thumbnails are about 15 rem wide. */
const THUMB_SIZES = "240px";

/**
 * Renders the strip and wires its previous / next buttons.
 * @param {import("../constants.js").Tappa} yearData - The current year.
 * @param {string} railId - Id of the <ol> that receives the stages.
 * @param {string} prevId - Id of the "previous" button.
 * @param {string} nextId - Id of the "next" button.
 */
export function renderStages(yearData, railId, prevId, nextId) {
  const rail = document.getElementById(railId);
  const next = getNextGara(yearData.gare);
  const nextIndex = next ? next.index : yearData.gare.length;

  const items = yearData.gare.map((gara, index) => {
    const state =
      index < nextIndex ? "done" : index === nextIndex ? "next" : "upcoming";
    return buildStage(gara, state);
  });
  rail.replaceChildren(...items);

  wireRailButtons(
    rail,
    document.getElementById(prevId),
    document.getElementById(nextId),
  );

  // Bring the next stage into view (not on the first screen: only the rail scrolls)
  const target = rail.querySelector(".cnb-stage--next");
  if (target) {
    rail.scrollLeft = Math.max(0, target.offsetLeft - rail.offsetLeft - 16);
  }
}

/**
 * Builds one stage from the template.
 * @param {import("../constants.js").Gara} gara
 * @param {"done" | "next" | "upcoming"} state
 * @returns {HTMLLIElement}
 */
function buildStage(gara, state) {
  const item = document
    .getElementById("stage-item")
    .content.firstElementChild.cloneNode(true);
  const field = (name) => item.querySelector(`[data-field="${name}"]`);

  item.classList.add(`cnb-stage--${state}`);
  field("pin").replaceWith(createPin(gara.isoDate));
  field("location").textContent = gara.location;

  // Only the status label of this state stays
  item.querySelectorAll("[data-status]").forEach((label) => {
    if (label.dataset.status !== state) {
      label.remove();
    }
  });

  // The photo links to the card of the race on the tappe page
  const cover = coverOf(gara);
  const thumb = field("thumb");
  if (cover) {
    thumb.href = tappaUrl(gara);
    thumb.setAttribute("aria-label", `${thumb.getAttribute("aria-label")} di ${gara.location}`);
    thumb.appendChild(
      createResponsiveImage(cover, "", THUMB_SIZES, { className: "cnb-stage__img" }),
    );
  } else {
    thumb.remove();
  }

  const classifica = field("classifica");
  const foto = field("foto");
  const dettagli = field("dettagli");
  dettagli.href = tappaUrl(gara);
  if (state === "done") {
    dettagli.remove();
    if (gara.links && gara.links.classifiche) {
      classifica.href = gara.links.classifiche;
    } else {
      classifica.remove();
    }
    const hasAlbum =
      gara.foto && (gara.foto.category || []).some((album) => album.link);
    if (!hasAlbum) {
      foto.remove();
    }
  } else {
    classifica.remove();
    foto.remove();
  }
  return item;
}

/**
 * Makes the previous / next buttons scroll the rail by most of its width, and disables each
 * button at its end of the rail.
 * @param {HTMLElement} rail
 * @param {HTMLButtonElement | null} prev
 * @param {HTMLButtonElement | null} next
 */
function wireRailButtons(rail, prev, next) {
  if (!prev || !next) {
    return;
  }
  const step = () => Math.max(rail.clientWidth * 0.8, 200);
  prev.addEventListener("click", () =>
    rail.scrollBy({ left: -step(), behavior: "smooth" }),
  );
  next.addEventListener("click", () =>
    rail.scrollBy({ left: step(), behavior: "smooth" }),
  );

  const update = () => {
    const max = rail.scrollWidth - rail.clientWidth - 1;
    prev.disabled = rail.scrollLeft <= 0;
    next.disabled = rail.scrollLeft >= max;
    rail.classList.toggle("is-start", prev.disabled);
    rail.classList.toggle("is-end", next.disabled);
  };
  rail.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}
