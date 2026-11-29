// Writes a phone-sized copy next to each image: bmw.webp -> bmw-640.webp.
// src/lib/imageLoader.ts picks between them. Run after adding or replacing an image.
import { readdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const WIDTH = 640;

for (const dir of ["public/images", "public/work/design", "public/work/web", "public/work/video", "public/work/projects"]) {
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".webp") || name.endsWith(`-${WIDTH}.webp`)) continue;
    const out = join(dir, name.replace(".webp", `-${WIDTH}.webp`));
    await sharp(join(dir, name)).resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 72, effort: 6 }).toFile(out);
    console.log(out);
  }
}
