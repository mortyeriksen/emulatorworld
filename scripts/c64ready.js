import Fetch from "@11ty/eleventy-fetch";

const url = "https://c64ready.com/docs/whats-new";

// C64 READY. publishes dated headings in its changelog instead of GitHub Releases.
export function latestReadyRelease(html, fallback) {
  let latest = fallback;
  const headings = /<h2\b[^>]*>\s*(\d{4}\.\d{1,2}\.\d+)\s*(?:—|&mdash;)\s*([A-Za-z]+ \d{1,2}, \d{4})\s*</gi;
  for (const [, version, label] of html.matchAll(headings)) {
    const published = new Date(label + " UTC");
    if (Number.isNaN(published.valueOf())) continue;
    const date = published.toISOString().slice(0, 10);
    if (!latest || date > latest.date) latest = { version, date, url };
  }
  return latest;
}

export async function readyRelease(fallback) {
  if (process.env.SKIP_GITHUB) return fallback;
  try {
    const html = await Fetch(url, { duration: "1d", type: "text", fetchOptions: { signal: AbortSignal.timeout(8000) } });
    return latestReadyRelease(html, fallback);
  } catch (error) {
    console.warn("[c64ready] Using saved release:", error.message);
    return fallback;
  }
}
