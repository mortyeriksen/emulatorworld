---
layout: base.njk
title: Contribute
description: "Report a mistake, suggest a missing project or submit a sourced change to Emulator World on GitHub."
permalink: /contribute/
---
<section class="page-head">
  <div class="wrap">
    <h1>How to contribute</h1>
    <p class="lede">Found a mistake or a missing project? Sign in to GitHub, choose a form and include a link that supports your suggestion. You can do this without editing any files.</p>
    <p class="detail__links">
      <a class="button" href="{{ site.repo }}/issues/new?template=correction.md">Report a mistake</a>
      <a class="button button--ghost" href="{{ site.repo }}/issues/new?template=suggest-entry.md">Suggest an entry</a>
    </p>
  </div>
</section>

<div class="wrap prose">

For a correction, include the page URL, the current value and the replacement. For a new entry, give its name, category, supported systems and official website. [Check existing issues]({{ site.repo }}/issues) to see whether someone has already reported it.

<h2 id="pull-request">Submit a change yourself</h2>

1. Find the entry in the [data folder]({{ site.repo }}/tree/{{ site.branch }}/data). On an emulator page, **Edit this entry** opens the correct file on GitHub.
2. Edit the file or add a new one. GitHub may prompt you to fork the repository. Save your changes on a branch in your fork.
3. Open a pull request against `{{ site.branch }}`. Explain the change and include your [sources](#sources). GitHub runs validation and a test build. A maintainer reviews the submission before it appears on the site.

To work locally, clone your fork and open the repository folder. Use Node.js 20 or newer and npm. CI uses Node.js 22.

```sh
npm ci
npm test
npm run build
npm run dev
```

Open the address printed by the server, usually `http://localhost:8080/`. The development server stays running until you press Ctrl+C. For an offline build after installing dependencies, use `SKIP_GITHUB=1 npm run build` in a POSIX shell.

<h2 id="entry-types">Choose a file</h2>

Use lowercase letters, digits and single hyphens for the filename. Its name without `.json` is the entry’s ID, also called its slug. Check for an existing ID before adding one.

| Entry | Folder | Schema |
|---|---|---|
| [Emulator](#add-an-emulator) | `data/emulators/` | [Emulator schema](/schema/emulator.schema.json) |
| [System](#add-a-system) | `data/systems/` | [System schema](/schema/system.schema.json) |
| [FPGA core](#add-an-fpga-core) | `data/fpga/` | [Core schema](/schema/fpga.schema.json) |
| [Hardware](#add-hardware) | `data/hardware/` | [Hardware schema](/schema/hardware.schema.json) |
| [Frontend](#add-a-frontend) | `data/frontends/` | [Frontend schema](/schema/frontend.schema.json) |

See also [system features](#system-features) and [image credits and licenses](#images).

<h2 id="sources">Sources are required</h2>

Give a source for every value you add or change. One link can support several related facts.

- **Best: the project itself.** Its website, README, documentation, changelog, release notes, app store listing or source code. For hardware, the maker's product page.
- **Acceptable when the project says nothing:** a well-known reference such as a system's Wikipedia article or a long-running community wiki. Say why you used it.
- **Not enough on their own:** forum posts, videos, social media, other emulator lists, or "I've used it". Use them to point to a primary source, not as the source.
- **A "doesn't have it" needs a source too.** Only put a feature in `lacks` when the docs, a complete settings list or the code show it is missing. If you can't show either way, leave it out and the site shows "not known yet".
- **Images** need a creator credit, a license and a [source link](#images).

If you cannot verify an optional field, omit it. If a required value is missing, use the suggestion form and explain what you still need to confirm.

<h2 id="add-an-emulator">Add an emulator</h2>

1. Create `data/emulators/<slug>.json`. The slug becomes the URL (`/emulators/<slug>/`), so use lowercase letters, digits and hyphens, e.g. `steem-sse.json`.
2. Fill in the fields below. Keep the `$schema` line for suggestions in editors with JSON Schema support. Existing entries make good examples to copy from: [VICE]({{ site.repo }}/blob/{{ site.branch }}/data/emulators/vice.json) is a desktop emulator with C64 feature data, [C64 READY.]({{ site.repo }}/blob/{{ site.branch }}/data/emulators/c64ready.json) a browser-based one with mobile support, and [Clock Signal]({{ site.repo }}/blob/{{ site.branch }}/data/emulators/clock-signal.json) shows partial support for several systems. Every emulator page also has an "Edit this entry" link to its file.
3. Run `npm run validate`, then open a pull request and list your sources in its description. CI runs the same checks.


```json
{
  "$schema": "../../schema/emulator.schema.json",
  "name": "My Emulator",
  "systems": ["c64"],
  "description": "One or two neutral sentences on what makes it distinct.",
  "website": "https://example.org/",
  "repository": "https://github.com/me/my-emulator",
  "licenseType": "open-source",
  "license": "GPL-3.0-or-later",
  "platforms": ["windows", "macos", "linux"],
  "languages": ["C++"],
  "status": "active",
  "firstRelease": 2024,
  "accuracy": "high",
  "features": ["save-states"],
  "input": ["gamepad"],
  "devTools": ["debugger"],
  "requiresSystemRoms": false,
  "authors": ["Your Name"]
}
```

### Fields

The fields are the same for every system, so emulators can be compared across machines. The seven required fields are `name`, `systems`, `description`, `website`, `licenseType`, `platforms` and `status`. Open-source and source-available entries also require `license` and `repository`.

| Field | Required | Values |
|---|---|---|
| `name` | yes | Display name |
| `systems` | yes | System ids, e.g. `["c64"]`. Use an object for per-system detail: `{"id": "amiga", "support": "partial", "accuracy": "high", "features": [...]}`. `support`: {% for k, v in labels.support %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}. `features` come from the system's own feature list |
| `description` | yes | 20–300 characters, factual, no marketing copy |
| `website` | yes | Project home page |
| `licenseType` | yes | {% for k, v in labels.licenseType %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `license` | if open source or source available | Use an SPDX identifier such as `GPL-2.0-or-later` where possible. Otherwise use the license name or explain the restriction. |
| `repository` | if open source or source available | Source code URL. Online builds fetch GitHub statistics and published releases when available |
| `platforms` | yes | {% for k, v in labels.platforms %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `status` | yes | `active` for a release or commit within 12 months, `inactive` after a longer gap, `discontinued` if officially ended |
| `architectures` | no | {% for k, v in labels.architectures %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `stores` | no | List of `{"store": ..., "url": ...}`. Stores: {% for k, v in labels.stores %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `frontends` | no | Slugs from `data/frontends/`. RetroArch and Lakka are added automatically when `libretroCore` is set |
| `languages` | no | Main implementation languages |
| `firstRelease` | no | Year |
| `accuracy` | no | Overall rating: {% for k, v in labels.accuracy %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `hardwareDemand` | no | {% for k, v in labels.hardwareDemand %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `models` | no | From the system's `variants` |
| `mediaFormats` | no | File extensions from the system's `mediaFormats` |
| `features` | no | Player features: {% for k, v in labels.features %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `video` | no | {% for k, v in labels.video %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `input` | no | {% for k, v in labels.input %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `onlinePlay` | no | {% for k, v in labels.onlinePlay %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `devTools` | no | {% for k, v in labels.devTools %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `peripherals` | no | Emulated add-on hardware: {% for k, v in labels.peripherals %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `requiresSystemRoms` | no | `true` if users must supply their own BIOS/Kernal/TOS/Kickstart |
| `firmware` | no | More detail on system ROMs: {% for k, v in labels.firmware %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `hleBios` | no | `true` if it runs software without the real BIOS |
| `retroAchievements` | no | `true` if RetroAchievements is built in |
| `libretroCore` | no | Core name in RetroArch, e.g. `vice_x64sc` |
| `basedOn` | no | Slug of the emulator this is a fork, port or distribution of |
| `authors` | no | People, team or company |
| `uiLanguages` | no | Interface languages as codes, e.g. `["en", "de"]` |
| `price` | no | `{"amount": 9.95, "currency": "EUR", "freeTier": true}` for commercial entries |
| `mobile` | no | `{"support": "full", "features": [...], "lacks": [...]}`. `support`: `full` (made for phones and tablets), `partial` (runs, but limited), `none`. Features: {% for k, v in labels.mobileFeatures %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}. Use `lacks` only for features verified to be missing |
| `latestRelease` | no | Use `version`, `date` (`YYYY-MM-DD`) and an optional `url` for release notes. This also provides a fallback for offline builds. A newer GitHub Release takes precedence when available. |
| `lastVerified` | no | Date you checked the entry, `YYYY-MM-DD` |
| `links` | no | `download`, `documentation`, `forum`, `discord`, `mastodon`, `funding` |
| `screenshot` | no | Main screenshot with `file`, `credit`, `license` and `source`. See [images](#images). |
| `cardImage` | no | Alternate image for catalog cards and the homepage gallery. Use the same fields as `screenshot`. |

If an emulator covers a machine that isn't listed yet, add the system first.

<h2 id="add-a-system">Add a system</h2>

Create `data/systems/<id>.json`. Include `name`, `shortName`, `manufacturer`, `type`, `released` and `description`. Use `computer`, `console`, `handheld` or `arcade` for `type`. The release year refers to the original machine. Add the system ID to the emulators and hardware that support it.

See [Master System]({{ site.repo }}/blob/{{ site.branch }}/data/systems/master-system.json) for a short example or [Commodore 64]({{ site.repo }}/blob/{{ site.branch }}/data/systems/c64.json) for a full feature list.

<h2 id="system-features">System features</h2>

Use top-level `features` for general capabilities such as save states. For machine-specific support, use keys defined in the system file. Here is an example of a single entry inside an emulator’s `systems` array.

```json
{
  "id": "c64",
  "features": ["true-drive", "pal", "reu"],
  "partial": {
    "drives-1571-1581": "D71 and D81 images open through a virtual drive without drive CPU emulation."
  },
  "lacks": ["ntsc"],
  "sources": ["https://c64ready.com/docs/features"]
}
```

Use `features` for verified support, `partial` for a limitation with a 10–160 character explanation, and `lacks` for a verified absence. A key can appear in only one of these groups. Omit unknown values. The comparison table shows them with a question mark. The optional `sources` array adds links below the table. Include the evidence in your pull request as well.

<h2 id="add-an-fpga-core">Add an FPGA core</h2>

FPGA cores go in `data/fpga/<slug>.json` (schema: `schema/fpga.schema.json`): `name`, `systems`, `description`, `boards` ({% for k, v in labels.boards %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}), `licenseType`, `status`, and optionally `requires` ({% for k, v in labels.fpgaRequires %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}), `repository`, `accuracy`, `models` and `mediaFormats`. Include a `website` or `repository` so readers can reach the project. See the [C64 MiSTer core]({{ site.repo }}/blob/{{ site.branch }}/data/fpga/c64-mister.json).

<h2 id="add-hardware">Add hardware</h2>

Mini consoles and FPGA hardware go in `data/hardware/<slug>.json` (schema: `schema/hardware.schema.json`): `name`, `systems`, `description`, `manufacturer`, `released`, `technology` ({% for k, v in labels.hardwareTech %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}), `formFactor` ({% for k, v in labels.formFactor %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}) and `status` ({% for k, v in labels.hardwareStatus %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}). Optional: `includedGames`, `originalMedia`, `ownFiles`, `outputs`, `price` (launch price), `website` and a product photo in `image`. Examples: [THEA1200]({{ site.repo }}/blob/{{ site.branch }}/data/hardware/thea1200.json) (a full-size Amiga replica) and [Analogue Pocket]({{ site.repo }}/blob/{{ site.branch }}/data/hardware/analogue-pocket.json) (FPGA hardware).

<h2 id="add-a-frontend">Add a frontend</h2>

Frontends, launchers, installers and distributions go in `data/frontends/<slug>.json` (schema: `schema/frontend.schema.json`), with a `kind` of {% for k, v in labels.frontendKind %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}. Include `name`, `description`, `website`, `licenseType`, `platforms` and `status` along with `kind`. Emulators link to them by slug in `frontends`. See [OpenEmu]({{ site.repo }}/blob/{{ site.branch }}/data/frontends/openemu.json).

<h2 id="images">Images</h2>

Use a photo or screenshot with clear permission for reuse. Record the creator, license and original source URL. Check the terms for the specific image, including images on official project websites and in open-source repositories.

- Use your own freely licensed photos, credited [Wikimedia Commons](https://commons.wikimedia.org/) images or project images with a compatible license. Keep commercial games, desktop artwork and box art out of screenshots.
- Save the file under `data/images/<collection>/<slug>.png`. The collection matches the JSON folder. The validator also accepts `.jpg` and `.webp`.
- Use `image` for systems and hardware and `screenshot` for emulators. For a separate `cardImage`, use the same slug and another extension, as in `c64ready.png` and `c64ready.webp`.
- Each image object requires `file`, `credit`, `license` and `source`. Start the license with a recognized name such as `Public domain`, `CC0`, `CC BY-SA 4.0` or `GPL-3.0-or-later`. The validator checks the file and license label. Reviewers check the underlying permission.
- A missing system photo produces a warning. You can submit an entry without an image. See [image credits](/credits/) for examples.

## Ground rules

- **Every fact needs a source.** Link it in your pull request; see [Sources are required](#sources).
- **Each kind has its own place.** Software emulators go in `data/emulators/`, FPGA cores in `data/fpga/`, and frontends and distributions in `data/frontends/`. Mini consoles and FPGA hardware go in `data/hardware/`.
- **Use official project links.** Do not link to ROM, BIOS or game download sites.
- **Keep descriptions neutral.** Say what's distinct, not what's "best".
- **Not sure about a value? Leave it out.** Optional fields can be filled in later by someone who knows.

</div>
