import { useId } from "react";

/** A solid gold trophy, marking a hackathon win. */
export function GoldTrophy({ className = "" }: { className?: string }) {
  const gold = useId();
  return (
    <svg aria-hidden viewBox="0 0 48 48" className={className}>
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffeeb0" />
          <stop offset="0.5" stopColor="#f2c14e" />
          <stop offset="1" stopColor="#b5830f" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${gold})`} strokeWidth="3" strokeLinecap="round">
        <path d="M13 10H6.5v4.5c0 6.2 4.2 10.7 9.5 11.5" />
        <path d="M35 10h6.5v4.5c0 6.2-4.2 10.7-9.5 11.5" />
      </g>
      <g fill={`url(#${gold})`}>
        <path d="M12 5h24v15c0 7.8-5.2 13.5-12 13.5S12 27.8 12 20V5z" />
        <rect x="21.5" y="32" width="5" height="7" />
        <path d="M15.5 38.5h17a2.5 2.5 0 0 1 2.5 2.5v3.5H13V41a2.5 2.5 0 0 1 2.5-2.5z" />
      </g>
      <path d="M17.5 9.5V20c0 3.2 1 5.9 2.8 7.9" fill="none" stroke="#fff8dc" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
