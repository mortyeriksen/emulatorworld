// Validates every data file in data/ against its schema and against each other.
// Usage: npm run validate
import Ajv from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { readCollection, readSchema, root } from "./load.js";
import labels from "../src/_data/labels.js";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const errors = [];
const warnings = [];
const fail = (path, message) => errors.push(`${path}: ${message}`);
const warn = (path, message) => warnings.push(`${path}: ${message}`);

const ajv = new Ajv({ allErrors: true, strict: true, strictRequired: false });
addFormats(ajv);

// collection folder -> schema name
const COLLECTIONS = { systems: "system", emulators: "emulator", fpga: "fpga", hardware: "hardware", frontends: "frontend" };
const schemas = {};
const data = {};
for (const [folder, schemaName] of Object.entries(COLLECTIONS)) {
  schemas[folder] = readSchema(schemaName);
  const validate = ajv.compile(schemas[folder]);
  data[folder] = readCollection(folder);
  const names = new Map();
  for (const entry of data[folder]) {
    if (entry.error) {
      fail(entry.path, `invalid JSON (${entry.error.message})`);
      continue;
    }
    if (!SLUG.test(entry.id)) {
      fail(entry.path, "file name must be lowercase letters, digits and single hyphens, e.g. my-emulator.json");
    }
    if (!validate(entry.data)) {
      for (const e of validate.errors.filter((e) => !["if", "oneOf"].includes(e.keyword))) {
        const where = e.instancePath || "(root)";
        const extra = e.params?.allowedValues ? `: ${e.params.allowedValues.join(", ")}` : "";
        const prop = e.params?.additionalProperty ? ` "${e.params.additionalProperty}"` : "";
        fail(entry.path, `${where} ${e.message}${prop}${extra}`);
      }
    }
    const name = entry.data.name?.toLowerCase();
    if (name && names.has(name)) fail(entry.path, `duplicate name "${entry.data.name}" (also in ${names.get(name)})`);
    else if (name) names.set(name, entry.path);
  }
}

const { systems, emulators, fpga, hardware, frontends } = data;
const valid = (entries) => entries.filter((e) => e.data);
const systemById = new Map(valid(systems).map((s) => [s.id, s.data]));
const emulatorIds = new Set(emulators.map((e) => e.id));
const frontendIds = new Set(frontends.map((f) => f.id));
const systemIdsOf = (list = []) => list.map((s) => (typeof s === "string" ? s : s.id));

function checkSystems(path, ids) {
  for (const id of ids) {
    if (!systemById.has(id)) fail(path, `unknown system "${id}". Add data/systems/${id}.json first.`);
  }
}

// Media formats and models must come from the systems' own lists, when those lists exist.
function checkFromSystems(path, ids, values, key, label) {
  if (!values?.length) return;
  const lists = ids.map((id) => systemById.get(id)?.[key]).filter(Boolean);
  if (!lists.length) return;
  const allowed = new Set(lists.flatMap((l) => (Array.isArray(l) ? l : Object.keys(l))));
  for (const v of values) {
    if (!allowed.has(v)) fail(path, `${label} "${v}" is not listed for ${ids.join("/")}. Add it to the system's ${key} first.`);
  }
}

for (const { id, path, data: s } of valid(systems)) {
  if (s.family && !systemById.has(s.family)) fail(path, `family "${s.family}" has no data/systems/${s.family}.json`);
  if (s.family === id) fail(path, "family cannot point to itself");
}

for (const { id, path, data: e } of valid(emulators)) {
  const ids = systemIdsOf(e.systems);
  checkSystems(path, ids);
  for (const s of e.systems ?? []) {
    if (typeof s === "string" || !(s.features || s.lacks || s.partial)) continue;
    const known = systemById.get(s.id)?.features ?? {};
    for (const f of [...(s.features ?? []), ...(s.lacks ?? []), ...Object.keys(s.partial ?? {})]) {
      if (!known[f]) fail(path, `feature "${f}" is not defined in data/systems/${s.id}.json features`);
    }
    const lists = [["features", s.features ?? []], ["lacks", s.lacks ?? []], ["partial", Object.keys(s.partial ?? {})]];
    for (const [i, [nameA, a]] of lists.entries()) {
      for (const [nameB, b] of lists.slice(i + 1)) {
        for (const f of a) if (b.includes(f)) fail(path, `feature "${f}" is in both ${nameA} and ${nameB} for ${s.id}`);
      }
    }
  }
  checkFromSystems(path, ids, e.mediaFormats, "mediaFormats", "media format");
  checkFromSystems(path, ids, e.models, "variants", "model");
  for (const f of e.frontends ?? []) {
    if (!frontendIds.has(f)) fail(path, `frontend "${f}" has no data/frontends/${f}.json`);
  }
  for (const f of e.mobile?.lacks ?? []) {
    if (e.mobile.features?.includes(f)) fail(path, `mobile feature "${f}" is in both features and lacks`);
  }
  if (e.basedOn === id) fail(path, "basedOn cannot point to itself");
  else if (e.basedOn && !emulatorIds.has(e.basedOn)) fail(path, `basedOn "${e.basedOn}" has no data/emulators/${e.basedOn}.json`);
}

for (const { path, data: h } of valid(hardware)) checkSystems(path, h.systems ?? []);
for (const { path, data: c } of valid(fpga)) {
  checkSystems(path, c.systems ?? []);
  checkFromSystems(path, c.systems ?? [], c.mediaFormats, "mediaFormats", "media format");
  checkFromSystems(path, c.systems ?? [], c.models, "variants", "model");
}

// Images live in data/images/<kind>/ and are named after the entry. Systems should all have
// one; the other collections allow text-only cards.
const IMAGES = [
  ["systems", "image", true],
  ["emulators", "screenshot", false],
  ["emulators", "cardImage", false],
  ["fpga", "screenshot", false],
  ["hardware", "image", false],
  ["frontends", "screenshot", false],
];
// Only freely licensed images: the license must start with one of these.
const FREE_LICENSE = /^(Public domain|CC0|CC BY(-SA)? [1-4]\.0|CC BY(-SA)? 2\.5|GPL|LGPL|AGPL|MIT|BSD|Apache|MPL|Zlib)\b/;
let imageless = 0;
for (const [kind, key, expected] of IMAGES) {
  for (const { id, path, data: d } of valid(data[kind])) {
    const image = d[key];
    if (!image) {
      if (expected) warn(path, `no ${key} yet. Add data/images/${kind}/${id}.png (or .jpg/.webp) and a "${key}" entry.`);
      else if ((kind === "emulators" && key === "screenshot" && !d.cardImage) || kind === "hardware") imageless++;
      continue;
    }
    if (!image.file?.startsWith(`${id}.`)) fail(path, `${key}.file should be named ${id}.png, ${id}.jpg or ${id}.webp`);
    if (image.file && !existsSync(join(root, "data", "images", kind, image.file))) fail(path, `${key}.file data/images/${kind}/${image.file} does not exist`);
    if (!FREE_LICENSE.test(image.license ?? "")) fail(path, `${key}.license "${image.license}" is not a free license. Only freely licensed images are accepted (see CONTRIBUTING.md).`);
  }
}

// Every enum value needs a label so the website can display it.
const E = schemas.emulators.properties;
const enums = {
  systemType: schemas.systems.properties.type.enum,
  licenseType: E.licenseType.enum,
  platforms: E.platforms.items.enum,
  status: E.status.enum,
  accuracy: E.accuracy.enum,
  support: E.systems.items.oneOf[1].properties.support.enum,
  features: E.features.items.enum,
  devTools: E.devTools.items.enum,
  peripherals: E.peripherals.items.enum,
  video: E.video.items.enum,
  input: E.input.items.enum,
  onlinePlay: E.onlinePlay.items.enum,
  mobileSupport: E.mobile.properties.support.enum,
  mobileFeatures: E.mobile.properties.features.items.enum,
  firmware: E.firmware.enum,
  stores: E.stores.items.properties.store.enum,
  architectures: E.architectures.items.enum,
  hardwareDemand: E.hardwareDemand.enum,
  boards: schemas.fpga.properties.boards.items.enum,
  fpgaRequires: schemas.fpga.properties.requires.items.enum,
  frontendKind: schemas.frontends.properties.kind.enum,
  hardwareTech: schemas.hardware.properties.technology.enum,
  formFactor: schemas.hardware.properties.formFactor.enum,
  outputs: schemas.hardware.properties.outputs.items.enum,
  hardwareStatus: schemas.hardware.properties.status.enum,
};
for (const [group, values] of Object.entries(enums)) {
  for (const value of values) {
    if (!labels[group]?.[value]) fail("src/_data/labels.js", `missing label for ${group}.${value}`);
  }
}

if (warnings.length) {
  console.warn(`! ${warnings.length} warning(s):\n`);
  for (const w of warnings) console.warn(`  ${w}`);
  console.warn("");
}
if (errors.length) {
  console.error(`✗ ${errors.length} problem(s) found:\n`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
const counts = Object.entries(data).map(([k, v]) => `${v.length} ${k}`).join(", ");
console.log(`✓ All valid: ${counts}.`);
if (imageless) console.log(`  ${imageless} emulators and hardware entries have no image yet (freely licensed images welcome).`);
