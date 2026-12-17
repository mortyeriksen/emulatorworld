import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import Ajv from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { readSchema } from "../scripts/load.js";

const guide = readFileSync(new URL("../src/contribute.md", import.meta.url), "utf8");

test("contribution forms and schema links point to files in this repository", () => {
  for (const template of ["correction.md", "suggest-entry.md"]) {
    assert.ok(guide.includes("issues/new?template=" + template));
    assert.ok(existsSync(new URL("../.github/ISSUE_TEMPLATE/" + template, import.meta.url)));
  }
  for (const kind of ["emulator", "system", "hardware", "fpga", "frontend"]) {
    assert.ok(guide.includes("/schema/" + kind + ".schema.json"));
    assert.ok(readSchema(kind).required.length);
  }
});

test("the sample emulator and its per-system example pass the catalog schema", () => {
  const ajv = new Ajv({ strictRequired: false });
  addFormats(ajv);
  const validate = ajv.compile(readSchema("emulator"));
  const [entry, system] = [...guide.matchAll(/```json\n([\s\S]*?)\n```/g)].map(match => JSON.parse(match[1]));
  assert.ok(validate(entry), ajv.errorsText(validate.errors));
  assert.ok(validate({ ...entry, systems: [system] }), ajv.errorsText(validate.errors));
  const machine = JSON.parse(readFileSync(new URL("../data/systems/" + system.id + ".json", import.meta.url)));
  for (const key of [...system.features, ...system.lacks, ...Object.keys(system.partial)]) {
    assert.ok(machine.features[key], key);
  }
});
