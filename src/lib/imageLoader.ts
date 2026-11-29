/** Images are plain files, so each width maps to one that already exists. */
const PHONE = 640;

export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (width > PHONE) return src;
  return src.replace(/\.webp$/, `-${PHONE}.webp`);
}
