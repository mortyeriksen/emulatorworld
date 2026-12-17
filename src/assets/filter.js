// Client-side filtering and sorting for emulator lists. Without JS the full list is shown.
const FILTERS = ["systems", "platforms", "licenseType", "status", "features", "input", "mobile", "images"];
const SORTS = {
  name: (a, b) => a.dataset.name.localeCompare(b.dataset.name),
  stars: (a, b) => b.dataset.stars - a.dataset.stars || SORTS.name(a, b),
  oldest: (a, b) => (a.dataset.year || 9999) - (b.dataset.year || 9999) || SORTS.name(a, b),
  newest: (a, b) => (b.dataset.year || 0) - (a.dataset.year || 0) || SORTS.name(a, b),
};

function matchesSearch(card, query) {
  if (!query.trim()) return true;
  const terms = query.trim().toLowerCase().split(/\s+/);
  const words = card.dataset.search.split(/\s+/);
  return terms.every(term => term.startsWith(".") || term.length <= 3
    ? words.includes(term) || words.includes("." + term) || card.dataset.name?.startsWith(term)
    : card.dataset.search.includes(term));
}

for (const root of document.querySelectorAll("[data-browser]")) {
  const form = root.querySelector("[data-filters]");
  const grid = root.querySelector("[data-grid]");
  const results = root.querySelector("[data-results]");
  const empty = root.querySelector("[data-empty]");
  const archiveLink = root.querySelector("[data-archive-link]");
  const archive = archiveLink && document.getElementById("archive");
  const archiveGrid = archive?.querySelector("[data-archive-grid]");
  const cards = [...grid.children];
  const older = archiveGrid ? [...archiveGrid.children] : [];
  const allCards = [...cards, ...older];
  const syncUrl = document.querySelectorAll("[data-browser]").length === 1;

  // A field with data-default starts at that value unless the URL says otherwise;
  // "any" in the URL means the user chose the empty option on purpose.
  const params = new URLSearchParams(location.search);
  for (const el of form.elements) {
    if (!el.name) continue;
    if (params.has(el.name)) el.value = params.get(el.name) === "any" ? "" : params.get(el.name);
    else if (el.dataset.default) el.value = el.dataset.default;
  }

  function apply() {
    const q = form.elements.q.value;
    const active = FILTERS.map((key) => [key, form.elements[key]?.value]).filter(([, v]) => v);
    let shown = 0;
    for (const card of allCards) {
      const match =
        (!q || matchesSearch(card, q)) &&
        active.every(([key, value]) => card.dataset[key].split(" ").includes(value));
      card.hidden = !match;
      if (match) shown++;
    }
    const sort = SORTS[form.elements.sort.value] ?? SORTS.name;
    grid.append(...cards.sort(sort));
    if (archiveGrid) {
      archiveGrid.append(...older.sort(sort));
      const count = older.filter(card => !card.hidden).length;
      archive.hidden = archiveLink.parentElement.hidden = count === 0;
      archiveLink.textContent = `Inactive and discontinued emulators (${count}) ↓`;
    }
    results.textContent = `${shown} of ${allCards.length} emulators`;
    empty.hidden = shown > 0;

    if (syncUrl) {
      const next = new URLSearchParams();
      for (const el of form.elements) {
        if (!el.name) continue;
        if (el.dataset.default !== undefined) {
          if (el.value !== el.dataset.default) next.set(el.name, el.value || "any");
        } else if (el.value && !(el.name === "sort" && el.value === "name")) next.set(el.name, el.value);
      }
      const query = next.toString();
      history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
    }
  }

  form.hidden = false;
  form.addEventListener("input", apply);
  form.addEventListener("submit", (event) => event.preventDefault());
  apply();
}

// The hardware groups and FPGA table retain their editorial order.
for (const panel of document.querySelectorAll("[data-catalog]")) {
  const form = panel.querySelector("form");
  const items = [...document.querySelectorAll("[data-item]")];
  const params = new URLSearchParams(location.search);
  for (const el of form.elements) {
    if (el.name && params.has(el.name)) el.value = params.get(el.name);
  }
  function update() {
    const query = new URLSearchParams();
    for (const [key, value] of new FormData(form)) if (value) query.set(key, value);
    for (const item of items) {
      item.hidden = [...query].some(([key, value]) => key === "q"
        ? !matchesSearch(item, value) : !item.dataset[key].split(" ").includes(value));
    }
    for (const group of document.querySelectorAll("[data-group]")) {
      group.hidden = !group.querySelector("[data-item]:not([hidden])");
    }
    const count = items.filter(item => !item.hidden).length;
    panel.querySelector(".results").textContent = count
      ? count + " of " + items.length + (panel.dataset.catalog === "cores" ? " cores" : " products")
      : "No matches. Try removing a filter.";
    history.replaceState(null, "", location.pathname + (query.size ? "?" + query : "") + location.hash);
  }
  panel.hidden = false;
  form.addEventListener("input", update);
  form.addEventListener("reset", () => setTimeout(update, 0));
  form.addEventListener("submit", event => event.preventDefault());
  update();
}
