"use client";

import { toggleTheme } from "@/lib/use-theme";

const SWAG = 240;
const SWAGS = 9;
const COLORS = ["var(--art-red)", "var(--art-gold)", "var(--art-green)"];
const round = (value: number) => Math.round(value * 10) / 10;

/** Bulbs hang from a wire that dips 20 units between hooks, so each one sits on the curve. */
const BULBS = [0.12, 0.31, 0.5, 0.69, 0.88].map((t) => ({
  x: round(t * SWAG),
  y: round(6 + 4 * 20 * t * (1 - t)),
  tilt: round((t - 0.5) * -24),
}));

/**
 * Christmas lights that double as the light switch. They're a shortcut for the toggle in the
 * header, so keyboards and screen readers skip them and use that one.
 */
export function LightString() {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      title="Flip the lights"
      onClick={toggleTheme}
      className="lights block w-full cursor-pointer overflow-hidden"
    >
      <span className="flex w-max" style={{ marginLeft: "calc(50vw - 1080px)" }}>
        {Array.from({ length: SWAGS }, (_, swag) => (
          <span key={swag} className="relative shrink-0">
            {/* The glow has a layer to itself, so the browser can fade it without redrawing the bulbs. */}
            <svg viewBox={`0 0 ${SWAG} 56`} width={SWAG} height="56" className="glow absolute inset-0 overflow-visible">
              {BULBS.map((bulb, index) => (
                <circle
                  key={index}
                  cy="11"
                  r="17"
                  transform={`translate(${bulb.x} ${bulb.y}) rotate(${bulb.tilt})`}
                  fill={COLORS[(swag * BULBS.length + index) % COLORS.length]}
                  className="halo"
                  style={{ transitionDelay: `${(swag + index) * 40}ms` }}
                />
              ))}
            </svg>
            <svg viewBox={`0 0 ${SWAG} 56`} width={SWAG} height="56" className="relative block overflow-visible">
              <path d={`M0 6Q${SWAG / 2} 46 ${SWAG} 6`} fill="none" stroke="var(--art-green-deep)" strokeWidth="2" />
              {BULBS.map((bulb, index) => {
                const color = COLORS[(swag * BULBS.length + index) % COLORS.length];
                return (
                  <g key={index} transform={`translate(${bulb.x} ${bulb.y}) rotate(${bulb.tilt})`}>
                    <rect x="-3.5" y="-1" width="7" height="6" rx="2" fill="var(--art-green-deep)" />
                    <path d="M0 21C-6 17-6.5 9-4 5h8c2.5 4 2 12-4 16Z" fill={color} />
                    <path d="M-2.5 9q-1 3 0 6" fill="none" stroke="var(--art-snow)" strokeWidth="1.5" strokeLinecap="round" opacity=".7" />
                  </g>
                );
              })}
            </svg>
          </span>
        ))}
      </span>
    </button>
  );
}
