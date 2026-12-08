/**
 * utils.js — the page functions that are not in a module yet: rankings, media, contact form,
 * popovers.
 *
 * Used by: every page, as a classic script: each function is a global.
 * Reads:   the data the pages pass in (from constants.js) and the fragments in src/components/.
 *
 * This file is being split: each redesign phase moves the functions it touches into a module
 * under src/javascript/. The navbar and component functions are in core/components.js.
 * Index of the functions: docs/ARCHITECTURE.md.
 */

/**
 * Generates the HTML content for the "classifiche" section based on the provided data.
 * Inserts the generated content into the specified DOM elements.
 * @param {Array} tappe - Array of race data.
 * @param {number} year - The year to filter the races.
 * @param {Object} componentsIds - Object containing the IDs of the DOM elements to update.
 */
function generateClassificheHTML(tappe, year, componentsIds) {
  const tappeFilteredOnYear = tappe.filter((elem) => elem.year == year)[0];
  const { yearId, tableId, trophyId } = componentsIds;
  // Function to generate HTML for the classifiche data
  let html_table = "";
  let html_trophy = "";

  // Create table for each year
  html_table += "<table class='classifiche-table'>";
  html_table +=
    "<thead><tr><th colspan='3' class='location-header'>Location</th><th colspan='2' class='non-competitiva-header'>Non Competitiva</th><th colspan='2' class='competitiva-header'>Competitiva</th></tr></thead>";
  html_table += "<tbody>";

  // Iterate over each location and generate table rows
  tappeFilteredOnYear.gare.forEach((gara) => {
    html_table += "<tr>";
    html_table += `<td colspan='3' class='location-cell'><b>${gara.location}</b></td>`;
    html_table += `<td class='non-competitiva-f-cell'><a href="${
      gara.nonCompetitiva.f || gara.links.classifiche
    }" target="_blank">Non Comp. Femminile</a></td>`;
    html_table += `<td class='non-competitiva-m-cell'><a href="${
      gara.nonCompetitiva.m || gara.links.classifiche
    }" target="_blank">Non Comp. Maschile</a></td>`;
    html_table += `<td class='competitiva-f-cell'><a href="${
      gara.competitiva.f || gara.links.classifiche
    }" target="_blank">Comp. Femminile</a></td>`;
    html_table += `<td class='competitiva-m-cell'><a href="${
      gara.competitiva.m || gara.links.classifiche
    }" target="_blank">Comp. Maschile</a></td>`;
    html_table += "</tr>";
  });

  html_table += "</tbody>";
  html_table += "</table>";

  // Add trofeo information
  html_trophy += `<p><a href="${
    tappeFilteredOnYear.trofeo.individuale ||
    tappeFilteredOnYear.trofeo.links.classifiche
  }" target="_blank">Trofeo Individuale</a> (Competitiva e Non Competitiva)</p>`;
  html_trophy += `<p><a href="${
    tappeFilteredOnYear.trofeo.squadre ||
    tappeFilteredOnYear.trofeo.links.classifiche
  }" target="_blank">Trofeo Squadre</a></p>`;

  // Insert HTML content into the DOM
  document.getElementById(yearId).innerHTML = `<h2>${year}</h2>`;
  document.getElementById(tableId).innerHTML = html_table;
  document.getElementById(trophyId).innerHTML = html_trophy;
}

/**
 * Validates a form and sends an email if the form is valid.
 * Applies Bootstrap validation styles to the form.
 * @param {string} formClass - The class of the form to validate.
 */
function validateFormAndSend(formClass) {
  // Fetch all the forms we want to apply custom Bootstrap validation styles to
  const forms = document.querySelectorAll(formClass);

  // Loop over them and prevent submission
  Array.from(forms).forEach((form) => {
    form.addEventListener(
      "submit",
      (event) => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        } else {
          sendEmail();
        }
        form.classList.add("was-validated");
      },
      false,
    );
  });
}

/**
 * Sends an email using the form data by constructing a mailto link.
 */
function sendEmail() {
  // Get form data
  var name = document.getElementById("name").value;
  var email = document.getElementById("email").value;
  var subject = document.getElementById("subject").value;
  var message = document.getElementById("message").value;

  // Construct mailto URL with form data
  var mailtoLink =
    "mailto:" +
    atob("cG9zdG1hc3RlckBjb3JyaW5laWJvcmdoaS5pdA0K") +
    "?subject=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(
      `Nome e Cognome: ${name}
      Email: ${email}
      ==========
      ${message}
      ==========
      `,
    );

  // Open mailto link in a new window
  window.open(mailtoLink, "_blank");
}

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

/**
 * Generates cards for the media page based on the provided data.
 * Dynamically populates and appends the cards to the specified container.
 * @param {Array} tappe - Array of race data.
 * @param {number} year - The year to filter the races.
 * @param {string} componentId - The ID of the container element for the cards.
 */
async function generateMediaCards(tappe, year, componentId) {
  const tappeFilteredOnYear = tappe.filter((elem) => elem.year == year)[0];

  // Get the container element for the cards
  const cardContainer = document.getElementById(componentId);

  // Loop through each location and load card.html, then populate and append it
  // Array to store promises for fetching HTML content, in this way tappe cards are ordered by appearance.
  const fetchPromises = tappeFilteredOnYear.gare.map(async (gara) => {
    if (!gara.foto || gara.foto.category[0].link == "") {
      return null;
    }
    // Fetch card.html content
    const response = await fetch("src/components/card_media.html");
    const html = await response.text();

    // Create a temporary element to parse the HTML string
    let tempElement = document.createElement("div");
    tempElement.innerHTML = html.trim();

    // Populate card with data
    tempElement.querySelector(".card-tappa-image").innerHTML =
      `<img loading="lazy" src="${gara.foto.copertina}" class="card-img-top" alt="${gara.name} copertina" />`;
    tempElement.querySelector(".card-title").innerHTML = `${gara.location}`;
    tempElement.querySelector(".card-media-description").innerHTML = `${
      gara.foto.description || "&nbsp;"
    }`;

    // Dynamically set external link for the Foto button or dropdown menu
    if (gara.foto.category.length === 1) {
      let fotoObj = gara.foto.category[0];
      if (fotoObj.link !== "") {
        // Create an anchor element
        let fotoLink = document.createElement("a");
        fotoLink.href = fotoObj.link;
        fotoLink.target = "_blank";
        fotoLink.classList.add("btn", "btn-primary");
        fotoLink.textContent = "Foto";

        // Append it to the desired location
        tempElement.querySelector("#card-media").appendChild(fotoLink);
      }
    } else {
      // Create a button group for multiple categories
      let btnGroup = document.createElement("div");
      btnGroup.classList.add("btn-group");
      btnGroup.setAttribute("role", "group");

      let dropdownBtn = document.createElement("button");
      dropdownBtn.type = "button";
      dropdownBtn.classList.add("btn", "btn-primary", "dropdown-toggle");
      btnGroup.setAttribute("role", "group");
      dropdownBtn.setAttribute("data-bs-toggle", "dropdown");
      dropdownBtn.setAttribute("aria-expanded", "false");
      dropdownBtn.textContent = "Foto";

      let dropdownMenu = document.createElement("ul");
      dropdownMenu.classList.add("dropdown-menu");

      // Loop through categories to create list items
      gara.foto.category.forEach((fotoItem) => {
        let listItem = document.createElement("li");
        let linkItem = document.createElement("a");
        linkItem.classList.add("dropdown-item");
        linkItem.target = "_blank";
        linkItem.href = fotoItem.link;
        linkItem.textContent = fotoItem.name;

        listItem.appendChild(linkItem);
        dropdownMenu.appendChild(listItem);
      });

      btnGroup.appendChild(dropdownBtn);
      btnGroup.appendChild(dropdownMenu);

      // Append the button group to the desired location
      tempElement.querySelector("#card-media").appendChild(btnGroup);
    }

    return tempElement.querySelector("#card-media");
  });

  // Wait for all fetch and population operations to complete
  const cards = await Promise.all(fetchPromises);

  if (cards.length === 0 || cards.every((card) => card === null)) {
    cardContainer.innerHTML = `
    <div
          class="progress mt-5"
          role="progressbar"
          aria-label="Animated striped example"
          aria-valuenow="100"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            class="progress-bar progress-bar-striped progress-bar-animated"
            style="width: 100%"
          >
            <span style="color: white"
              >Siamo quasi pronti...le foto le caricheremo qui!</span
            >
          </div>
        </div>
    `;
  } else {
    cardContainer.innerHTML = "";
    // Append all cards to the card container in the correct order
    cards.forEach((card) => {
      if (card) {
        cardContainer.appendChild(card);
      }
    });
  }
}

/**
 * Generates navigation tabs for years based on the provided data and appends them to a specified component.
 *
 * This function fetches an HTML template for each year, populates it with the year data, and appends the resulting
 * tabs to the navigation container. It also highlights the current year tab as active.
 *
 * @async
 * @function generateYearsNavTabs
 * @param {Array<Object>} tappe - An array of objects representing the data for each year. Each object must have a `year` property.
 * @param {number} curYear - The current year to be highlighted as active in the navigation tabs.
 * @param {string} componentId - The ID of the DOM element where the navigation tabs will be appended.
 * @returns {Promise<void>} A promise that resolves when the navigation tabs have been generated and appended.
 *
 * @throws {Error} Throws an error if the HTML template cannot be fetched or if there is an issue with DOM manipulation.
 */
async function generateYearsNavTabs(tappe, curYear, componentId) {
  const years = tappe.map((tappa) => tappa.year);
  years.sort((a, b) => b - a);
  const navTab = document.getElementById(componentId);

  const fetchPromises = years.map(async (year) => {
    // Fetch year_tab_button.html content
    const response = await fetch("src/components/year_tab_button.html");
    const html = await response.text();

    // Create a temporary element to parse the HTML string
    let tempElement = document.createElement("div");
    tempElement.innerHTML = html.trim();

    // Populate button with data

    // Add title and attributes
    let button = tempElement.querySelector("button.nav-link");
    button.innerText = year;
    button.setAttribute("id", `nav-home-tab-${year}`);
    if (year == curYear) {
      button.classList.add("active");
    }

    return tempElement.querySelector(".nav-link");
  });

  // Wait for all fetch and population operations to complete
  const buttonTabs = await Promise.all(fetchPromises);

  if (
    buttonTabs.length === 0 ||
    buttonTabs.every((button) => button === null)
  ) {
    navTab.innerHTML = "";
  } else {
    // Merge existing tabs with new tabs
    navTab.childNodes?.forEach((child) => {
      buttonTabs.push(child);
    });
    // Append all year tabs to the nav tabs div in the correct order
    buttonTabs.forEach((tab) => {
      if (tab) {
        navTab.appendChild(tab);
      }
    });
  }
}
