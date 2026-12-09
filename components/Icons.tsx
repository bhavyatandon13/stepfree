import type { ReactNode } from "react";

// One drawn icon family for the home page: 24-unit grid, 1.75 stroke, round joins, like pen on a plan.
// Decorative: the text beside each icon says what it means.
function Svg({ children, className = "h-6 w-6" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      {children}
    </svg>
  );
}

type P = { className?: string };

export const TapeIcon = ({ className }: P) => (
  <Svg className={className}>
    <circle cx="9" cy="11" r="6" />
    <circle cx="9" cy="11" r="1.5" />
    <path d="M9 17h12v-3.5H14" />
    <path d="M17 17v-1.5M19.5 17v-1.5" />
  </Svg>
);

export const CameraIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.3l1.4-2h7.6l1.4 2h2.3A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
    <circle cx="12" cy="12.5" r="3.5" />
    <path d="M12 11v1.5l1 .8" />
  </Svg>
);

export const ChairIcon = ({ className }: P) => (
  <Svg className={className}>
    <circle cx="10" cy="4" r="1.6" />
    <path d="M10 7.5v5h5l2 5" />
    <path d="M8.5 10a5.5 5.5 0 1 0 7.2 7.5" />
    <path d="M17 17.5h2.5" />
  </Svg>
);

export const ConfirmIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" />
    <path d="m8.5 10 2.5 2.5 4.5-5" />
  </Svg>
);

export const MatchIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M4 7v10M20 7v10" />
    <path d="M4 12h16" />
    <path d="m7 9-3 3 3 3M17 9l3 3-3 3" />
  </Svg>
);

export const AnswerIcon = ({ className }: P) => (
  <Svg className={className}>
    <rect x="3.5" y="4" width="17" height="16" rx="1.5" />
    <path d="M7 9h6M7 13h10M7 17h4" />
    <path d="m15 8 1.5 1.5L19 7" />
  </Svg>
);

export const TaxiIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M3 16v-3.5l2-5h11l3.5 5H21V16" />
    <path d="M9.5 4h4" />
    <circle cx="7" cy="16.5" r="2" />
    <circle cx="17" cy="16.5" r="2" />
    <path d="M9 16.5h6M5 12.5h14" />
  </Svg>
);

export const HotelIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M4 20V5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5V20" />
    <path d="M16 10h2.5A1.5 1.5 0 0 1 20 11.5V20M2.5 20h19" />
    <path d="M8 8h4M8 12h4M9 20v-4h2v4" />
  </Svg>
);

export const PayIcon = ({ className }: P) => (
  <Svg className={className}>
    <rect x="3" y="6" width="18" height="12" rx="1.5" />
    <path d="M9 9.5h6M9 12h6M11 9.5c2.5 0 2.5 4.5 0 4.5l3 2" />
  </Svg>
);

export const ArrowIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </Svg>
);
