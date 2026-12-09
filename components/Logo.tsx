import Link from "next/link";

// The StepFree mark: a ramp drawn in a square, with a centimetre tick along its base.
export function Mark({ size = 40, tone = "dark" }: { size?: number; tone?: "dark" | "light" }) {
  const box = tone === "light" ? "var(--accent)" : "var(--brand)";
  const ramp = tone === "light" ? "var(--brand-dark)" : "var(--accent)";
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 40 40" className="shrink-0">
      <rect width="40" height="40" rx="6" fill={box} />
      <path d="M8 30h24V11L8 30z" fill={ramp} />
      <path d="M8 33.5h24M8 31.5v4M14 32.5v2M20 31.5v4M26 32.5v2M32 31.5v4" stroke={ramp} strokeWidth="1.25" />
    </svg>
  );
}

export function Wordmark({ tone = "dark", className = "text-3xl" }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <span className={`font-brand font-extrabold leading-none tracking-[-0.02em] ${className} ${tone === "light" ? "text-white" : "text-ink"}`}>
      Step<span className={tone === "light" ? "text-accent" : "text-brand"}>Free</span>
    </span>
  );
}

export default function Logo({ tone = "dark", size = "text-3xl", markSize = 40 }: { tone?: "dark" | "light"; size?: string; markSize?: number }) {
  return (
    <Link href="/" aria-label="StepFree, home" className="inline-flex items-center gap-2.5">
      <Mark tone={tone} size={markSize} />
      <Wordmark tone={tone} className={size} />
    </Link>
  );
}
