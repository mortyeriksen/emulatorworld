# Emulator World

**[emulatorworld.org](https://emulatorworld.org)**: a community-curated index of emulators for classic computers and consoles, in the spirit of [jamstack.org](https://github.com/jamstack/jamstack.org)'s generator and CMS lists.

It covers 35 systems, from the Commodore 64, Amiga, Atari ST, ZX Spectrum and MSX to the NES, Mega Drive, PlayStation, Game Boy family, Nintendo 64 and arcade machines, with 103 emulators, 41 FPGA cores, 46 hardware products and 9 frontends. Contributions must include sources for the facts they add or change.

## What's on the site

- **Systems:** one page per machine, with its emulators, plus feature comparisons, file formats, FPGA cores and hardware where available.
- **Emulators:** a filterable catalogue (system, platform, license, status, feature, input, mobile support) and a detail page per emulator.
- **FPGA cores:** MiSTer cores and similar hardware re-creations.
- **Hardware:** mini consoles and FPGA machines you can buy, such as THEC64, THEA500 Mini and Analogue Pocket.
- **Finder:** `/finder/` suggests active emulators for a system, device and use case. Selections can be shared by URL.
- **Releases:** `/releases/` lists the latest known version per emulator, core or frontend. Builds check GitHub Releases and the C64 READY. changelog and keep the latest dated entry. Offline builds use the saved versions in the catalog.
- **Frontends:** RetroArch, EmuDeck, Batocera, ES-DE and other tools that run emulators for you.
- **Credits:** every image with its author, license and source.
- **Data API:** everything as JSON at `/api/emulators.json`, `/api/systems.json`, `/api/fpga.json`, `/api/hardware.json` and `/api/frontends.json`.

## How it works

```
data/
  systems/      one JSON file per machine            (c64.json, amiga.json, …)
  emulators/    one JSON file per emulator           (vice.json, hatari.json, …)
  fpga/         FPGA cores (MiSTer and others)
  hardware/     mini consoles and FPGA hardware
  frontends/    frontends, launchers and distributions
  images/       screenshots and photos, one folder per collection
schema/         JSON Schemas every data file must match
scripts/        validate.js   schema, cross-reference and image license checks
                format.py     rewrites data files in the house style
                load.js       reads the data (shared by the validator and the site)
                images.js     resizes images at build time
                github.js     fetches GitHub stars and releases at build time
src/            the Eleventy website
```

- **Data** is plain JSON, validated against `schema/*.schema.json`. Emulators share the same attributes whatever machine they emulate (platforms, license, status, accuracy, features, input, mobile support, ROM requirements and more), so they can be compared side by side.
- **System-specific details** live on the system: each system file can define its own `features`, `mediaFormats` and `variants` (models), and emulators tick them per system. The validator checks every value against those lists.
- **Known, missing and unknown are different things.** A system feature can be listed as `features` (has it), `partial` (partly, with a note) or `lacks` (verified missing). Anything else shows as "not known yet" instead of being treated as a no. Mobile features work the same way.
- **Images** must be freely licensed (Wikimedia Commons, a project's open-source repository, or your own capture or photo under CC0/CC BY/CC BY-SA), and screenshots must not show commercial games or other third-party artwork. The validator checks the license. Each image is credited on its page and listed on `/credits/`; cards without an image show the project details alone.
- **GitHub stats** (stars, last push, latest release) are fetched at build time for projects on GitHub and cached for a day in `.cache/`.
- **The website** is a static [Eleventy](https://www.11ty.dev/) build with a retro packaging design: black covers, rainbow stripes, slanted Anton headings and Source Serif 4 body text. Images are resized to responsive WebP at build time with `@11ty/eleventy-img`, plus a JPEG of up to 1,200 px for social sharing previews (Open Graph and Twitter cards).
- **Search engines** get a canonical URL on every page, plus `/sitemap.xml` and `/robots.txt`, all generated at build time from `site.url`.

## Develop

Requires Node.js 20+ (CI and Netlify use 22). `scripts/format.py` needs Python 3.

```bash
npm ci
npm run dev        # dev server at http://localhost:8080 with live reload
npm test           # validate every data file and run the tests
npm run build      # validate + build the static site into _site/
```

CI (`.github/workflows/ci.yml`) runs the tests and a full build on every pull request and every push to `main`.

After editing data files by hand or with a script, `python3 scripts/format.py data/emulators/<slug>.json` rewrites them in the house style.

Environment variables:

| Variable | Effect |
|---|---|
| `GITHUB_TOKEN` | Raises the GitHub API limit from 60 to 5,000 requests/hour. The build makes two requests per GitHub project, so set it for full builds (`GITHUB_TOKEN=$(gh auth token) npm run build`). CI passes it automatically. |
| `SKIP_GITHUB=1` | Build offline without fetching GitHub stats or the C64 READY. changelog. |

## Hosting

`_site/` is a plain static site. Host it anywhere:

- **Cloudflare Pages / Vercel:** build command `npm run build`, output directory `_site`.
- **Netlify:** connect the repo; `netlify.toml` is included.
- **GitHub Pages:** build in an Action and upload `_site` with `actions/upload-pages-artifact`.

Set `GITHUB_TOKEN` as an environment variable on the host (a read-only token is enough). Without it the build still works, but most GitHub stats will be missing.

`src/_data/site.js` holds the site's settings:

- `url`: the public address, used for canonical links, social previews, the sitemap and `robots.txt`.
- `repo` and `branch`: the GitHub repository, used for "edit this entry" and contribute links.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the contribute page on the site, which links to the schemas for all five collections. In short: add or edit a file under `data/`, run `npm run validate`, open a pull request with a source for every fact you add. Only record what you can verify; leave a field out rather than guess. Images must be freely licensed (see above).

## License

- **Code** (the website, scripts and schemas): [MIT](LICENSE).
- **Data** (the JSON files in `data/`): [CC BY 4.0](data/LICENSE.md). Reuse it freely with credit to Emulator World.
- **Images** in `data/images/` keep their own licenses, recorded next to each image in the data and listed on the site's credits page. See [data/LICENSE.md](data/LICENSE.md) for details, and open an issue if you own an image and want it changed or removed.

Use official project links for software and hardware. Do not submit ROM, BIOS or game download links.

