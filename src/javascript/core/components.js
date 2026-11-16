/**
 * components.js — inserts the shared HTML fragments (navbar, sponsor, footer, page components)
 * into the page and keeps the navbar in step with the window.
 *
 * Used by: every page, imported by the inline <script type="module">.
 * Reads:   src/components/header.html and offcanvas_header.html, plus any fragment whose
 *          path is passed to fetchAndInsertComponent. Paths are relative to the page.
 */

/** Wider than this the desktop header is used. The same limit is in public/style/tokens.css. */
const DESKTOP_QUERY = "(min-width: 1201px)";

/** Pixels of scroll after which the navbar gets the class "scrolled". */
const SCROLL_LIMIT = 20;

/**
 * Fetches an HTML fragment and writes it into an element of the page.
 * An error is written to the console and the element is left as it was.
 * @param {string} componentFilePath - Path of the fragment, relative to the page.
 * @param {string} componentId - The id of the element that receives the fragment.
 * @returns {Promise<void>}
 */
export async function fetchAndInsertComponent(componentFilePath, componentId) {
  try {
    const response = await fetch(componentFilePath);
    if (!response.ok) {
      throw new Error(`${componentFilePath}: HTTP ${response.status}`);
    }
    document.getElementById(componentId).innerHTML = await response.text();
  } catch (error) {
    console.error("Error fetching and inserting component:", error);
  }
}

/**
 * Marks one navbar link as the current page: class "active" and aria-current.
 * Every other navbar link loses both.
 * @param {string} linkId - The id of the link, e.g. "tappe-nav-link". An unknown id marks no link.
 */
export function setActivePage(linkId) {
  document.querySelectorAll("#navbar .nav-link").forEach((link) => {
    const isCurrent = link.id === linkId;
    link.classList.toggle("active", isCurrent);
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

/**
 * Adds the class "scrolled" to #navbar when the page is scrolled down, and removes it at the top.
 * The CSS uses the class to make the navbar lower. The class is on #navbar, not on the
 * fragment inside it, so it survives when the fragment is replaced.
 */
function watchNavScroll() {
  const navbar = document.getElementById("navbar");
  const update = () =>
    navbar.classList.toggle("scrolled", window.scrollY > SCROLL_LIMIT);
  window.addEventListener("scroll", update, { passive: true });
  update();
}

/**
 * Closes the mobile menu if it is open and waits until Bootstrap has finished.
 * Bootstrap locks the scrolling of the page while the menu is open: removing an open menu
 * from the page would leave the page locked.
 * @returns {Promise<void>}
 */
function closeMobileMenu() {
  const panel = document.querySelector("#navbar .offcanvas.show");
  if (!panel) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    panel.addEventListener("hidden.bs.offcanvas", () => resolve(), {
      once: true,
    });
    window.bootstrap.Offcanvas.getOrCreateInstance(panel).hide();
  });
}

/**
 * Inserts the navbar into #navbar: the desktop header on wide windows, the offcanvas one
 * otherwise. When the window crosses the limit the other navbar is inserted in its place.
 * @param {string} page - Name of the current page ("home", "tappe", ...): the link with the
 *   id "<page>-nav-link" is marked as active. An empty string marks no link.
 * @returns {Promise<void>}
 */
export async function fetchAndInsertNavbar(page) {
  const desktop = window.matchMedia(DESKTOP_QUERY);

  const insertNavbar = async () => {
    await closeMobileMenu();
    const wantDesktop = desktop.matches;
    await fetchAndInsertComponent(
      wantDesktop
        ? "src/components/header.html"
        : "src/components/offcanvas_header.html",
      "navbar",
    );
    setActivePage(`${page}-nav-link`);
    // The window can cross the limit again while the fragment is loading: insert the right one
    if (desktop.matches !== wantDesktop) {
      await insertNavbar();
    }
  };

  await insertNavbar();
  desktop.addEventListener("change", insertNavbar);
  watchNavScroll();
}
