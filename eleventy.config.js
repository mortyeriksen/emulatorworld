import labels from "./src/_data/labels.js";

// A browser emulator runs on any device with a modern browser.
const BROWSER_DEVICES = ["windows", "macos", "linux", "android", "ios"];
const platformOrder = Object.keys(labels.platforms);

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets", schema: "schema" });
  eleventyConfig.addWatchTarget("data/");
  eleventyConfig.addWatchTarget("schema/");

  // Labels are either a string or { label, description }.
  eleventyConfig.addFilter("label", (value, labels) => {
    const entry = labels?.[value];
    return entry?.label ?? entry ?? value;
  });
  eleventyConfig.addFilter("searchTerms", (entry, systems) => {
    const names = systems.filter(s => entry.systems.includes(s.id))
      .flatMap(s => [s.id, s.name, s.shortName, ...(s.aliases ?? [])]);
    return [entry.name, entry.description, entry.manufacturer, ...names,
      ...(entry.features ?? []).map(key => labels.features[key]?.label ?? labels.features[key]),
      ...(entry.systemDetails ?? []).map(detail => detail.notes), ...(entry.authors ?? []),
      ...(entry.languages ?? []), ...(entry.models ?? []), ...(entry.mediaFormats ?? []).map(ext => "." + ext)]
      .filter(Boolean).join(" ").toLowerCase();
  });
  eleventyConfig.addFilter("listedSystems", (systems, entries) =>
    systems.filter(s => entries.some(entry => entry.systems.includes(s.id))));
  eleventyConfig.addFilter("releaseList", (emulators, fpga, frontends) =>
    [["Emulator", emulators, "/emulators/"], ["FPGA core", fpga, "/fpga/#"], ["Frontend", frontends, "/frontends/#"]]
      .flatMap(([kind, entries, base]) => entries.filter(e => e.latestRelease).map(e => ({
        kind, name: e.name, path: base + e.slug + (base.endsWith("/") ? "/" : ""),
        ...e.latestRelease, source: e.latestRelease.url || e.website || e.repository,
      }))).sort((a,b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name)));
  eleventyConfig.addFilter("sourceLabel", (url) => {
    const { hostname, pathname } = new URL(url);
    const name = pathname.split("/").filter(Boolean).at(-1);
    return hostname === "github.com" ? name : hostname.replace(/^www\./, "") + pathname;
  });
  eleventyConfig.addFilter("findBy", (list, key, value) => list.find((item) => item[key] === value));
  eleventyConfig.addFilter("where", (list, key, value) => list.filter((item) => item[key] === value));
  eleventyConfig.addFilter("whereIncludes", (list, key, value) => list.filter((item) => item[key]?.includes(value)));
  eleventyConfig.addFilter("nativePlatforms", (platforms = []) => platformOrder.filter((p) => p !== "browser" && platforms.includes(p)));
  eleventyConfig.addFilter("effectivePlatforms", (platforms = []) => {
    if (!platforms.includes("browser")) return platforms;
    const all = new Set([...platforms.filter((p) => p !== "browser"), ...BROWSER_DEVICES]);
    return platformOrder.filter((p) => all.has(p));
  });
  // Image licenses as text, linked to the license itself (CC 2.0-3.0 require the license URI).
  const licenseUrls = [
    [/^CC BY-SA 2\.0 FR/, () => "https://creativecommons.org/licenses/by-sa/2.0/fr/"],
    [/^CC BY-SA (\d\.\d)/, (v) => `https://creativecommons.org/licenses/by-sa/${v}/`],
    [/^CC BY (\d\.\d)/, (v) => `https://creativecommons.org/licenses/by/${v}/`],
    [/^CC0/, () => "https://creativecommons.org/publicdomain/zero/1.0/"],
    [/^GPL-2\.0/, () => "https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"],
    [/^GPL-3\.0/, () => "https://www.gnu.org/licenses/gpl-3.0.html"],
    [/^AGPL-3\.0/, () => "https://www.gnu.org/licenses/agpl-3.0.html"],
    [/^MIT/, () => "https://opensource.org/license/mit"],
  ];
  const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  eleventyConfig.addFilter("licenseLink", (license = "") => {
    for (const [re, url] of licenseUrls) {
      const m = license.match(re);
      if (m) return `<a href="${url(m[1])}" rel="license">${escapeHtml(license)}</a>`;
    }
    return escapeHtml(license);
  });
  eleventyConfig.addFilter("json", (value) => JSON.stringify(value, null, 2));
  eleventyConfig.addFilter("compactNumber", (n) =>
    new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n),
  );
  eleventyConfig.addFilter("languageNames", (codes) => {
    const names = new Intl.DisplayNames(["en"], { type: "language" });
    return codes.map((c) => names.of(c)).join(", ");
  });
  eleventyConfig.addFilter("monthYear", (iso) =>
    new Date(iso).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" }),
  );
  // Values present across a list of emulators, sorted by label, for filter dropdowns.
  eleventyConfig.addFilter("presentValues", (list, key, labels) => {
    const pick = (item) => (key === "mobileSupport" ? item.mobile?.support : item[key]);
    const present = new Set(list.flatMap((item) => [].concat(pick(item) ?? [])));
    const text = (value) => labels[value]?.label ?? labels[value];
    return Object.keys(labels)
      .filter((value) => present.has(value))
      .sort((a, b) => text(a).localeCompare(text(b), "en", { sensitivity: "base" }));
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "md", "11ty.js"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
