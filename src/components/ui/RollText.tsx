/**
 * Text whose letters roll up one after another when the nearest `group/tool` ancestor is hovered,
 * coming back in `color`. Pure CSS transitions on transforms, so it costs nothing until hovered.
 * Screen readers get the plain text once.
 */
export function RollText({ text, color }: { text: string; color: string }) {
  // a plain space would collapse inside the letter boxes
  const chars = [...text].map((c) => (c === " " ? "\u00a0" : c));
  return (
    <span className="relative inline-block">
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex overflow-hidden align-bottom">
        {chars.map((c, i) => (
          <span
            key={i}
            className="roll-char relative inline-block transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tool:-translate-y-full"
            style={{ transitionDelay: `${i * 22}ms`, "--ci": i } as React.CSSProperties}
          >
            {c}
            <span className="absolute left-0 top-full" style={{ color }}>
              {c}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
