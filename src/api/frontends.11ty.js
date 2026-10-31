export const data = { permalink: "/api/frontends.json", eleventyExcludeFromCollections: true };

export function render({ frontends }) {
  return JSON.stringify(frontends.map(({ path, $schema, ...rest }) => rest), null, 2);
}
