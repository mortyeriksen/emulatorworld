import { readCollection } from "../../scripts/load.js";
import { responsiveImage } from "../../scripts/images.js";

export default async function () {
  const systems = readCollection("systems").map(({ id, path, data }) => ({ id, path, ...data }));
  await Promise.all(systems.map(async (s) => (s.image = await responsiveImage("systems", s.image, [480, 1200]))));
  return systems.sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
}
