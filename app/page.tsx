import Link from "next/link";
import { Suspense } from "react";
import market from "@/data/market.json";
import EnquiryForm from "@/components/EnquiryForm";
import FeaturedHotels from "@/components/FeaturedHotels";
import HeroArt from "@/components/HeroArt";
import { AnswerIcon, ArrowIcon, CameraIcon, ChairIcon, ConfirmIcon, HotelIcon, MatchIcon, PayIcon, TapeIcon, TaxiIcon } from "@/components/Icons";
import { Mark, Wordmark } from "@/components/Logo";
import StaySearch from "@/components/StaySearch";
import Tape from "@/components/Tape";
import { CITIES } from "@/lib/cities";

// Every city we have hotels or taxis for. Choosing one opens that city's page.
const CITY_NAMES = CITIES.map((c) => c.name);

const PROMISES = [
  { Icon: TapeIcon, text: "Measured on site" },
  { Icon: MatchIcon, text: "Matched to your parent's chair" },
  { Icon: TaxiIcon, text: "Wheelchair taxis" },
  { Icon: PayIcon, text: "Pay at the hotel" },
];

const STEPS = [
  { Icon: ChairIcon, title: "Tell us about the chair", body: "Type the wheelchair width and how many steps your parent can manage. It takes a minute." },
  { Icon: AnswerIcon, title: "See what fits", body: "Every hotel and taxi says Fits, Fits with help or Doesn't fit, with the measurements behind it." },
  { Icon: HotelIcon, title: "Book and relax", body: "Request your room and a wheelchair taxi, pay at the hotel, and arrive with no surprise stairs." },
];

const TRUST = [
  { Icon: TapeIcon, title: "Measured on site", body: "A StepFree auditor visits with a tape measure: entrance steps, ramp, lift door and depth, washroom and room doors." },
  { Icon: CameraIcon, title: "Live, time-stamped photos", body: "Every photo is stamped with the date and time it was taken. Photos older than 30 minutes are refused, so an old picture can't pass as today's." },
  { Icon: ChairIcon, title: "Checked against your chair", body: "We only say a hotel or taxi fits after comparing it with your parent's actual chair width." },
  { Icon: ConfirmIcon, title: "Guests confirm it", body: "Families add their own live photos after a stay, and say whether it really worked for their wheelchair." },
];

const CHECKED = [
  "A step-free way in: no steps, or a ramp",
  "Doors and lifts at least as wide as the chair",
  "A lift deep enough to hold it",
  "Room to turn",
  "A washroom the chair can get into",
];

const WHY = [
  { Icon: TapeIcon, title: "Measured, not claimed", body: "A person with a tape measure checks steps, ramps, lifts and washroom doors on site." },
  { Icon: MatchIcon, title: "Matched to your parent", body: "Every place is compared with your parent's actual chair width, not a vague “accessible” label." },
  { Icon: AnswerIcon, title: "Clear answers", body: "The number measured, the number needed and a dated photo, in English or Hindi." },
];

const h2 = "font-brand text-3xl font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl";

export default function Home() {
  return (
    <main>
      {/* Blueprint: the name, the promise, the drawing that proves it, and the search. */}
      <section className="hero plan relative overflow-hidden text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14">
          <div>
            <p className="rise flex items-center gap-3 sm:gap-4" aria-label="StepFree">
              <Mark size={56} tone="light" />
              <Wordmark tone="light" className="text-5xl sm:text-7xl" />
            </p>
            <h1 className="rise rise-1 mt-8 max-w-xl font-brand text-[2.1rem] font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-5xl">
              Hotels your parent&apos;s wheelchair can{" "}
              <span className="underline decoration-accent decoration-[0.14em] underline-offset-[0.14em]">really</span> get into.
            </h1>
            <p className="rise rise-2 mt-5 max-w-lg text-lg leading-relaxed text-plan-soft sm:text-xl">
              Measured on site. Matched to your parent&apos;s chair. Taxis too. Made for wheelchair users and their families.
            </p>
          </div>
          <HeroArt className="rise rise-2 mx-auto w-full max-w-md lg:max-w-none" />
        </div>

        <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
          {/* The search box reads today's date, so it renders in the browser. */}
          <Suspense fallback={<div className="h-52 rounded-lg bg-white/15" aria-hidden />}>
            <StaySearch cities={CITY_NAMES} />
          </Suspense>
          <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 font-semibold text-white sm:flex sm:flex-wrap sm:gap-x-9">
            {PROMISES.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5">
                <Icon className="h-6 w-6 shrink-0 text-accent" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <Tape marks />
      </section>

      {/* Cities as an index, the way a timetable lists stations. */}
      <section aria-labelledby="pick-city" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 id="pick-city" className={h2}>Where are you going?</h2>
        <p className="mt-2 text-lg text-muted">Pick a city to see its hotels and wheelchair taxis on one page.</p>
        <ul className="mt-8 grid border-t-2 border-ink sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
          {CITIES.map((c) => (
            <li key={c.slug} className="border-b border-rule">
              <Link href={`/city/${c.slug}`} className="group flex items-center justify-between gap-4 px-1 py-5 hover:bg-warm">
                <span>
                  <span className="block font-brand text-2xl font-bold">{c.name}</span>
                  <span className="measure mt-1 block text-sm text-muted">
                    {c.hotels} hotel{c.hotels === 1 ? "" : "s"} · {c.taxis} taxi{c.taxis === 1 ? "" : "s"}
                  </span>
                </span>
                <ArrowIcon className="h-6 w-6 shrink-0 text-brand transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* The three steps sit on one ruler: the order matters, so the numbers stay. */}
      <section id="how" className="scroll-mt-4 bg-tint">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className={h2}>How it works</h2>
          <ol className="relative mt-10 grid gap-10 sm:grid-cols-3 sm:gap-8">
            <span aria-hidden className="absolute inset-x-0 top-5 hidden h-0.5 bg-ink sm:block" />
            {STEPS.map(({ Icon, title, body }, i) => (
              <li key={title} className="relative">
                <span aria-hidden className="measure relative flex h-10 w-10 items-center justify-center rounded-md bg-ink text-lg font-bold text-accent">{i + 1}</span>
                <Icon className="mt-6 h-9 w-9 text-brand" />
                <h3 className="mt-3 font-brand text-xl font-bold"><span className="sr-only">Step {i + 1}: </span>{title}</h3>
                <p className="mt-2 max-w-sm text-muted">{body}</p>
              </li>
            ))}
          </ol>
          <Link href="/check" className="lift mt-12 inline-flex items-center gap-2 rounded-md bg-brand px-6 py-3.5 text-lg font-bold text-white hover:bg-brand-dark">
            Start with my parent&apos;s chair <ArrowIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className={h2}>Hotels that fit your parent</h2>
          <Link href="/cities" className="font-semibold text-brand underline">See every city</Link>
        </div>
        <FeaturedHotels />
      </section>

      {/* The proof, set as a spec sheet on the blueprint. */}
      <section aria-labelledby="real" className="plan text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
            <h2 id="real" className={h2}>How we keep it real</h2>
            <p className="text-lg leading-relaxed text-plan-soft">
              A website saying &ldquo;wheelchair friendly&rdquo; isn&apos;t proof. Families arrive to find a step, a lift too small for the chair, or a washroom door
              it can&apos;t get through. StepFree only trusts what can be checked.
            </p>
          </div>
          <ol className="mt-12 grid border-l border-t border-plan-soft/30 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST.map(({ Icon, title, body }, i) => (
              <li key={title} className="border-b border-r border-plan-soft/30 p-6">
                <Icon className="h-8 w-8 text-accent" />
                <h3 className="mt-4 font-brand text-lg font-bold text-white"><span className="sr-only">{i + 1}. </span>{title}</h3>
                <p className="mt-2 text-plan-soft">{body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 grid gap-4 lg:grid-cols-[auto_1fr] lg:gap-10">
            <h3 className="font-brand text-xl font-bold text-accent">What we check</h3>
            <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {CHECKED.map((c) => (
                <li key={c} className="flex gap-3">
                  <svg viewBox="0 0 20 20" className="mt-1 h-5 w-5 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
                    <rect x="1.5" y="1.5" width="17" height="17" rx="2" strokeWidth="1.5" />
                    <path d="m5.5 10 3 3 6-6.5" />
                  </svg>
                  <span className="font-semibold">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className={h2}>Why families use StepFree</h2>
        <ul className="mt-10 border-t-2 border-ink">
          {WHY.map(({ Icon, title, body }) => (
            <li key={title} className="grid gap-2 border-b border-rule py-6 sm:grid-cols-[2.5rem_minmax(0,18rem)_1fr] sm:items-baseline sm:gap-6">
              <Icon className="h-7 w-7 text-brand sm:translate-y-1" />
              <h3 className="font-brand text-xl font-bold">{title}</h3>
              <p className="max-w-prose text-lg text-muted">{body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-14">
          <h3 className="font-brand text-xl font-bold">Did you know?</h3>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            {market.facts.slice(0, 2).map((f) => (
              <p key={f.what} className="rounded-lg bg-warm p-6">
                <span className="measure block text-4xl font-bold text-brand sm:text-5xl">{f.figure}</span>
                <span className="mt-2 block text-lg">{f.what}</span>
                <span className="mt-3 block text-sm text-muted">Source: {f.source} (unverified search snippet)</span>
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* The close: the whole band is tape. */}
      <section className="bg-accent text-ink">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:grid lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-12">
          <div>
            <h2 className="font-brand text-4xl font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-5xl">Planning a trip with your parent?</h2>
            <p className="mt-4 max-w-xl text-lg">Add their wheelchair once and see in minutes which hotels and taxis work.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-0 lg:justify-end">
            <Link href="/check" className="lift inline-flex items-center gap-2 rounded-md bg-brand-dark px-7 py-4 text-lg font-bold text-white hover:bg-brand">
              Check my parent&apos;s chair <ArrowIcon className="h-5 w-5" />
            </Link>
            <Link href="/submit" className="rounded-md border-2 border-ink px-6 py-[0.875rem] text-lg font-bold hover:bg-ink hover:text-accent">Suggest a hotel</Link>
          </div>
        </div>
      </section>

      <section id="write-to-us" className="bg-tint">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className={h2}>Write to us</h2>
          <p className="mt-2 text-lg text-muted">A question about a hotel or taxi, a correction, or an idea? Send it here and we&apos;ll email you back.</p>
          <div className="mt-8">
            <EnquiryForm />
          </div>
        </div>
      </section>
    </main>
  );
}
