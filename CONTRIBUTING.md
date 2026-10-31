# Contributing to Emulator World

Each emulator is one JSON file in `data/emulators/` and each system is one JSON file in `data/systems/`. To add or fix an entry:

1. Fork the repo and create or edit the file.
2. Run `npm install` once, then `npm run validate`.
3. Open a pull request. CI runs the same validation and a test build.

The full field reference, with templates, is on the site at [/contribute/](https://emulatorworld.org/contribute/) (source: `src/contribute.md`). The JSON Schemas in `schema/` are the source of truth. Keep the `"$schema"` line at the top of each file and editors such as VS Code will autocomplete and validate fields as you type.

## Rules of thumb

- **Sources are required.** Every value you add or change needs a source, listed in the pull request description. Prefer the project itself (website, README, docs, changelog, code); for hardware, the maker's product page. A feature in `lacks` needs a source showing it is missing. Pull requests without sources can't be merged.
- **Copy from an existing entry.** `data/emulators/vice.json`, `data/emulators/c64ready.json`, `data/systems/c64.json` and `data/hardware/thea1200.json` are good starting points.
- **File name = id.** `data/emulators/steem-sse.json` becomes `/emulators/steem-sse/`. Use lowercase letters, digits and single hyphens.
- **Fields are shared across all systems.** Don't add machine-specific fields. If something is broadly useful (e.g. a new feature tag), propose it in the schema and `src/_data/labels.js` in its own PR.
- **Leave out what you don't know.** Optional fields can be filled in later.
- **Official links only.** No ROM, BIOS or game download sites.
- **Neutral descriptions.** One or two sentences on what's distinct.

## Images

Only freely licensed images are accepted. An entry without an image shows a missing-photo icon, which is better than an image we may not use.

- Put the file in `data/images/emulators/<slug>.png` (or `.jpg`/`.webp`), `data/images/systems/<id>.jpg` or `data/images/hardware/<slug>.jpg`. Any size works; the build makes resized WebP versions.
- Add a `screenshot` (or `image` for systems and hardware) entry with `file`, `credit`, `license` and `source`. `license` must start with the license name, such as `CC BY-SA 4.0`, `Public domain` or `GPL-2.0 (project repository)`; the validator rejects anything else.
- **Allowed:** your own photos or captures (released under CC0, CC BY or CC BY-SA), Wikimedia Commons images with their Commons license, and screenshots from a project's own repository when it has an open license. A capture of an open-source emulator's interface is covered by that emulator's license.
- **Not allowed:** images from official websites, shops or press kits (unless the page gives an open license), anything from a repository with no license or a non-commercial one, and screenshots showing a commercial game, box art, a commercial operating system's desktop or other third-party artwork. Show the emulator's own interface, a boot screen, a free homebrew game or a test program instead.

## Adding a new feature tag, platform or other enum value

1. Add the value to the `enum` in `schema/emulator.schema.json`.
2. Add a human-readable label in `src/_data/labels.js`. Validation fails if a label is missing.
