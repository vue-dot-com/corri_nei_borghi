/**
 * motion.js — the motion layer: elements that fade in when they scroll into view, and numbers
 * that count up.
 *
 * Used by: index.html; any page that marks elements with the attributes below imports it and
 *          calls initMotion() once. The navbar's scroll state is not here: core/components.js.
 * Reads:   the attributes of the page, nothing else.
 *
 * Markup:
 *   data-reveal="fade-up" | "fade-in"   fades in (and slides up) the first time it is on screen.
 *   style="--reveal-delay: 120ms"       optional delay; elements that appear together get a
 *                                       small automatic stagger when none is given.
 *   data-count-to="19"                  counts from 0 to the number the first time it is on screen.
 *
 * Elements added later (components, cards built from data) are picked up automatically.
 * With prefers-reduced-motion, or in a browser without IntersectionObserver, nothing is hidden
 * and nothing moves: the page looks as if this file did not exist. The CSS is in style.css
 * ("Motion"): it hides [data-reveal] only when <html> has the class js-motion, set here.
 */

/** Class on <html> that turns the reveal styles on. */
const MOTION_CLASS = "js-motion";

/** Stagger between elements that appear in the same moment, and its maximum. */
const STAGGER_MS = 90;
const STAGGER_MAX_MS = 450;

/** Duration of the reveal transition in style.css ("Motion"), plus a margin. */
const REVEAL_MS = 800;

/** Duration of a count-up. */
const COUNT_MS = 1200;

/**
 * Starts reveals and counters on the page. Safe to call more than once.
 */
export function initMotion() {
  if (document.documentElement.classList.contains(MOTION_CLASS)) {
    return;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    return;
  }
  document.documentElement.classList.add(MOTION_CLASS);

  const revealObserver = new IntersectionObserver(onReveal, {
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.12,
  });
  const countObserver = new IntersectionObserver(onCount, { threshold: 0.6 });

  const watch = (root) => {
    collect(root, "[data-reveal]").forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        revealObserver.observe(el);
      }
    });
    collect(root, "[data-count-to]").forEach((el) => {
      if (!el.dataset.counted) {
        el.dataset.counted = "pending";
        countObserver.observe(el);
      }
    });
  };

  watch(document);

  // Components and cards arrive after this runs: watch them as they are added, and catch
  // data-count-to set on an element that was already there (home/stats.js does this)
  new MutationObserver((records) => {
    records.forEach((record) => {
      if (record.type === "attributes") {
        watch(record.target);
      } else {
        record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            watch(node);
          }
        });
      }
    });
  }).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-reveal", "data-count-to"],
  });
}

/**
 * The element itself (when it matches) and its descendants that match a selector.
 * @param {ParentNode | Element} root
 * @param {string} selector
 * @returns {Element[]}
 */
function collect(root, selector) {
  const found = [...root.querySelectorAll(selector)];
  if (root instanceof Element && root.matches(selector)) {
    found.unshift(root);
  }
  return found;
}

/**
 * IntersectionObserver callback: shows the elements that entered the screen, with a stagger
 * among those that entered together, and stops watching them.
 * @param {IntersectionObserverEntry[]} entries
 * @param {IntersectionObserver} observer
 */
function onReveal(entries, observer) {
  let order = 0;
  entries.forEach((entry) => {
    if (!entry.isIntersecting) {
      return;
    }
    const el = entry.target;
    const given = parseInt(el.style.getPropertyValue("--reveal-delay"), 10);
    const delay = Number.isFinite(given)
      ? given
      : Math.min(order * STAGGER_MS, STAGGER_MAX_MS);
    el.style.setProperty("--reveal-delay", `${delay}ms`);
    order += 1;
    el.classList.add("is-visible");
    observer.unobserve(el);
    // Once shown, the element goes back to its own transitions (e.g. a card's hover lift):
    // the reveal rules match [data-reveal] and are more specific than the element's rules
    window.setTimeout(() => {
      el.removeAttribute("data-reveal");
      el.classList.remove("is-visible");
      el.style.removeProperty("--reveal-delay");
    }, delay + REVEAL_MS);
  });
}

/**
 * IntersectionObserver callback: starts the count-up of the numbers that entered the screen.
 * @param {IntersectionObserverEntry[]} entries
 * @param {IntersectionObserver} observer
 */
function onCount(entries, observer) {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      observer.unobserve(entry.target);
      countUp(entry.target);
    }
  });
}

/**
 * Counts an element's text from 0 to its data-count-to, easing out. The final text is always
 * exactly the number, even if the tab is hidden while counting.
 * @param {HTMLElement} el
 */
export function countUp(el) {
  const target = Number(el.dataset.countTo);
  el.dataset.counted = "done";
  if (!Number.isFinite(target) || target <= 0) {
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / COUNT_MS, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = String(Math.round(target * eased));
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      el.textContent = String(target);
    }
  };
  el.textContent = "0";
  window.requestAnimationFrame(step);
}
