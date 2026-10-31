---
layout: base.njk
title: Contribute
description: "How to add or correct an emulator, system or hardware entry on Emulator World, with sources for every fact."
permalink: /contribute/
---
<section class="page-head">
  <div class="wrap">
    <h1>Contribute</h1>
    <p class="lede">Every emulator and system on this site is a small JSON file in the <a href="{{ site.repo }}">GitHub repository</a>. To add or fix one, open a pull request with sources for what you changed. The site rebuilds from the data automatically.</p>
  </div>
</section>

<div class="wrap prose">

<h2 id="sources">Sources are required</h2>

Everything on Emulator World is checked against a source, so every value you add or change needs one. List them in your pull request description, one link per fact or group of facts:

- **Best: the project itself.** Its website, README, documentation, changelog, release notes, app store listing or source code. For hardware, the maker's product page.
- **Acceptable when the project says nothing:** a well-known reference such as a system's Wikipedia article or a long-running community wiki. Say why you used it.
- **Not enough on their own:** forum posts, videos, social media, other emulator lists, or "I've used it". Use them to point to a primary source, not as the source.
- **A "doesn't have it" needs a source too.** Only put a feature in `lacks` when the docs, a complete settings list or the code show it is missing. If you can't show either way, leave it out and the site shows "not known yet".
- **Images:** give where the image came from and its license (see Images below).

Pull requests without sources can't be merged. If you're not sure about a value, leave it out; someone who knows can add it later.

## Add an emulator

1. Create `data/emulators/<slug>.json`. The slug becomes the URL (`/emulators/<slug>/`), so use lowercase letters, digits and hyphens, e.g. `steem-sse.json`.
2. Fill in the fields below. Your editor will autocomplete and check them if you keep the `$schema` line. Existing entries make good examples to copy from: [VICE]({{ site.repo }}/blob/{{ site.branch }}/data/emulators/vice.json) is a desktop emulator with full C64 feature data, [C64 READY.]({{ site.repo }}/blob/{{ site.branch }}/data/emulators/c64ready.json) a browser-based one with mobile support, and [Clock Signal]({{ site.repo }}/blob/{{ site.branch }}/data/emulators/clock-signal.json) shows partial support for several systems. Every emulator page also has an "Edit this entry" link to its file.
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

The fields are the same for every system, so emulators can be compared across machines. Only the first block is required; leave out anything you can't verify.

| Field | Required | Values |
|---|---|---|
| `name` | yes | Display name |
| `systems` | yes | System ids, e.g. `["c64"]`. Use an object for per-system detail: `{"id": "amiga", "support": "partial", "accuracy": "high", "features": [...]}`. `support`: {% for k, v in labels.support %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}. `features` come from the system's own feature list |
| `description` | yes | 20–300 characters, factual, no marketing copy |
| `website` | yes | Project home page |
| `licenseType` | yes | {% for k, v in labels.licenseType %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `license` | if open source or source available | SPDX id, e.g. `GPL-2.0-or-later` |
| `repository` | if open source or source available | Source code URL. GitHub repos show stars and the latest release automatically |
| `platforms` | yes | {% for k, v in labels.platforms %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %} |
| `status` | yes | `active` (activity in the last 12 months), `inactive`, `discontinued` |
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
| `latestRelease` | no | `{"version", "date"}`. Filled in automatically for GitHub projects |
| `lastVerified` | no | Date you checked the entry, `YYYY-MM-DD` |
| `links` | no | `download`, `documentation`, `forum`, `discord`, `mastodon`, `funding` |
| `screenshot` | should | `{"file", "credit", "license", "source"}`, see Images below |

If an emulator covers a machine that isn't listed yet, add the system first.

<h2 id="add-a-system">Add a system</h2>

Create `data/systems/<id>.json`. The id is what emulators use in `systems`, so keep it short, like `master-system`, `pc-engine`, `apple-ii` or `atari-800`, none of which are covered yet. For a complete example with features, file formats and models, see [the Commodore 64]({{ site.repo }}/blob/{{ site.branch }}/data/systems/c64.json).

```json
{
  "$schema": "../../schema/system.schema.json",
  "name": "Sega Master System",
  "shortName": "Master System",
  "manufacturer": "Sega",
  "type": "console",
  "released": 1985,
  "cpu": "Zilog Z80 @ 3.58 MHz",
  "variants": ["Mark III", "Master System", "Master System II"],
  "description": "One or two sentences on the machine and why it matters.",
  "wikipedia": "https://en.wikipedia.org/wiki/Master_System",
  "accentColor": "#1d4ed8"
}
```

<h2 id="system-features">System features</h2>

Some things only make sense for one machine: true drive emulation on the C64, Kickstart versions on the Amiga. Instead of adding fields for each machine, a system file lists its own `features` (and `mediaFormats` and `variants`), and emulators tick them per system:

```json
"systems": [{ "id": "c64", "features": ["true-drive", "pal", "reu"], "lacks": ["ntsc"] }]
```

`features` are what the emulator has; `partial` maps a feature to a short note when it only partly works (for example, opening 1581 disks without emulating the drive); `lacks` are what it is verified **not** to have. Anything in neither list is shown as "not known yet", so only use `lacks` when the docs or the software show the feature is missing.

The system page turns these into a comparison table. Keep the list to features people actually choose emulators by.

<h2 id="add-an-fpga-core">Add an FPGA core</h2>

FPGA cores go in `data/fpga/<slug>.json` (schema: `schema/fpga.schema.json`): `name`, `systems`, `description`, `boards` ({% for k, v in labels.boards %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}), `licenseType`, `status`, and optionally `requires` ({% for k, v in labels.fpgaRequires %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}), `repository`, `accuracy`, `models` and `mediaFormats`.

<h2 id="add-hardware">Add hardware</h2>

Mini consoles and FPGA hardware go in `data/hardware/<slug>.json` (schema: `schema/hardware.schema.json`): `name`, `systems`, `description`, `manufacturer`, `released`, `technology` ({% for k, v in labels.hardwareTech %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}), `formFactor` ({% for k, v in labels.formFactor %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}) and `status` ({% for k, v in labels.hardwareStatus %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}). Optional: `includedGames`, `originalMedia`, `ownFiles`, `outputs`, `price` (launch price), `website` and a product photo in `image`. Examples: [THEA1200]({{ site.repo }}/blob/{{ site.branch }}/data/hardware/thea1200.json) (a pre-order mini console) and [Analogue Pocket]({{ site.repo }}/blob/{{ site.branch }}/data/hardware/analogue-pocket.json) (FPGA hardware).

<h2 id="add-a-frontend">Add a frontend</h2>

Frontends, launchers, installers and distributions go in `data/frontends/<slug>.json` (schema: `schema/frontend.schema.json`), with a `kind` of {% for k, v in labels.frontendKind %}`{{ k }}`{% if not loop.last %}, {% endif %}{% endfor %}. Emulators link to them by slug in `frontends`.

<h2 id="images">Images</h2>

Only freely licensed images are accepted, because the site and its data are published openly. An entry without an image shows a missing-photo icon, which is better than an image we may not use.

- **Allowed:** your own photos or captures, released under CC0, CC BY or CC BY-SA; images from [Wikimedia Commons](https://commons.wikimedia.org/) with their Commons license; and screenshots from a project's own repository when the repository has an open license (GPL, MIT and so on). A capture of an open-source emulator's interface is covered by that emulator's license.
- **Not allowed:** images from official websites, shops or press kits, unless the page gives an open license; anything from a repository with no license or a non-commercial one; and screenshots showing a commercial game, box art, a commercial operating system's desktop or other third-party artwork. Show the emulator's own interface, a boot screen, a free homebrew game or a test program instead.
- Put the file in `data/images/<kind>/<slug>.png` (or `.jpg`/`.webp`) and add an entry with `file`, `credit`, `license` and `source`. `license` must start with the license name, for example `CC BY-SA 4.0`, `Public domain` or `GPL-2.0 (project repository)`. The validator rejects anything else.

## Ground rules

- **Every fact needs a source.** Link it in your pull request; see [Sources are required](#sources).
- **Each kind has its own place.** Software emulators go in `data/emulators/`, FPGA cores in `data/fpga/`, and frontends and distributions in `data/frontends/`. Mini consoles and FPGA hardware go in `data/hardware/`.
- **Link to official sources.** No ROM or game download sites.
- **Keep descriptions neutral.** Say what's distinct, not what's "best".
- **Not sure about a value? Leave it out.** Optional fields can be filled in later by someone who knows.

</div>
