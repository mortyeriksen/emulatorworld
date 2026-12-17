import { readCollection } from "../../scripts/load.js";
import { responsiveImage } from "../../scripts/images.js";
import { readyRelease } from "../../scripts/c64ready.js";
import { withGithub } from "../../scripts/github.js";

// "Hoxs64: Commodore 64 emulator", "VICE: C64 and VIC-20 emulator"; long lists become "multi-system".
function metaTitle(e, names, shortNames) {
  const phrase = (list) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0]);
  if (/emulator/i.test(e.name)) return e.name;
  if (e.systems.length > 2) return `${e.name}: multi-system emulator`;
  for (const lookup of [names, shortNames]) {
    const title = `${e.name}: ${phrase(e.systems.map((id) => lookup.get(id)))} emulator`;
    if (title.length <= 36) return title;
  }
  return `${e.name}: ${phrase(e.systems.map((id) => shortNames.get(id)))} emulator`;
}

// Keep whole sentences up to the limit; if that leaves too little, cut at a word.
function shorten(text, max) {
  if (text.length <= max) return text;
  const sentences = text.slice(0, max).match(/^.*[.!?](?=\s)/);
  if (sentences && sentences[0].length >= 100) return sentences[0];
  return text.slice(0, max - 1).replace(/[\s,;:]+\S*$/, "") + "…";
}

export default async function () {
  const frontendIds = new Set(readCollection("frontends").map((f) => f.id));
  const systemNames = new Map(readCollection("systems").map((s) => [s.id, s.data?.name ?? s.id]));
  const systemShortNames = new Map(readCollection("systems").map((s) => [s.id, s.data?.shortName ?? s.id]));
  const bySystemName = (a, b) => systemNames.get(a.id).localeCompare(systemNames.get(b.id), "en", { sensitivity: "base" });
  const emulators = readCollection("emulators").map(({ id, path, data }) => {
    // systems may mix plain ids and objects; keep ids in `systems` and details in `systemDetails`.
    const systemDetails = data.systems.map((s) => (typeof s === "string" ? { id: s } : s)).sort(bySystemName);
    const frontends = new Set(data.frontends ?? []);
    if (data.libretroCore) for (const f of ["retroarch", "lakka"]) if (frontendIds.has(f)) frontends.add(f);
    return { slug: id, path, ...data, systems: systemDetails.map((s) => s.id), systemDetails, frontends: [...frontends] };
  });
  await withGithub(emulators);
  const ready = emulators.find(e => e.slug === "c64ready");
  if (ready) ready.latestRelease = await readyRelease(ready.latestRelease);
  await Promise.all(emulators.map(async (e) => {
    e.screenshot = await responsiveImage("emulators", e.screenshot, [480, 960]);
    if (e.cardImage) e.cardImage = await responsiveImage("emulators", e.cardImage, [480, 960]);
  }));
  for (const e of emulators) {
    e.derived = emulators.filter((other) => other.basedOn === e.slug).map((other) => other.slug);
    e.metaTitle = metaTitle(e, systemNames, systemShortNames);
    e.metaDescription = shorten(e.description, 160);
  }
  return emulators.sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
}
