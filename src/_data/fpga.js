import { readCollection } from "../../scripts/load.js";
import { withGithub } from "../../scripts/github.js";

export default async function () {
  const cores = readCollection("fpga").map(({ id, path, data }) => ({ slug: id, path, ...data }));
  await withGithub(cores);
  return cores.sort((a, b) => a.name.localeCompare(b.name));
}
