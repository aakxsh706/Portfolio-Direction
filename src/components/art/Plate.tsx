import { useId, type ReactNode } from "react";
import type { PlateKind } from "@/lib/content";

/**
 * Art-directed tech plates, drawn entirely from the plate tokens in
 * globals.css so they share the site's palette. Scenes share a 1200×800 stage
 * with a field, a blueprint grid and a glow; each adds its own subject.
 * `slice` cropping keeps the subject centred in any frame ratio.
 */

const V = { w: 1200, h: 800 };
const n = (v: number) => Math.round(v * 10) / 10;

type Ids = { field: string; board: string; glow: string; filter: string };

/** seeded PRNG so scatter points and noise are identical on every render */
function rng(seed: number) {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GRID = (() => {
  let d = "";
  for (let x = 40; x < V.w; x += 40) d += `M${x},0V${V.h}`;
  for (let y = 40; y < V.h; y += 40) d += `M0,${y}H${V.w}`;
  return d;
})();

function Stage({ ids, glow, floor, children }: { ids: Ids; glow: [number, number, number]; floor?: number; children: ReactNode }) {
  const [gx, gy, gr] = glow;
  return (
    <>
      <rect width={V.w} height={V.h} fill={`url(#${ids.field})`} />
      <path d={GRID} style={{ stroke: "var(--wire)" }} strokeWidth={1} strokeOpacity={0.12} />
      <circle cx={gx} cy={gy} r={gr * 3.2} fill={`url(#${ids.glow})`} opacity={0.6} />
      {floor !== undefined && (
        <>
          <rect y={floor} width={V.w} height={V.h - floor} fill={`url(#${ids.board})`} />
          <line x1={0} x2={V.w} y1={floor} y2={floor} style={{ stroke: "var(--wire)" }} strokeOpacity={0.3} />
        </>
      )}
      {children}
    </>
  );
}

const lit = { fill: "var(--chip-1)" };
const shade = { fill: "var(--chip-2)" };
const deep = { fill: "var(--deep)" };
const line = { stroke: "var(--wire)", fill: "none" };
const ink = { stroke: "var(--ink)", fill: "none" };
const accent = { stroke: "var(--accent)", fill: "none" };
const mono = { fontFamily: "var(--font-mono)", letterSpacing: "0.08em" };

function Network() {
  const xs = [200, 400, 600, 800, 1000];
  const counts = [4, 6, 6, 5, 3];
  const layers = counts.map((c, l) => Array.from({ length: c }, (_, i) => [xs[l], 400 + (i - (c - 1) / 2) * 96] as const));
  const path = [1, 2, 3, 2, 1];
  return (
    <>
      {layers.slice(0, -1).map((layer, l) =>
        layer.flatMap(([x1, y1], i) =>
          layers[l + 1].map(([x2, y2], j) => (
            <line key={`${l}-${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} style={line} strokeWidth={1.2} strokeOpacity={0.35} />
          )),
        ),
      )}
      {path.slice(0, -1).map((i, l) => {
        const [x1, y1] = layers[l][i];
        const [x2, y2] = layers[l + 1][path[l + 1]];
        return <line key={`p${l}`} x1={x1} y1={y1} x2={x2} y2={y2} style={accent} strokeWidth={4} strokeLinecap="round" />;
      })}
      {layers.map((layer, l) =>
        layer.map(([x, y], i) => {
          const on = path[l] === i;
          return (
            <g key={`${l}-${i}`}>
              {on && <circle cx={x} cy={y} r={34} style={{ fill: "var(--accent)" }} opacity={0.18} />}
              <circle cx={x} cy={y} r={18} style={on ? { fill: "var(--accent)" } : { fill: "var(--field-1)", stroke: "var(--wire)" }} strokeWidth={3} />
            </g>
          );
        }),
      )}
    </>
  );
}

function Scatter() {
  const r = rng(7);
  const clusters = [
    { cx: 380, cy: 540, color: "var(--wire)" },
    { cx: 640, cy: 380, color: "var(--accent)" },
    { cx: 900, cy: 230, color: "var(--glow)" },
  ];
  return (
    <>
      <path d="M160,140V660H1100" style={ink} strokeWidth={2} strokeOpacity={0.5} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={160 + (i + 1) * 104} x2={160 + (i + 1) * 104} y1={660} y2={672} style={ink} strokeOpacity={0.4} />
      ))}
      {clusters.map((c, k) => (
        <g key={k}>
          <ellipse cx={c.cx} cy={c.cy} rx={120} ry={84} style={line} strokeDasharray="6 8" strokeOpacity={0.6} />
          {Array.from({ length: 26 }, (_, i) => {
            const a = r() * Math.PI * 2;
            const d = Math.sqrt(r());
            return <circle key={i} cx={n(c.cx + Math.cos(a) * d * 100)} cy={n(c.cy + Math.sin(a) * d * 66)} r={7} style={{ fill: c.color }} opacity={0.85} />;
          })}
        </g>
      ))}
      <line x1={200} y1={640} x2={1080} y2={150} style={accent} strokeWidth={3} strokeDasharray="14 10" />
    </>
  );
}

function Vision() {
  const cols = 16;
  const rows = 10;
  const size = 46;
  const x0 = (V.w - cols * size) / 2;
  const y0 = 150;
  const cells = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const d = Math.min(Math.hypot(i - 6.5, (j - 5) * 1.2), Math.hypot(i - 9.5, (j - 4) * 1.3) + 0.6);
      const alpha = d < 2.4 ? 0.85 : d < 3.6 ? 0.5 : d < 4.8 ? 0.22 : 0.06;
      cells.push(<rect key={`${i}-${j}`} x={x0 + i * size + 1} y={y0 + j * size + 1} width={size - 2} height={size - 2} style={{ fill: "var(--ink)" }} opacity={alpha} />);
    }
  }
  const bx = x0 + 2 * size;
  const by = y0 + 0.5 * size;
  const bw = 11.5 * size;
  const bh = 9 * size;
  const c = 34;
  return (
    <>
      {cells}
      <rect x={bx} y={by} width={bw} height={bh} style={accent} strokeWidth={3} strokeDasharray="10 8" />
      <path
        d={`M${bx},${by + c}V${by}H${bx + c} M${bx + bw - c},${by}H${bx + bw}V${by + c} M${bx + bw},${by + bh - c}V${by + bh}H${bx + bw - c} M${bx + c},${by + bh}H${bx}V${by + bh - c}`}
        style={accent}
        strokeWidth={8}
      />
      <rect x={bx} y={by - 46} width={230} height={40} style={{ fill: "var(--accent)" }} />
      <text x={bx + 14} y={by - 19} fontSize={22} style={{ ...mono, fill: "var(--field-1)" }}>
        OBJECT 0.97
      </text>
    </>
  );
}

function Browser() {
  const x = 180;
  const y = 130;
  const w = 840;
  const h = 520;
  return (
    <>
      <ellipse cx={600} cy={y + h + 40} rx={420} ry={26} style={deep} opacity={0.14} />
      <rect x={x} y={y} width={w} height={h} rx={18} style={{ fill: "var(--surface)", stroke: "var(--wire)" }} strokeWidth={2} />
      <path d={`M${x},${y + 56}H${x + w}`} style={line} strokeWidth={2} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 32 + i * 26} cy={y + 28} r={8} style={i === 0 ? { fill: "var(--accent)" } : shade} />
      ))}
      <rect x={x + 130} y={y + 16} width={480} height={24} rx={12} style={{ fill: "var(--field-2)" }} />
      <rect x={x + 40} y={y + 90} width={420} height={36} rx={4} style={deep} opacity={0.8} />
      <rect x={x + 40} y={y + 140} width={300} height={16} rx={4} style={shade} opacity={0.6} />
      <rect x={x + 40} y={y + 180} width={140} height={42} rx={21} style={{ fill: "var(--accent)" }} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={x + 40 + i * 260} y={y + 260} width={240} height={210} rx={10} style={{ fill: "var(--field-1)", stroke: "var(--chip-1)" }} strokeWidth={2} />
          <rect x={x + 60 + i * 260} y={y + 280} width={200} height={110} rx={6} style={lit} />
          <rect x={x + 60 + i * 260} y={y + 410} width={150} height={14} rx={4} style={shade} opacity={0.6} />
          <rect x={x + 60 + i * 260} y={y + 436} width={100} height={14} rx={4} style={shade} opacity={0.35} />
        </g>
      ))}
      <path d={`M${x + 540},${y + 140}l120,-40l60,30l90,-60`} style={accent} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M850,520l0,58l16,-14l12,26l12,-6l-12,-25l22,-2Z" style={{ fill: "var(--ink)", stroke: "var(--surface)" }} strokeWidth={3} />
    </>
  );
}

function Chip() {
  const traces: string[] = [];
  const pads: [number, number][] = [];
  for (let i = 0; i < 8; i++) {
    const t = 300 + i * 40;
    const out = 120 + (i % 3) * 60;
    const bend = i < 4 ? -50 : 50;
    traces.push(`M400,${t}H${400 - out}l${-50},${bend}H40`);
    traces.push(`M800,${t}H${800 + out}l50,${bend}H1160`);
    pads.push([400 - out - 50, t + bend], [800 + out + 50, t + bend]);
  }
  for (let i = 0; i < 6; i++) {
    const s = 450 + i * 60;
    traces.push(`M${s},200V${140 - (i % 2) * 40}l${i < 3 ? -40 : 40},-40V0`);
    traces.push(`M${s},600V${660 + (i % 2) * 40}l${i < 3 ? -40 : 40},40V800`);
  }
  return (
    <>
      {traces.map((d, i) => (
        <path key={i} d={d} style={i % 5 === 0 ? accent : line} strokeWidth={i % 5 === 0 ? 4 : 2.5} strokeOpacity={i % 5 === 0 ? 1 : 0.6} />
      ))}
      {pads.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={7} style={{ fill: "var(--field-1)", stroke: "var(--wire)" }} strokeWidth={2.5} />
      ))}
      <rect x={400} y={200} width={400} height={400} rx={26} style={lit} />
      <rect x={400} y={200} width={400} height={400} rx={26} style={line} strokeWidth={3} />
      <rect x={500} y={300} width={200} height={200} rx={10} style={deep} />
      <rect x={530} y={330} width={140} height={140} rx={6} style={{ fill: "var(--accent)" }} opacity={0.25} />
      <circle cx={430} cy={230} r={8} style={shade} />
      <text x={600} y={560} textAnchor="middle" fontSize={22} style={{ ...mono, fill: "var(--deep)" }}>
        AI-01
      </text>
    </>
  );
}

function Prompt() {
  const x = 200;
  const y = 150;
  const lines = ["$ python ask.py", "> who is this for?", "> what do they need to know?", "> what does a good answer look like?"];
  return (
    <>
      <rect x={x} y={y} width={800} height={500} rx={16} style={deep} />
      <path d={`M${x},${y + 52}H${x + 800}`} style={{ stroke: "var(--glow-core)" }} strokeOpacity={0.15} strokeWidth={2} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 30 + i * 24} cy={y + 26} r={7} style={{ fill: "var(--glow-core)" }} opacity={0.35} />
      ))}
      {lines.map((t, i) => (
        <text key={i} x={x + 44} y={y + 120 + i * 62} fontSize={30} style={{ ...mono, fill: "var(--glow-core)" }} opacity={i === 0 ? 0.55 : 1}>
          {t}
        </text>
      ))}
      <text x={x + 44} y={y + 120 + 4 * 62} fontSize={30} style={{ ...mono, fill: "var(--accent)" }}>
        {">"}
      </text>
      <rect x={x + 80} y={y + 96 + 4 * 62} width={18} height={32} style={{ fill: "var(--accent)" }} className="animate-[blink_1.1s_steps(1)_infinite] motion-reduce:animate-none" />
    </>
  );
}

function Histogram() {
  const bins = 18;
  const bw = 46;
  const x0 = (V.w - bins * bw) / 2;
  const base = 640;
  const heights = Array.from({ length: bins }, (_, i) => 360 * Math.exp(-((i - 7) ** 2) / 14) + 30 * Math.exp(-((i - 15) ** 2) / 1.2) + 12);
  const curve = heights.map((h, i) => `${i === 0 ? "M" : "L"}${n(x0 + i * bw + bw / 2)},${n(base - h)}`).join("");
  return (
    <>
      <path d={`M${x0 - 30},${base}H${x0 + bins * bw + 30}`} style={ink} strokeWidth={2} strokeOpacity={0.5} />
      {heights.map((h, i) =>
        i === 11 ? (
          <rect key={i} x={x0 + i * bw + 4} y={base - 200} width={bw - 8} height={200} style={accent} strokeWidth={2.5} strokeDasharray="8 7" />
        ) : (
          <g key={i}>
            <rect x={x0 + i * bw + 4} y={base - h} width={bw - 8} height={h} style={i === 15 ? { fill: "var(--accent)" } : lit} />
            <line x1={x0 + i * bw + 4} x2={x0 + i * bw + bw - 4} y1={base - h} y2={base - h} style={line} strokeWidth={3} />
          </g>
        ),
      )}
      <path d={curve} style={accent} strokeWidth={3} strokeLinejoin="round" opacity={0.7} />
      <text x={x0 + 11 * bw + bw / 2} y={base - 214} textAnchor="middle" fontSize={20} style={{ ...mono, fill: "var(--accent)" }}>
        NaN
      </text>
    </>
  );
}

function Layers() {
  const cx = 600;
  const w = 300;
  const h = 120;
  const t = 34;
  const labels = ["OUTPUT", "HIDDEN", "HIDDEN", "INPUT"];
  return (
    <>
      <ellipse cx={cx} cy={680} rx={360} ry={70} style={deep} opacity={0.12} />
      {[0, 1, 2, 3].map((k) => {
        const yy = 230 + k * 120;
        const top = k === 0;
        return (
          <g key={k}>
            <path d={`M${cx - w},${yy}V${yy + t}L${cx},${yy + h + t}V${yy + h}Z`} style={lit} />
            <path d={`M${cx + w},${yy}V${yy + t}L${cx},${yy + h + t}V${yy + h}Z`} style={shade} />
            <path
              d={`M${cx - w},${yy}L${cx},${yy - h}L${cx + w},${yy}L${cx},${yy + h}Z`}
              style={top ? { fill: "var(--accent)" } : { fill: "var(--field-1)", stroke: "var(--wire)" }}
              strokeWidth={2}
              opacity={top ? 0.9 : 1}
            />
            <text x={cx + w + 40} y={yy + 10} fontSize={20} style={{ ...mono, fill: "var(--ink)" }} opacity={0.6}>
              {labels[k]}
            </text>
          </g>
        );
      }).reverse()}
    </>
  );
}

function Loss() {
  const r = rng(11);
  const x0 = 180;
  const x1 = 1060;
  const base = 640;
  const pts = Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    const train = 420 * Math.exp(-t * 4.2) + 40 + (r() - 0.5) * 26 * (1 - t);
    const val = 420 * Math.exp(-t * 3.4) + 70 + (r() - 0.5) * 30 * (1 - t);
    return { x: x0 + t * (x1 - x0), train: base - train, val: base - val };
  });
  const d = (k: "train" | "val") => pts.map((p, i) => `${i ? "L" : "M"}${n(p.x)},${n(p[k])}`).join("");
  const last = pts[pts.length - 1];
  return (
    <>
      <path d={`M${x0},140V${base}H${x1 + 40}`} style={ink} strokeWidth={2} strokeOpacity={0.5} />
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={x0} x2={x1 + 40} y1={base - f * 480} y2={base - f * 480} style={line} strokeOpacity={0.3} strokeDasharray="4 8" />
      ))}
      <path d={d("val")} style={line} strokeWidth={3} strokeDasharray="10 8" />
      <path d={d("train")} style={accent} strokeWidth={4} strokeLinejoin="round" />
      {pts.map((p, i) => i % 3 === 0 && <circle key={i} cx={n(p.x)} cy={n(p.train)} r={6} style={{ fill: "var(--accent)" }} />)}
      <circle cx={n(last.x)} cy={n(last.train)} r={30} style={{ fill: "var(--accent)" }} opacity={0.2} />
      <circle cx={n(last.x)} cy={n(last.train)} r={11} style={{ fill: "var(--accent)" }} />
      <text x={x1 + 40} y={base + 40} textAnchor="end" fontSize={20} style={{ ...mono, fill: "var(--ink)" }} opacity={0.6}>
        EPOCH →
      </text>
      <text x={x0 + 14} y={160} fontSize={20} style={{ ...mono, fill: "var(--ink)" }} opacity={0.6}>
        LOSS
      </text>
    </>
  );
}

const SCENES: Record<PlateKind, { glow: [number, number, number]; floor?: number; Scene: () => ReactNode }> = {
  network: { glow: [600, 400, 120], Scene: Network },
  scatter: { glow: [640, 380, 110], Scene: Scatter },
  vision: { glow: [560, 380, 130], Scene: Vision },
  browser: { glow: [900, 200, 90], floor: 690, Scene: Browser },
  chip: { glow: [600, 400, 150], Scene: Chip },
  prompt: { glow: [600, 400, 120], Scene: Prompt },
  histogram: { glow: [520, 360, 110], Scene: Histogram },
  layers: { glow: [600, 300, 120], Scene: Layers },
  loss: { glow: [1000, 560, 80], Scene: Loss },
};

export function Plate({
  kind,
  className = "",
  label,
  distort = false,
}: {
  kind: PlateKind;
  className?: string;
  label?: string;
  /** adds a displacement filter the parent can animate (see data-distort) */
  distort?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids: Ids = { field: `${uid}k`, board: `${uid}g`, glow: `${uid}s`, filter: `${uid}f` };
  const { glow, floor, Scene } = SCENES[kind];

  return (
    <svg
      viewBox={`0 0 ${V.w} ${V.h}`}
      preserveAspectRatio="xMidYMid slice"
      className={`block h-full w-full ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={ids.field} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--field-1)" }} />
          <stop offset="1" style={{ stopColor: "var(--field-2)" }} />
        </linearGradient>
        <linearGradient id={ids.board} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--board-1)" }} />
          <stop offset="1" style={{ stopColor: "var(--board-2)" }} />
        </linearGradient>
        <radialGradient id={ids.glow}>
          <stop offset="0" style={{ stopColor: "var(--glow)" }} />
          <stop offset="1" style={{ stopColor: "var(--glow)", stopOpacity: 0 }} />
        </radialGradient>
        {distort && (
          <filter id={ids.filter} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="2" seed="4" />
            <feDisplacementMap data-distort in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        )}
      </defs>
      <g data-distort-target={distort ? `url(#${ids.filter})` : undefined}>
        <Stage ids={ids} glow={glow} floor={floor}>
          <Scene />
        </Stage>
      </g>
    </svg>
  );
}
