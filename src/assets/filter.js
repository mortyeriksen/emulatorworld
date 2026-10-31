// Client-side filtering and sorting for emulator lists. Without JS the full list is shown.
const FILTERS = ["systems", "platforms", "licenseType", "status", "features", "input", "mobile"];
const SORTS = {
  name: (a, b) => a.dataset.name.localeCompare(b.dataset.name),
  stars: (a, b) => b.dataset.stars - a.dataset.stars || SORTS.name(a, b),
  oldest: (a, b) => (a.dataset.year || 9999) - (b.dataset.year || 9999) || SORTS.name(a, b),
  newest: (a, b) => (b.dataset.year || 0) - (a.dataset.year || 0) || SORTS.name(a, b),
};

for (const root of document.querySelectorAll("[data-browser]")) {
  const form = root.querySelector("[data-filters]");
  const grid = root.querySelector("[data-grid]");
  const results = root.querySelector("[data-results]");
  const empty = root.querySelector("[data-empty]");
  const cards = [...grid.children];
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
    const q = form.elements.q.value.trim().toLowerCase();
    const active = FILTERS.map((key) => [key, form.elements[key]?.value]).filter(([, v]) => v);
    let shown = 0;
    for (const card of cards) {
      const match =
        (!q || card.dataset.search.includes(q)) &&
        active.every(([key, value]) => card.dataset[key].split(" ").includes(value));
      card.hidden = !match;
      if (match) shown++;
    }
    grid.append(...cards.sort(SORTS[form.elements.sort.value] ?? SORTS.name));
    results.textContent = `${shown} of ${cards.length} emulators`;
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
