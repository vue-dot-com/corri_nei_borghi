/**
 * contatti.js — the contact form of contatti.html: Bootstrap validation, then a mailto: link
 * that opens the visitor's mail program with the message filled in. Nothing is sent by the site.
 *
 * Used by: contatti.html.
 * Reads:   the fields #name, #email, #subject, #message of the form.
 *
 * Moved from utils.js (validateFormAndSend, sendEmail) in redesign Phase 5. Same flow; three fixes:
 * a valid form no longer reloads the page behind the mail program, and the message body no longer
 * carries the indentation of the source code, and the decoded address loses its trailing line
 * break (the encoded string ends with CR LF). The address is stored base64-encoded so that
 * simple spam bots do not read it.
 */

/** Address, encoded. */
const ADDRESS = "cG9zdG1hc3RlckBjb3JyaW5laWJvcmdoaS5pdA0K";

/**
 * Validates the form on submit and, when it is valid, opens the mailto: link.
 * Invalid fields get Bootstrap's messages (class was-validated on the form).
 * @param {string} formSelector - CSS selector of the form(s), e.g. ".needs-validation".
 */
export function wireContactForm(formSelector) {
  document.querySelectorAll(formSelector).forEach((form) => {
    form.addEventListener("submit", (event) => {
      // The page never reloads: a valid form opens the mail program instead
      event.preventDefault();
      if (form.checkValidity()) {
        sendEmail();
      } else {
        event.stopPropagation();
      }
      form.classList.add("was-validated");
    });
  });
}

/**
 * Builds the mailto: link from the form fields and opens it.
 */
function sendEmail() {
  const value = (id) => document.getElementById(id).value;
  const body = [
    `Nome e Cognome: ${value("name")}`,
    `Email: ${value("email")}`,
    "==========",
    value("message"),
    "==========",
  ].join("\n");
  const mailtoLink =
    "mailto:" +
    atob(ADDRESS).trim() +
    "?subject=" +
    encodeURIComponent(value("subject")) +
    "&body=" +
    encodeURIComponent(body);
  window.open(mailtoLink, "_blank");
}
