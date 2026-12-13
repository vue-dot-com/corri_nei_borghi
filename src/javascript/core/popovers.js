/**
 * popovers.js — turns on the Bootstrap popovers of a page.
 *
 * Used by: index.html (the "Iscrizioni chiuse" wrapper of the ISCRIVITI button, commented out in the
 *          page when registrations are open).
 * Reads:   elements with data-bs-toggle="popover"; window.bootstrap (Bootstrap JS bundle, loaded by
 *          the page before its modules).
 *
 * Moved from utils.js, the last function of that file, in redesign Phase 6.
 */

/**
 * Creates a Bootstrap popover for every element with data-bs-toggle="popover".
 * Bootstrap does not do it by itself: popovers are opt-in.
 */
export function enablePopovers() {
  document.querySelectorAll('[data-bs-toggle="popover"]').forEach((element) => {
    new bootstrap.Popover(element);
  });
}
