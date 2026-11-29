"use client";

import { useEffect, useRef, useState } from "react";

type Day = { day: string; count: number };

const H = 220;
const PAD = { top: 12, right: 8, bottom: 26, left: 36 };

const shortDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const longDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** A clean top for the axis: 1, 2 or 5 times a power of ten. */
function niceMax(value: number) {
  if (value <= 4) return 4;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s * 4 >= value) ?? 10 * power;
  return step * 4;
}

/** Page visits per day: one series, so no legend; hover or focus a column for its day and value. */
export function DailyChart({ data }: { data: Day[] }) {
  const [active, setActive] = useState<number | null>(null);
  // drawn at the box's real width, so the text stays readable on a phone instead of shrinking with it
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(960);
  useEffect(() => {
    const el = box.current!;
    const observer = new ResizeObserver(([entry]) => setW(Math.max(280, Math.round(entry.contentRect.width))));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const max = niceMax(Math.max(0, ...data.map((d) => d.count)));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const band = plotW / Math.max(data.length, 1);
  const barW = Math.max(2, Math.min(24, band - 2));
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;
  const ticks = [0, max / 4, max / 2, (3 * max) / 4, max];
  const labelEvery = Math.ceil(data.length / Math.max(2, Math.floor(plotW / 64)));
  const shown = active !== null ? data[active] : null;

  return (
    <div className="chart" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Page visits per day, ${data.length} days. The table below lists every day.`}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid-line" x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
            <text className="axis" x={PAD.left - 8} y={y(t) + 3} textAnchor="end">
              {t.toLocaleString("en-IN")}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = PAD.left + i * band + (band - barW) / 2;
          const top = y(d.count);
          const h = PAD.top + plotH - top;
          const r = Math.min(4, barW / 2, h);
          return (
            <g key={d.day}>
              {/* the hit target is the whole column band, much bigger than the bar */}
              <rect
                className="col-hit"
                x={PAD.left + i * band}
                y={PAD.top}
                width={band}
                height={plotH}
                fill="transparent"
                tabIndex={0}
                aria-label={`${longDay(d.day)}: ${d.count.toLocaleString("en-IN")} visits`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              />
              {h > 0 && (
                <path
                  className={`col${active === i ? " on" : ""}`}
                  pointerEvents="none"
                  // rounded at the data end, square on the baseline
                  d={`M${x},${top + h} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${top + h} Z`}
                />
              )}
              {i % labelEvery === 0 && (
                <text className="axis" x={PAD.left + i * band + band / 2} y={H - 8} textAnchor="middle">
                  {shortDay(d.day)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {shown && (
        <div className="tooltip" style={{ left: Math.min(Math.max(PAD.left + active! * band + band / 2, 70), W - 70), top: Math.max(y(shown.count), PAD.top + 10) }}>
          <strong>{shown.count.toLocaleString("en-IN")}</strong> <span className="muted">visits · {longDay(shown.day)}</span>
        </div>
      )}
      <details className="table-toggle">
        <summary>Show as a table</summary>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>Visits</th>
            </tr>
          </thead>
          <tbody>
            {[...data].reverse().map((d) => (
              <tr key={d.day}>
                <td>{longDay(d.day)}</td>
                <td>{d.count.toLocaleString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
