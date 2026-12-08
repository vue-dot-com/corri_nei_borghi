/**
 * utils.js — the page functions that are not in a module yet: popovers.
 *
 * Used by: index.html, as a classic script: each function is a global.
 * Reads:   the data the pages pass in (from constants.js) and the fragments in src/components/.
 *
 * This file is being split: each redesign phase moves the functions it touches into a module
 * under src/javascript/. The navbar and component functions are in core/components.js.
 * Index of the functions: docs/ARCHITECTURE.md.
 */

/**
 * Enables Bootstrap popovers for elements with the appropriate data attributes.
 */
function enablePopovers() {
  const popoverTriggerList = document.querySelectorAll(
    '[data-bs-toggle="popover"]',
  );
  const popoverList = [...popoverTriggerList].map(
    (popoverTriggerEl) => new bootstrap.Popover(popoverTriggerEl),
  );
}
