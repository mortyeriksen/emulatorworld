export const data = { permalink: "/api/emulators.json", eleventyExcludeFromCollections: true };

const publicImage = (image) => image && { file: image.file, url: image.src, credit: image.credit, license: image.license, source: image.source };

export function render({ emulators }) {
  return JSON.stringify(emulators.map(({ path, derived, $schema, screenshot, cardImage, systemDetails, ...rest }) => ({ ...rest, systems: systemDetails, screenshot: publicImage(screenshot), cardImage: publicImage(cardImage) })), null, 2);
}
