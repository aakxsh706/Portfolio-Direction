import type { LucideIcon } from "lucide-react";
import { BookOpen, Clapperboard, Database, Film, LayoutGrid, Palette, Shapes, Sparkles, SwatchBook, Wand2 } from "lucide-react";
import {
  siFigma,
  siGreensock,
  siNextdotjs,
  siNodedotjs,
  siNumpy,
  siOpencv,
  siPandas,
  siPython,
  siPytorch,
  siReact,
  siScikitlearn,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
} from "simple-icons";

/**
 * The picture shown for each tool in "Tools I work with". Brand logos come from Simple Icons
 * (CC0), imported one by one so only these end up in the page. Brands Simple Icons doesn't carry
 * get a small lettered badge in their colours; skills that aren't products get a matching icon.
 */
type Glyph =
  | { kind: "logo"; path: string; color: string }
  | { kind: "badge"; text: string; fg: string; bg: string; round?: boolean }
  | { kind: "icon"; Icon: LucideIcon };

const logo = (icon: { path: string; hex: string }): Glyph => ({ kind: "logo", path: icon.path, color: `#${icon.hex}` });
const icon = (Icon: LucideIcon): Glyph => ({ kind: "icon", Icon });

const GLYPHS: Record<string, Glyph> = {
  Python: logo(siPython),
  PyTorch: logo(siPytorch),
  "scikit-learn": logo(siScikitlearn),
  Pandas: logo(siPandas),
  NumPy: logo(siNumpy),
  OpenCV: logo(siOpencv),
  SQL: icon(Database),
  "Next.js": logo(siNextdotjs),
  React: logo(siReact),
  TypeScript: logo(siTypescript),
  "Tailwind CSS": logo(siTailwindcss),
  GSAP: logo(siGreensock),
  "Three.js": logo(siThreedotjs),
  "Node.js": logo(siNodedotjs),
  Figma: logo(siFigma),
  Canva: { kind: "badge", text: "C", fg: "#ffffff", bg: "linear-gradient(135deg,#00c4cc,#7d2ae8)", round: true },
  "Affinity Designer": { kind: "badge", text: "Ad", fg: "#ffffff", bg: "linear-gradient(135deg,#134881,#1b72be)" },
  "Adobe Photoshop": { kind: "badge", text: "Ps", fg: "#31a8ff", bg: "#001e36" },
  "UI/UX": icon(LayoutGrid),
  Branding: icon(SwatchBook),
  Layout: icon(Shapes),
  "Cinematic editing": icon(Clapperboard),
  "Colour grading": icon(Palette),
  Storytelling: icon(BookOpen),
  "AI video": icon(Sparkles),
  "Motion graphics": icon(Wand2),
  "Brand reels": icon(Film),
};

export function hasGlyph(tool: string) {
  return tool in GLYPHS;
}

/** The tool's own colour, mixed toward the page's light ink so even near-black brands read on dark. */
export function toolColor(tool: string) {
  const glyph = GLYPHS[tool];
  const base = !glyph ? "#9aa9b9" : glyph.kind === "logo" ? glyph.color : glyph.kind === "badge" ? (glyph.fg === "#ffffff" ? "#7d9fe8" : glyph.fg) : "#9aa9b9";
  return `color-mix(in srgb, ${base} 62%, #e7eef5)`;
}

/** The tool's picture, `size` pixels square. `onDark` lightens it for the page's dark background. */
export function ToolGlyph({ tool, size = 56, onDark = false }: { tool: string; size?: number; onDark?: boolean }) {
  const glyph = GLYPHS[tool];
  if (!glyph) return null;
  if (glyph.kind === "logo") {
    return (
      <svg role="img" aria-label={tool} viewBox="0 0 24 24" width={size} height={size} fill={onDark ? toolColor(tool) : glyph.color}>
        <path d={glyph.path} />
      </svg>
    );
  }
  if (glyph.kind === "badge") {
    return (
      <span
        role="img"
        aria-label={tool}
        className={`grid place-items-center font-sans font-bold leading-none tracking-tight ${glyph.round ? "rounded-full" : "rounded-[22%]"}`}
        style={{ width: size, height: size, background: glyph.bg, color: glyph.fg, fontSize: size * 0.42 }}
      >
        {glyph.text}
      </span>
    );
  }
  const { Icon } = glyph;
  return <Icon role="img" aria-label={tool} width={size} height={size} strokeWidth={1.5} className={onDark ? "text-ink" : "text-[#3d4a5c]"} />;
}
