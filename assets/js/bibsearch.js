import { highlightSearchTerm } from "./highlight-search-term.js";

const filters = document.getElementById("publication-filters");
const search = document.getElementById("bibsearch");
const groups = document.querySelectorAll("#publication-list [data-venue-group]");
const empty = filters.querySelector(".publication-empty");
const paperSelector = "#publication-list ol.bibliography > li";

function filterPapers() {
  const term = search.value.trim().toLowerCase();
  const area = filters.elements.area.value;
  const venue = filters.elements.venue.value;
  const excluded = CSS.highlights && new Set(highlightSearchTerm({ search: term, selector: paperSelector }));

  let total = 0;
  let visible = 0;
  for (const group of groups) {
    const type = group.dataset.venueGroup;
    let count = 0;
    for (const list of group.querySelectorAll("ol.bibliography")) {
      let yearCount = 0;
      for (const paper of list.children) {
        const areas = paper.querySelector(".row").dataset.areas.split(" ");
        const matches = excluded ? !excluded.has(paper) : paper.textContent.toLowerCase().includes(term);
        paper.hidden = !matches || (area !== "all" && !areas.includes(area));
        if (!paper.hidden) yearCount++;
      }
      // Scholar renders each year heading immediately before its list.
      list.previousElementSibling.hidden = list.hidden = yearCount === 0;
      count += yearCount;
    }
    // Count both venues even when only one is displayed.
    filters.querySelector(`[data-count="${type}"]`).textContent = count;
    group.hidden = !count || (venue !== "all" && venue !== type);
    if (!group.hidden) visible += count;
    total += count;
  }
  filters.querySelector('[data-count="all"]').textContent = total;
  filters.querySelector('[role="status"]').textContent = `${visible} ${visible === 1 ? "paper" : "papers"} shown`;
  empty.hidden = visible !== 0;
  window.initializeProgressElement?.();
}

function readHash() {
  filters.reset();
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
filters.addEventListener("input", updateFilters);
empty.querySelector("button").addEventListener("click", () => {
  filters.reset();
  updateFilters();
  search.focus();
});
window.addEventListener("hashchange", readHash);
filters.hidden = false;
readHash();
