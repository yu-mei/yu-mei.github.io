import { highlightSearchTerm } from "./highlight-search-term.js";

const filters = document.getElementById("publication-filters");
const search = document.getElementById("bibsearch");
const summary = filters.querySelector(".filter-summary");
const years = document.querySelectorAll("#publication-list ol.bibliography");
const paperSelector = "#publication-list ol.bibliography > li";

function filterPapers() {
  const term = search.value.trim().toLowerCase();
  const venue = filters.querySelector('[name="venue"][aria-pressed="true"]')?.value;
  const area = filters.querySelector('[name="area"][aria-pressed="true"]')?.value;
  const excluded = CSS.highlights && new Set(highlightSearchTerm({ search: term, selector: paperSelector }));

  let visible = 0;
  for (const list of years) {
    let yearCount = 0;
    for (const paper of list.children) {
      const { type, areas } = paper.querySelector(".row").dataset;
      const matches = excluded ? !excluded.has(paper) : paper.textContent.toLowerCase().includes(term);
      const inVenue = !venue || venue === type;
      const inArea = !area || areas.split(" ").includes(area);
      paper.hidden = !(matches && inVenue && inArea);
      if (!paper.hidden) yearCount++;
    }
    // Scholar renders each year heading immediately before its list.
    list.previousElementSibling.hidden = list.hidden = yearCount === 0;
    visible += yearCount;
  }
  summary.hidden = !term && !venue && !area;
  summary.querySelector('[role="status"]').textContent = visible
    ? `${visible} ${visible === 1 ? "paper" : "papers"} shown`
    : "No papers match these filters.";
  window.initializeProgressElement?.();
}

function resetFilters() {
  search.value = "";
  filters.querySelectorAll('[aria-pressed="true"]').forEach((button) => button.setAttribute("aria-pressed", "false"));
}

function readHash() {
  resetFilters();
  let hash = location.hash.slice(1);
  try {
    hash = decodeURIComponent(hash);
  } catch {
    // A literal percent sign in a search need not be a URL escape.
  }
  const target = document.getElementById(hash);
  // Direct paper links take priority over filters. Other hashes can be search terms.
  if (hash && !target) search.value = hash;
  filterPapers();
  if (target?.matches(".bibliography > li > .row")) target.scrollIntoView();
}

function updateFilters() {
  if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
  filterPapers();
}

filters.addEventListener("submit", (event) => event.preventDefault());
search.addEventListener("input", updateFilters);
for (const row of filters.querySelectorAll(".filter-row")) {
  row.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    // A second click restores all options in this row.
    const selected = row.querySelector('[aria-pressed="true"]');
    selected?.setAttribute("aria-pressed", "false");
    if (selected !== button) button.setAttribute("aria-pressed", "true");
    updateFilters();
  });
}
summary.querySelector("button").addEventListener("click", () => {
  resetFilters();
  updateFilters();
  search.focus();
});
window.addEventListener("hashchange", readHash);
search.closest("label").hidden = filters.hidden = false;
readHash();
