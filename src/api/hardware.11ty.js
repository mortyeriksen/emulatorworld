export const data = { permalink: "/api/hardware.json", eleventyExcludeFromCollections: true };

const publicImage = (image) => image && { file: image.file, url: image.src, credit: image.credit, license: image.license, source: image.source };

export function render({ hardware }) {
  return JSON.stringify(hardware.map(({ path, $schema, image, ...rest }) => ({ ...rest, image: publicImage(image) })), null, 2);
}
