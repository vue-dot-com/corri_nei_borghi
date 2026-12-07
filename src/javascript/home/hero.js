/**
 * hero.js — the media layer of the homepage hero: a looping video, or a slideshow of photos
 * with a slow zoom ("Ken Burns") and a crossfade.
 *
 * Used by: index.html.
 * Reads:   src/data/hero.json — { video: null | { src, poster }, slides: [{ src, alt, focal }] }.
 *          The slides name -1600 copies; core/images.js builds the smaller ones.
 *
 * The motion itself is CSS (home.css, "Hero"): this file only swaps the classes is-active
 * (visible) and is-zooming (zoom running). Under prefers-reduced-motion only the first slide is
 * shown, without zoom, and a video is replaced by its poster.
 */

import { createResponsiveImage } from "../core/images.js";

/** Path of the hero manifest, relative to the page. */
const HERO_DATA = "src/data/hero.json";

/** Time each slide stays on screen, crossfade included. Keep it longer than the CSS fade. */
const SLIDE_MS = 7000;

/** Duration of the crossfade; the same value is in home.css (--hero-fade). */
const FADE_MS = 1200;

/** The hero fills the whole width of the window. */
const HERO_SIZES = "100vw";

/**
 * Loads src/data/hero.json and fills the media layer of the hero.
 * When the file is missing or empty, the hero keeps its maroon background.
 * @param {string} containerId - Id of the media layer (an empty element inside the hero).
 * @returns {Promise<void>}
 */
export async function initHero(containerId) {
  const container = document.getElementById(containerId);
  let data;
  try {
    const response = await fetch(HERO_DATA);
    if (!response.ok) {
      throw new Error(`${HERO_DATA}: HTTP ${response.status}`);
    }
    data = await response.json();
  } catch (error) {
    console.error("Hero not loaded:", error);
    return;
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (data.video && data.video.src) {
    container.appendChild(
      reduced ? createPoster(data.video) : createVideo(data.video),
    );
    return;
  }

  const slides = (data.slides || []).filter((slide) => slide.src);
  if (slides.length === 0) {
    return;
  }
  startSlideshow(container, slides, reduced);
}

/**
 * Creates the muted looping video.
 * @param {{ src: string, poster?: string }} video - From hero.json.
 * @returns {HTMLVideoElement}
 */
function createVideo(video) {
  const element = document.createElement("video");
  element.className = "cnb-hero__video";
  element.muted = true;
  element.setAttribute("muted", ""); // some mobile browsers autoplay only with the attribute
  element.loop = true;
  element.autoplay = true;
  element.playsInline = true;
  element.setAttribute("aria-hidden", "true");
  if (video.poster) {
    element.poster = video.poster;
  }
  element.src = video.src;
  return element;
}

/**
 * Creates a still image from the poster of the video (reduced motion).
 * @param {{ src: string, poster?: string }} video - From hero.json.
 * @returns {HTMLElement} The image, or an empty element when there is no poster.
 */
function createPoster(video) {
  if (!video.poster) {
    return document.createElement("div");
  }
  const slide = createSlideLayer();
  slide.classList.add("is-active");
  setSlideImage(slide, { src: video.poster, alt: "" }, true);
  return slide;
}

/**
 * Creates one slide layer: a positioned box that holds one image.
 * @returns {HTMLDivElement}
 */
function createSlideLayer() {
  const layer = document.createElement("div");
  layer.className = "cnb-hero__slide";
  return layer;
}

/**
 * Puts one slide of hero.json into a layer, replacing the image it had.
 * @param {HTMLDivElement} layer - A slide layer.
 * @param {{ src: string, alt: string, focal?: string }} slide - From hero.json.
 * @param {boolean} first - True for the first image of the page: loaded at once, high priority.
 * @returns {HTMLImageElement} The new image.
 */
function setSlideImage(layer, slide, first) {
  const img = createResponsiveImage(slide.src, slide.alt || "", HERO_SIZES, {
    lazy: !first,
  });
  if (first) {
    img.fetchPriority = "high";
  }
  if (slide.focal) {
    // The zoom grows from the focal point, so the subject stays in the frame
    img.style.objectPosition = slide.focal;
    img.style.transformOrigin = slide.focal;
  }
  layer.replaceChildren(img);
  return img;
}

/**
 * Runs the slideshow: two layers, one visible, the other loading the next photo.
 * Pauses while the tab is hidden.
 * @param {HTMLElement} container - The media layer of the hero.
 * @param {Array<{ src: string, alt: string, focal?: string }>} slides - At least one slide.
 * @param {boolean} reduced - True when the visitor asked for reduced motion.
 */
function startSlideshow(container, slides, reduced) {
  const layers = [createSlideLayer(), createSlideLayer()];
  layers.forEach((layer) => container.appendChild(layer));

  setSlideImage(layers[0], slides[0], true);
  layers[0].classList.add("is-active");
  if (reduced || slides.length < 2) {
    return;
  }
  layers[0].classList.add("is-zooming");

  let current = 0; // index in slides of the visible photo
  let visible = 0; // index in layers of the visible layer
  let timer = null;

  // The hidden layer loads the next photo while the visible one is on screen
  const prepareNext = () => {
    const hidden = layers[1 - visible];
    hidden.classList.remove("is-zooming");
    hidden.setAttribute("aria-hidden", "true");
    setSlideImage(hidden, slides[(current + 1) % slides.length], false).loading =
      "eager";
  };

  const showNext = () => {
    const outgoing = layers[visible];
    const incoming = layers[1 - visible];
    // Restart the zoom of the incoming layer: remove, read the layout, add again
    incoming.classList.remove("is-zooming");
    void incoming.offsetWidth;
    incoming.classList.add("is-zooming", "is-active");
    incoming.removeAttribute("aria-hidden");
    outgoing.classList.remove("is-active");
    current = (current + 1) % slides.length;
    visible = 1 - visible;
    // The outgoing layer keeps zooming while it fades; reuse it once it is gone
    window.setTimeout(prepareNext, FADE_MS);
    timer = window.setTimeout(showNext, SLIDE_MS);
  };

  prepareNext();
  timer = window.setTimeout(showNext, SLIDE_MS);

  document.addEventListener("visibilitychange", () => {
    window.clearTimeout(timer);
    if (!document.hidden) {
      timer = window.setTimeout(showNext, SLIDE_MS);
    }
  });
}
