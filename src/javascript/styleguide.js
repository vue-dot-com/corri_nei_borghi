/**
 * styleguide.js — fills the live parts of the style guide: the colour swatches and the
 * contrast table. The values are read from the CSS, so the page always shows what the
 * tokens really are.
 *
 * Used by: styleguide.html.
 * Reads:   the CSS variables of public/style/tokens.css.
 */

/**
 * Reads a colour variable of the page.
 * @param {string} token - Name of the CSS variable, e.g. "--cnb-red".
 * @returns {number[]} The colour as [red, green, blue], each 0-255.
 */
function tokenToRgb(token) {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  document.body.appendChild(probe);
  const rgb = getComputedStyle(probe)
    .color.match(/[\d.]+/g)
    .slice(0, 3)
    .map(Number);
  probe.remove();
  return rgb;
}

/**
 * Writes a colour as a hex string.
 * @param {number[]} rgb - [red, green, blue], each 0-255.
 * @returns {string} e.g. "#7f2b2b".
 */
function toHex(rgb) {
  return "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
}

/**
 * Relative luminance of a colour, as defined by WCAG 2.
 * @param {number[]} rgb - [red, green, blue], each 0-255.
 * @returns {number} 0 (black) to 1 (white).
 */
function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Contrast ratio of two colours, as defined by WCAG 2.
 * @param {number[]} a - First colour, [red, green, blue].
 * @param {number[]} b - Second colour, [red, green, blue].
 * @returns {number} 1 (no contrast) to 21 (black on white).
 */
function contrastRatio(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * Paints every element that has a data-token attribute with that colour and writes the
 * token name and its hex value inside it.
 */
export function fillSwatches() {
  document.querySelectorAll("[data-token]").forEach((swatch) => {
    const token = swatch.dataset.token;
    const rgb = tokenToRgb(token);
    swatch.style.backgroundColor = `var(${token})`;
    // Dark text on light colours, white text on dark ones
    swatch.style.color = luminance(rgb) > 0.4 ? "var(--cnb-ink)" : "var(--cnb-white)";
    swatch.innerHTML = `<span>${token}</span><span>${toHex(rgb)}</span>`;
  });
}

/**
 * Fills the contrast table. Each row has data-fg and data-bg (two token names): the
 * function paints the sample cell, writes the ratio and the WCAG level it reaches.
 */
export function fillContrastTable() {
  document.querySelectorAll("tr[data-fg][data-bg]").forEach((row) => {
    const { fg, bg } = row.dataset;
    const ratio = contrastRatio(tokenToRgb(fg), tokenToRgb(bg));
    const sample = row.querySelector(".sg-sample");
    sample.style.color = `var(${fg})`;
    sample.style.backgroundColor = `var(${bg})`;
    row.querySelector(".sg-ratio").textContent = `${ratio.toFixed(2)} : 1`;
    row.querySelector(".sg-level").textContent =
      ratio >= 4.5 ? "AA, any text" : ratio >= 3 ? "AA, large text only" : "fails";
  });
}
