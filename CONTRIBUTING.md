# Contributing to Emulator World

[Report a mistake](https://github.com/mortyeriksen/emulatorworld/issues/new?template=correction.md) or [suggest an entry](https://github.com/mortyeriksen/emulatorworld/issues/new?template=suggest-entry.md) on GitHub. Include the entry or page, the change you propose and a supporting link. Check [existing issues](https://github.com/mortyeriksen/emulatorworld/issues) first.

## Submit a pull request

1. Fork the repository and create a branch. Edit the JSON file in the appropriate collection or add a new one. GitHub’s file editor works for small changes.
2. For a local checkout, use Node.js 20 or newer and run `npm ci` once. Run `npm test` and `npm run build` after editing. Use `npm run dev` to preview the site.
3. Open a pull request against `main`. Explain your change and list sources for each fact or group of facts. CI runs the tests and a build.

Use one file per entry. Its name is the ID. Use lowercase letters, digits and single hyphens. For instance, `data/emulators/steem-sse.json` becomes `/emulators/steem-sse/`.

| Collection | Example | Schema |
|---|---|---|
| Emulators | [C64 READY.](data/emulators/c64ready.json) | [Emulator](schema/emulator.schema.json) |
| Systems | [C64](data/systems/c64.json) | [System](schema/system.schema.json) |
| FPGA cores | [C64 MiSTer](data/fpga/c64-mister.json) | [FPGA core](schema/fpga.schema.json) |
| Hardware | [THEA1200](data/hardware/thea1200.json) | [Hardware](schema/hardware.schema.json) |
| Frontends | [OpenEmu](data/frontends/openemu.json) | [Frontend](schema/frontend.schema.json) |

See the [contribution guide](src/contribute.md) for field descriptions and examples. Keep the `$schema` line to enable checks in editors with JSON Schema support.

## Evidence and descriptions

- Prefer the project’s documentation, code, changelog or manufacturer’s page. If those are silent, explain why you used another reliable reference.
- Leave unknown optional values out. Use `lacks` only for verified absences. Describe limited support in `partial`. Per-system `sources` links appear below the feature table.
- Keep descriptions neutral. Use official project links. Do not link to ROM, BIOS or game downloads.
- Define system-specific features in the system file. For a new shared feature or platform, update the applicable schema and [labels](src/_data/labels.js).

## Images

Use freely licensed images with permission for reuse. Check the terms for each asset, including images on project websites or in repositories. Avoid commercial game screens, desktop artwork and box art.

Put each file in `data/images/<collection>/<slug>.png`, `.jpg` or `.webp`. Record `file`, `credit`, `license` and `source` in the entry. Use `image` for system and hardware photos and `screenshot` for emulators. An optional emulator `cardImage` can use a different extension with the same slug. See [image licensing](data/LICENSE.md) and [the validator](scripts/validate.js) for accepted license labels.
