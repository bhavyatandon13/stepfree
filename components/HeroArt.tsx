import type { CSSProperties } from "react";

// The home page drawing: a wheelchair seen from the front, standing in a doorway, drawn like an architect's
// elevation with dimension lines. Example numbers only: a 66 cm chair at an 81 cm door (1 cm = 2.22 units).
// The caption under it says the same thing in words, so the drawing itself is hidden from screen readers.
const len = (n: number) => ({ "--len": n }) as CSSProperties;

export default function HeroArt({ className = "" }: { className?: string }) {
  const line = "var(--plan-soft)";
  return (
    <figure className={className}>
      <svg viewBox="0 0 360 312" className="h-auto w-full" aria-hidden focusable="false">
        <defs>
          <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0v7" stroke={line} strokeWidth="1" strokeOpacity="0.55" />
          </pattern>
        </defs>

        {/* walls in section: hatched, with a lintel over the opening */}
        <g stroke={line} strokeWidth="1.5">
          <path d="M40 24H90V250H40z" fill="url(#hatch)" />
          <path d="M270 24H320V250H270z" fill="url(#hatch)" />
          <path d="M90 24H270V44H90z" fill="url(#hatch)" />
        </g>
        {/* floor line, level through the doorway: no step */}
        <path d="M14 250H346" stroke="#ffffff" strokeWidth="2" />
        <path d="M14 250l-6 8M30 250l-6 8M46 250l-6 8M314 250l-6 8M330 250l-6 8M346 250l-6 8" stroke={line} strokeWidth="1" />

        {/* the wheelchair, front view */}
        <g stroke="#ffffff" strokeWidth="2" fill="none" strokeLinejoin="round">
          <path d="M127 92V176M233 92V176" />
          <path d="M121 92h10M229 92h10" strokeWidth="3" strokeLinecap="round" />
          <path d="M127 104H233M127 132H233" strokeOpacity="0.7" />
          <rect x="120" y="172" width="120" height="12" rx="2" fill="var(--brand-dark)" />
          <rect x="109" y="140" width="9" height="110" rx="5" fill="var(--brand-dark)" />
          <rect x="242" y="140" width="9" height="110" rx="5" fill="var(--brand-dark)" />
          <path d="M106.5 150v90M253.5 150v90" strokeOpacity="0.6" />
          <path d="M118 152h13M229 152h13" strokeWidth="3" strokeLinecap="round" />
          <path d="M150 184l-6 40M210 184l6 40" />
          <rect x="138" y="224" width="84" height="6" rx="1.5" fill="var(--brand-dark)" />
          <rect x="133" y="236" width="8" height="14" rx="3" fill="#ffffff" />
          <rect x="219" y="236" width="8" height="14" rx="3" fill="#ffffff" />
        </g>

        {/* door width: extension lines and dimension */}
        <g stroke={line} strokeWidth="1.25">
          <path d="M90 44V4M270 44V4" strokeDasharray="3 3" strokeOpacity="0.7" />
          <path className="draw" style={len(180)} d="M90 12H270" />
          <path d="M86 16l8-8M266 16l8-8" strokeWidth="2" />
        </g>
        <text x="180" y="35" textAnchor="middle" fontSize="13" fontWeight="700" fill={line} className="measure">DOOR 81 cm</text>

        {/* chair width: extension lines and dimension, in tape yellow */}
        <g stroke="var(--accent)" strokeWidth="1.5">
          <path d="M106.5 252V292M253.5 252V292" strokeDasharray="3 3" />
          <path className="draw draw-late" style={len(147)} d="M106.5 284H253.5" />
          <path d="M102.5 288l8-8M249.5 288l8-8" strokeWidth="2.25" />
        </g>
        <text x="180" y="306" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--accent)" className="measure">CHAIR 66 cm</text>
        <text x="98" y="272" textAnchor="middle" fontSize="10" fill={line} className="measure">7.5</text>
        <text x="262" y="272" textAnchor="middle" fontSize="10" fill={line} className="measure">7.5</text>

        {/* the verdict, stamped once the lines are drawn */}
        <g className="stamp" transform="rotate(-5 312 116)">
          <rect x="278" y="100" width="70" height="30" rx="3" fill="var(--accent)" />
          <path d="M287 115l5 5 9-10" stroke="var(--brand-dark)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="306" y="121" fontSize="14" fontWeight="800" fill="var(--brand-dark)" className="measure">FITS</text>
        </g>
      </svg>
      <figcaption className="measure mt-3 text-sm text-plan-soft">
        Example: a 66 cm chair at an 81 cm door, no step. Fits, with 7.5 cm to spare each side.
      </figcaption>
    </figure>
  );
}
