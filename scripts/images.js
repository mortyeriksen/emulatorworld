// Resizes images from data/images/ into responsive WebP files for the website,
// plus one JPEG (max 1200 px wide) for social sharing previews.
import Image from "@11ty/eleventy-img";
import { join } from "node:path";
import { root } from "./load.js";

export async function responsiveImage(kind, image, widths) {
  if (!image) return null;
  const source = join(root, "data", "images", kind, image.file);
  const stem = image.file.replace(/\.\w+$/, "");
  const metadata = await Image(source, {
    widths,
    formats: ["webp"],
    outputDir: join(root, "_site", "img", kind),
    urlPath: `/img/${kind}/`,
    filenameFormat: (id, src, width, format) => `${stem}-${id}-${width}.${format}`,
  });
  const versions = metadata.webp;
  const largest = versions.at(-1);
  const share = await Image(source, {
    widths: [1200],
    formats: ["jpeg"],
    outputDir: join(root, "_site", "img", kind),
    urlPath: `/img/${kind}/`,
    filenameFormat: (id, src, width, format) => `${stem}-${id}-share.${format}`,
  });
  const og = share.jpeg[0];
  return {
    og: { url: og.url, width: og.width, height: og.height },
    ...image,
    src: largest.url,
    srcset: versions.map((v) => v.srcset).join(", "),
    width: largest.width,
    height: largest.height,
  };
}
