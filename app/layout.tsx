import type { Metadata } from "next";
import Link from "next/link";
import { Archivo, Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next } from "next/font/google";
import ChatWidget from "@/components/ChatWidget";
import Logo, { Mark, Wordmark } from "@/components/Logo";
import { AccessibilityToolbar, BackToTop, ConsentBanner } from "@/components/SiteTools";
import Tape from "@/components/Tape";
import { CITIES } from "@/lib/cities";
import "./globals.css";

// Body text in Atkinson Hyperlegible, drawn for readers with low vision: the people reading here are
// often reading for a parent, and sometimes are the parent.
const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
});

// Its mono sibling, for measurements: centimetres, steps and counts.
const atkinsonMono = Atkinson_Hyperlegible_Mono({
  variable: "--font-atkinson-mono",
  subsets: ["latin"],
});

// Headings and the StepFree name: a wide grotesque, like the lettering on an architect's plan.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "StepFree: know before you book",
  description: "Measured, on-site checks that show whether a wheelchair can get into a hotel or taxi.",
};

// Only what a family planning a trip needs. Everything else lives in the footer.
const NAV = [
  { href: "/cities", label: "Choose city" },
  { href: "/#how", label: "How it works" },
  { href: "/trips", label: "My trips" },
  { href: "/about", label: "About" },
];

const footLink = "text-plan-soft underline-offset-4 hover:text-white hover:underline";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${atkinson.variable} ${atkinsonMono.variable} ${archivo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2">
          Skip to content
        </a>
        <AccessibilityToolbar />
        <header className="border-b border-rule bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <Logo size="text-[1.75rem] sm:text-3xl" markSize={40} />
            <nav aria-label="Main" className="hidden items-center gap-7 font-semibold lg:flex">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="decoration-accent decoration-[3px] underline-offset-[6px] hover:text-brand hover:underline">
                  {n.label}
                </Link>
              ))}
            </nav>
            <Link href="/check" className="hidden rounded-md bg-accent px-4 py-2.5 font-bold text-ink hover:bg-accent-dark sm:inline-block">
              Check my parent&apos;s chair
            </Link>
            <details className="relative lg:hidden">
              <summary className="cursor-pointer list-none rounded-md border border-ink/30 px-3.5 py-2 font-semibold">Menu</summary>
              <div className="absolute right-0 z-30 mt-2 flex w-60 flex-col gap-1 rounded-md border border-rule bg-white p-3 shadow-[0_16px_32px_-12px_rgb(16_39_94_/_0.35)]">
                {NAV.map((n) => <Link key={n.href} href={n.href} className="rounded px-2 py-2 font-semibold hover:bg-tint">{n.label}</Link>)}
                <Link href="/check" className="mt-1 rounded-md bg-accent px-3 py-2.5 text-center font-bold text-ink">Check my parent&apos;s chair</Link>
              </div>
            </details>
          </div>
        </header>
        <div id="main" className="flex-1">{children}</div>
        <footer className="plan text-plan-soft">
          <Tape />
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <p className="flex items-center gap-3"><Mark size={40} tone="light" /><Wordmark tone="light" className="text-3xl" /></p>
              <p className="mt-3 max-w-xs">Know before you book whether your parent&apos;s wheelchair can get in.</p>
            </div>
            <div>
              <p className="font-brand text-sm font-bold uppercase tracking-wider text-white">Platform</p>
              <ul className="mt-3 space-y-2">
                <li><Link href="/places" className={footLink}>Explore places</Link></li>
                <li><Link href="/check" className={footLink}>Check my parent&apos;s chair</Link></li>
                <li><Link href="/trips" className={footLink}>My trips</Link></li>
                <li><Link href="/submit" className={footLink}>Submit a place</Link></li>
                <li><Link href="/events" className={footLink}>Events</Link></li>
                <li><Link href="/volunteer" className={footLink}>Volunteer</Link></li>
                <li><Link href="/auditor" className={footLink}>For auditors</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-brand text-sm font-bold uppercase tracking-wider text-white">About</p>
              <ul className="mt-3 space-y-2">
                <li><Link href="/about" className={footLink}>Our story</Link></li>
                <li><Link href="/market" className={footLink}>Why it matters</Link></li>
                <li><Link href="/terms" className={footLink}>Terms of use</Link></li>
                <li><Link href="/privacy" className={footLink}>Privacy notice</Link></li>
                <li><Link href="/accessibility" className={footLink}>Accessibility</Link></li>
                <li><Link href="/contact" className={footLink}>Contact</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-brand text-sm font-bold uppercase tracking-wider text-white">Cities</p>
              <ul className="mt-3 space-y-2">
                {CITIES.map((c) => <li key={c.slug}><Link href={`/city/${c.slug}`} className={footLink}>{c.name}</Link></li>)}
              </ul>
            </div>
          </div>
          <p className="border-t border-plan-soft/25 px-6 py-4 text-center text-sm text-plan-soft">
            Hackathon MVP. All hotels, taxis and photos shown are placeholders, not real audits.
          </p>
        </footer>
        <ConsentBanner />
        <BackToTop />
        <ChatWidget />
      </body>
    </html>
  );
}
