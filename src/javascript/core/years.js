/**
 * years.js — the year picker of the inner pages: one button per loaded year, newest first.
 *
 * Used by: classifiche.html (classifiche.js), media.html (media.js).
 * Reads:   the Tappa objects of constants.js (src/data/tappe/<year>.json); the years are those
 *          of config.dataYears. The look is .cnb-years in public/style/years.css.
 *
 * The buttons are a group of toggle buttons (aria-pressed), not Bootstrap tabs: there is one
 * content area, filled again for the chosen year.
 */

/**
 * Renders one button per year into a container and calls onChange when the visitor picks one.
 * @param {Array<import("../constants.js").Tappa>} tappe - Every loaded year.
 * @param {number} currentYear - config.currentYear: the button pressed at first.
 * @param {string} containerId - Id of the element that receives the buttons.
 * @param {(year: number) => void} onChange - Called with the chosen year (not at first render).
 */
export function renderYearPicker(tappe, currentYear, containerId, onChange) {
  const container = document.getElementById(containerId);
  const years = tappe.map((tappa) => tappa.year).sort((a, b) => b - a);

  const buttons = years.map((year) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cnb-years__btn";
    button.textContent = String(year);
    button.dataset.year = String(year);
    button.setAttribute("aria-pressed", String(year == currentYear));
    return button;
  });
  container.replaceChildren(...buttons);

  container.addEventListener("click", (event) => {
    const button = event.target.closest(".cnb-years__btn");
    if (!button || button.getAttribute("aria-pressed") === "true") {
      return;
    }
    buttons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
    onChange(Number(button.dataset.year));
  });
}
