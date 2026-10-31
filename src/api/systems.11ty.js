export const data = { permalink: "/api/systems.json", eleventyExcludeFromCollections: true };

export function render({ systems }) {
  return JSON.stringify(systems.map(({ $schema, path, image, ...rest }) => ({ ...rest, image: image && { file: image.file, url: image.src, credit: image.credit, license: image.license, source: image.source } })), null, 2);
}
