export const data = { permalink: "/sitemap.xml", eleventyExcludeFromCollections: true };

const escapeXml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);

// Every HTML page in collections.all. The 404 page, the API and these files opt out of collections.
export function render({ collections, site }) {
  const urls = collections.all
    .filter((page) => page.url && page.url.endsWith("/"))
    .map((page) => page.url)
    .sort();
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${escapeXml(site.url + url)}</loc></url>`).join("\n")}
</urlset>
`;
}
