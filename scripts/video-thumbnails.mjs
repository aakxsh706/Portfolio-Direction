// Saves each edit's YouTube stills into public/work/video/, so visitors contact YouTube only when they press play.
// Run after adding a video to VIDEOS in src/lib/content.ts, then run image-variants.mjs.
import { mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";

const content = readFileSync("src/lib/content.ts", "utf8");
const videos = [...content.matchAll(/id: "([\w-]{11})"[\s\S]*?vertical: (true|false)/g)].map(([, id, vertical]) => ({ id, vertical: vertical === "true" }));

mkdirSync("public/work/video", { recursive: true });
for (const { id, vertical } of videos) {
  for (const still of ["maxresdefault", "maxres1", "maxres2", "maxres3"]) {
    const response = await fetch(`https://i.ytimg.com/vi/${id}/${still}.jpg`);
    if (!response.ok) throw new Error(`${id}/${still}: ${response.status}`);
    const image = sharp(Buffer.from(await response.arrayBuffer()));
    const { width, height } = await image.metadata();
    // vertical edits arrive pillarboxed in a widescreen still: keep only the picture
    if (vertical) image.extract({ left: Math.round((width - (height * 9) / 16) / 2), top: 0, width: Math.round((height * 9) / 16), height });
    await image.webp({ quality: 74, effort: 6 }).toFile(`public/work/video/${id}-${still}.webp`);
    console.log(id, still);
  }
}
