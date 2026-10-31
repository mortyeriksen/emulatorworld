import { readCollection } from "../../scripts/load.js";
import { withGithub } from "../../scripts/github.js";

export default async function () {
  const frontends = readCollection("frontends").map(({ id, path, data }) => ({ slug: id, path, ...data }));
  await withGithub(frontends);
  return frontends.sort((a, b) => a.name.localeCompare(b.name));
}
