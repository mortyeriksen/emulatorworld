import { readCollection } from "../../scripts/load.js";
import { responsiveImage } from "../../scripts/images.js";

export default async function () {
  const products = readCollection("hardware").map(({ id, path, data }) => ({ slug: id, path, ...data }));
  await Promise.all(products.map(async (h) => (h.image = await responsiveImage("hardware", h.image, [480, 960]))));
  return products.sort((a, b) => a.released - b.released || a.name.localeCompare(b.name));
}
