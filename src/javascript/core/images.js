/**
 * images.js — the resized copies of an image (-480, -960, -1600) for srcset.
 *
 * Used by: index.html (home/hero.js, home/spotlight.js, home/stages.js, home/news.js), every inner
 *          page (core/band.js).
 * Reads:   nothing; it builds file names. The copies are written by tools/optimize-images.py
 *          for public/media/**, public/images/courses/* and public/images/*_tappe_tile.webp,
 *          and always exist there (see docs/ARCHITECTURE.md, "Images").
 */

/** Widths of the copies written by tools/optimize-images.py. */
export const VARIANT_WIDTHS = [480, 960, 1600];

/**
 * Tells whether tools/optimize-images.py writes copies of this image.
 * Remote images (http...) and other folders have no copies.
 * @param {string} path - Image path as written in the data files.
 * @returns {boolean}
 */
export function hasVariants(path) {
  if (!path || /^https?:/i.test(path)) {
    return false;
  }
  return (
    path.startsWith("public/media/") ||
    path.startsWith("public/images/courses/") ||
    /^public\/images\/[^/]+_tappe_tile\.[a-z]+$/i.test(path)
  );
}

/**
 * The original of an image, when the path already names a copy:
 * "x/2026_clusone-1600.webp" → "x/2026_clusone.webp" (src/data/hero.json names -1600 copies).
 * @param {string} path - Image path.
 * @returns {string} The path without the -480 / -960 / -1600 part; unchanged if there is none.
 */
export function originalPath(path) {
  return path.replace(/-(480|960|1600)(\.[a-z0-9]+)$/i, "$2");
}

/**
 * Name of one copy: "a/b/2026_clusone.webp", 480 → "a/b/2026_clusone-480.webp".
 * @param {string} path - Image path: the original or any of its copies.
 * @param {number} width - One of VARIANT_WIDTHS.
 * @returns {string}
 */
export function variantPath(path, width) {
  return originalPath(path).replace(/(\.[a-z0-9]+)$/i, `-${width}$1`);
}

/**
 * The srcset value for an image, or an empty string when it has no copies.
 * A copy is never wider than its original, so on small originals the "w" values are an upper
 * bound: two copies may hold the same pixels. Nothing breaks; the image is as sharp as its
 * original allows.
 * @param {string} path - Image path: the original or any of its copies.
 * @returns {string} e.g. "x-480.webp 480w, x-960.webp 960w, x-1600.webp 1600w".
 */
export function srcsetFor(path) {
  if (!hasVariants(path)) {
    return "";
  }
  return VARIANT_WIDTHS.map((w) => `${variantPath(path, w)} ${w}w`).join(", ");
}

/**
 * Creates an <img> with src, srcset and sizes. The src is the -960 copy when copies exist
 * (browsers without srcset get a reasonable file), the original otherwise.
 * @param {string} path - Original image path (or a remote URL).
 * @param {string} alt - Alternative text, in Italian; "" for a decorative image.
 * @param {string} sizes - The sizes attribute, e.g. "(min-width: 992px) 50vw, 100vw".
 * @param {{ lazy?: boolean, className?: string }} [options] - lazy: default true.
 * @returns {HTMLImageElement}
 */
export function createResponsiveImage(path, alt, sizes, options = {}) {
  const { lazy = true, className = "" } = options;
  const img = document.createElement("img");
  const srcset = srcsetFor(path);
  img.src = srcset ? variantPath(path, 960) : path;
  if (srcset) {
    img.srcset = srcset;
    img.sizes = sizes;
  }
  img.alt = alt;
  img.decoding = "async";
  if (lazy) {
    img.loading = "lazy";
  }
  if (className) {
    img.className = className;
  }
  return img;
}
