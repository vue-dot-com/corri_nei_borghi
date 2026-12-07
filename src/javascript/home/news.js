/**
 * news.js — the news of the homepage as cards, with one shared dialog for the full article.
 *
 * Used by: index.html, after src/components/news.html is inserted.
 * Reads:   src/data/news.json (via constants.js) and the Markdown files it names in
 *          public/news/. Markdown is turned into HTML by "marked" (CDN script in index.html).
 *
 * Only items with "published": true are shown, in the order of news.json (newest first).
 * The contract of news.json is unchanged, so the news-tappa agent keeps working.
 */

import { createResponsiveImage } from "../core/images.js";

/** Cards shown before "Mostra tutte le news". */
const FIRST_CARDS = 6;

/** Longest excerpt, in characters; longer text is cut at a word and gets "…". */
const EXCERPT_MAX = 170;

/** Card images: three columns on large windows, two on medium, one below. */
const CARD_SIZES = "(min-width: 1200px) 400px, (min-width: 768px) 50vw, 100vw";

/**
 * Renders the published news as cards and wires the shared dialog.
 * @param {Array<import("../constants.js").News>} news - From news.json.
 * @param {string} containerId - Id of the element that holds news.html.
 * @returns {Promise<void>}
 */
export async function renderNews(news, containerId) {
  const container = document.getElementById(containerId);
  const grid = container.querySelector("#news-grid");
  const template = container.querySelector("#news-card");
  const moreButton = container.querySelector("#news-more");

  const published = news.filter((item) => item.published === true);
  // Fetch every article at once, keep the order of news.json
  const bodies = await Promise.all(published.map(loadMarkdown));

  const cards = published.map((item, index) => {
    const card = buildCard(template, item, bodies[index], index);
    if (index >= FIRST_CARDS) {
      card.hidden = true;
    }
    return card;
  });
  grid.replaceChildren(...cards);

  if (published.length > FIRST_CARDS) {
    moreButton.hidden = false;
    moreButton.addEventListener("click", () => {
      cards.forEach((card) => (card.hidden = false));
      moreButton.hidden = true;
      // Move the keyboard focus to the first card that was hidden
      const firstNew = cards[FIRST_CARDS].querySelector("button");
      if (firstNew) {
        firstNew.focus();
      }
    });
  }

  wireDialog(container.querySelector("#news-modal"), published, bodies);
}

/**
 * Loads the Markdown of one news: the file named by bodyFile, or the inline body.
 * @param {import("../constants.js").News} item
 * @returns {Promise<string>} The Markdown text; "" when the file cannot be loaded.
 */
async function loadMarkdown(item) {
  if (!item.bodyFile) {
    return item.body || "";
  }
  try {
    const response = await fetch(item.bodyFile);
    if (!response.ok) {
      throw new Error(`${item.bodyFile}: HTTP ${response.status}`);
    }
    return await response.text();
  } catch (error) {
    console.error("News not loaded:", error);
    return "";
  }
}

/**
 * Turns Markdown into HTML with marked; plain text when marked did not load.
 * @param {string} markdown
 * @returns {string} HTML.
 */
function toHtml(markdown) {
  return typeof marked !== "undefined" ? marked.parse(markdown) : markdown;
}

/**
 * The first paragraph of an article as plain text, cut to EXCERPT_MAX characters.
 * Headings, tables, images, embeds and rules are skipped.
 * @param {string} markdown
 * @returns {string}
 */
export function excerptOf(markdown) {
  const block = markdown
    .split(/\r?\n\s*\r?\n/)
    .map((part) => part.trim())
    .find((part) => part && !/^(#|\||!\[|<|---|\*\*\*|___)/.test(part));
  if (!block) {
    return "";
  }
  const scratch = document.createElement("div");
  scratch.innerHTML = toHtml(block);
  const text = scratch.textContent.replace(/\s+/g, " ").trim();
  if (text.length <= EXCERPT_MAX) {
    return text;
  }
  const cut = text.slice(0, EXCERPT_MAX);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,.;:–-]+$/, "")}…`;
}

/**
 * Builds one card from the template.
 * @param {HTMLTemplateElement} template - #news-card.
 * @param {import("../constants.js").News} item
 * @param {string} markdown - The article.
 * @param {number} index - Position among the published news; the "Leggi" button carries it.
 * @returns {HTMLElement}
 */
function buildCard(template, item, markdown, index) {
  const card = template.content.firstElementChild.cloneNode(true);
  const field = (name) => card.querySelector(`[data-field="${name}"]`);

  // Titles may contain HTML (news.json contract); they are written by the site's editors
  field("title").innerHTML = item.title;
  field("excerpt").textContent = excerptOf(markdown);
  field("read").dataset.newsIndex = String(index);
  field("read").setAttribute("aria-label", `Leggi: ${field("title").textContent}`);

  if (item.image) {
    field("media").appendChild(createResponsiveImage(item.image, "", CARD_SIZES));
  } else {
    field("media").remove();
    card.classList.add("cnb-news-card--text");
  }
  return card;
}

/**
 * Fills the shared dialog with the article of the "Leggi" button that opens it.
 * @param {HTMLElement} modal - #news-modal.
 * @param {Array<import("../constants.js").News>} published - Published news, in card order.
 * @param {string[]} bodies - Their Markdown, same order.
 */
function wireDialog(modal, published, bodies) {
  const title = modal.querySelector("#news-modal-title");
  const body = modal.querySelector("#news-modal-body");
  modal.addEventListener("show.bs.modal", (event) => {
    const index = Number(event.relatedTarget && event.relatedTarget.dataset.newsIndex);
    const item = published[index];
    if (!item) {
      return;
    }
    title.innerHTML = item.title;
    body.innerHTML = "";
    if (item.image) {
      body.appendChild(
        createResponsiveImage(item.image, "", "(min-width: 992px) 760px, 100vw", {
          className: "cnb-article__image",
        }),
      );
    }
    const article = document.createElement("div");
    article.innerHTML = toHtml(bodies[index]);
    body.appendChild(article);
    body.scrollTop = 0;
  });
  // Stop embedded videos and pages when the dialog closes
  modal.addEventListener("hidden.bs.modal", () => {
    body.innerHTML = "";
  });
}
