/**
 * media.js — the photo albums of one year on media.html: one tile per race with a cover photo,
 * the borgo, the photographers' credit and a "Foto" link (a dropdown when there are several albums).
 *
 * Used by: media.html.
 * Reads:   one Tappa of constants.js (src/data/tappe/<year>.json): for each race location, name,
 *          isoDate, foto.copertina (or imgCopertina), foto.description, foto.category[] { name,
 *          link }. The words are in media.html: <template id="media-tile"> and #media-empty.
 *
 * A race without any album link is left out. When no race of the year has one, the page shows
 * the #media-empty message instead. Albums are external (Google Photos). The look is in
 * public/style/media.css.
 */

import { createResponsiveImage } from "./core/images.js";
import { coverOf, createPin } from "./core/race.js";

/** Tiles: three per row from 992 px, two from 576 px, one below. */
const COVER_SIZES = "(min-width: 992px) 33vw, (min-width: 576px) 50vw, 100vw";

/**
 * Fills the album grid for one year, or shows the empty message.
 * @param {import("./constants.js").Tappa} yearData - The year to show.
 * @param {{ listId: string, emptyId: string }} ids - Ids of the grid and of the empty message.
 */
export function renderMedia(yearData, ids) {
  const list = document.getElementById(ids.listId);
  const empty = document.getElementById(ids.emptyId);
  const template = document.getElementById("media-tile");

  const tiles = yearData.gare
    .map((gara) => ({ gara, albums: albumsOf(gara) }))
    .filter(({ albums }) => albums.length > 0)
    .map(({ gara, albums }) => buildTile(template, gara, albums));

  list.replaceChildren(...tiles);
  list.hidden = tiles.length === 0;
  empty.hidden = tiles.length > 0;
  empty.querySelector("[data-field='year']").textContent = String(yearData.year);
}

/**
 * The albums of a race that have a link.
 * @param {import("./constants.js").Gara} gara
 * @returns {Array<{ name: string, link: string }>}
 */
function albumsOf(gara) {
  const categories = (gara.foto && gara.foto.category) || [];
  return categories.filter((album) => album && album.link);
}

/**
 * Builds the tile of one race from the template.
 * @param {HTMLTemplateElement} template - #media-tile.
 * @param {import("./constants.js").Gara} gara
 * @param {Array<{ name: string, link: string }>} albums - At least one.
 * @returns {HTMLLIElement}
 */
function buildTile(template, gara, albums) {
  const tile = template.content.firstElementChild.cloneNode(true);
  const field = (name) => tile.querySelector(`[data-field="${name}"]`);

  const cover = coverOf(gara);
  if (cover) {
    field("cover").appendChild(
      createResponsiveImage(cover, `${gara.name} — ${gara.location}`, COVER_SIZES),
    );
  }
  field("pin").replaceWith(createPin(gara.isoDate));
  field("location").textContent = gara.location;
  field("name").textContent = gara.name;
  const credit = (gara.foto && gara.foto.description) || "";
  if (credit) {
    field("credit").textContent = credit;
  } else {
    field("credit").remove();
  }

  // One album: the "Foto" link. Several: the "Foto" dropdown, one item per album.
  if (albums.length === 1) {
    field("album").href = albums[0].link;
    field("albums").remove();
  } else {
    field("album").remove();
    const model = field("album-item").parentElement;
    const items = albums.map((album, index) => {
      const item = model.cloneNode(true);
      const link = item.firstElementChild;
      link.href = album.link;
      link.textContent = album.name || `Album ${index + 1}`;
      return item;
    });
    model.replaceWith(...items);
  }
  return tile;
}
