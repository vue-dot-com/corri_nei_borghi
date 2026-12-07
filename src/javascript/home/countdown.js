/**
 * countdown.js — the countdown to the next stage in the homepage hero (four tiles:
 * days, hours, minutes, seconds).
 *
 * Used by: index.html, after src/components/countdown.html is inserted.
 * Reads:   the races of the current year (constants.js); the two sentences for race day and
 *          off-season are attributes of countdown.html, not written here.
 *
 * The count reaches zero at local midnight of race day. On race day the tiles are replaced by
 * "Ci vediamo questa sera a …"; when no race is left, by the off-season sentence.
 */

import { DAY_MS, getNextGara } from "../core/dates.js";

/**
 * Starts the countdown inside a container that holds countdown.html.
 * @param {Array<import("../constants.js").Gara>} gare - The races of the current year, in order.
 * @param {string} containerId - Id of the element that holds countdown.html.
 */
export function startCountdown(gare, containerId) {
  const root = document.getElementById(containerId).querySelector(".cnb-countdown");
  if (!root) {
    return;
  }

  const next = getNextGara(gare);
  if (!next) {
    showMessage(root, root.dataset.messageOffseason, "");
    return;
  }

  root.querySelector(".cnb-countdown__borgo").textContent = next.gara.location;
  if (next.isToday) {
    showMessage(root, root.dataset.messageToday, next.gara.location);
    return;
  }

  const values = {};
  root.querySelectorAll("[data-unit]").forEach((el) => {
    values[el.dataset.unit] = el;
  });

  const tick = () => {
    const left = next.date.getTime() - Date.now();
    if (left <= 0) {
      window.clearInterval(intervalId);
      showMessage(root, root.dataset.messageToday, next.gara.location);
      return;
    }
    const parts = splitDuration(left);
    for (const unit in parts) {
      const text =
        unit === "days" ? String(parts[unit]) : String(parts[unit]).padStart(2, "0");
      // Write only when the number changes: fewer repaints
      if (values[unit] && values[unit].textContent !== text) {
        values[unit].textContent = text;
      }
    }
  };

  const intervalId = window.setInterval(tick, 1000);
  tick();
}

/**
 * Splits a duration into whole days, hours, minutes and seconds.
 * @param {number} ms - Duration in milliseconds, 0 or more.
 * @returns {{ days: number, hours: number, minutes: number, seconds: number }}
 */
export function splitDuration(ms) {
  const days = Math.floor(ms / DAY_MS);
  let rest = ms - days * DAY_MS;
  const hours = Math.floor(rest / 3600000);
  rest -= hours * 3600000;
  const minutes = Math.floor(rest / 60000);
  rest -= minutes * 60000;
  return { days, hours, minutes, seconds: Math.floor(rest / 1000) };
}

/**
 * Hides the tiles and the label and shows one sentence instead.
 * @param {HTMLElement} root - The .cnb-countdown element.
 * @param {string} template - Sentence from countdown.html; "{borgo}" is replaced.
 * @param {string} borgo - Name of the stage, or "".
 */
function showMessage(root, template, borgo) {
  root.querySelector(".cnb-countdown__tiles").hidden = true;
  root.querySelector(".cnb-countdown__label").hidden = true;
  const message = root.querySelector(".cnb-countdown__message");
  message.textContent = (template || "").replace("{borgo}", borgo);
  message.hidden = false;
}
