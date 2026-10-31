export const data = { permalink: "/robots.txt", eleventyExcludeFromCollections: true };

export function render({ site }) {
  return `User-agent: *
Allow: /

Sitemap: ${site.url}/sitemap.xml
`;
}
