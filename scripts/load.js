// Reads the JSON data files. Shared by the validator and the website build.
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function readCollection(name) {
  const dir = join(root, "data", name);
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((file) => {
      const path = join("data", name, file);
      const id = file.replace(/\.json$/, "");
      try {
        return { id, path, data: JSON.parse(readFileSync(join(dir, file), "utf8")) };
      } catch (error) {
        return { id, path, error };
      }
    });
}

export function readSchema(name) {
  return JSON.parse(readFileSync(join(root, "schema", `${name}.schema.json`), "utf8"));
}
