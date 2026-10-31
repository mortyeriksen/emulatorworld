export const data = { permalink: "/api/fpga.json", eleventyExcludeFromCollections: true };

export function render({ fpga }) {
  return JSON.stringify(fpga.map(({ path, $schema, ...rest }) => rest), null, 2);
}
