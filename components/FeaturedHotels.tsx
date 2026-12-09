"use client";
import Link from "next/link";
import hotels from "@/data/hotels.json";
import { ChairIcon } from "@/components/Icons";
import { ProofBadge } from "@/components/ProofPhotos";
import { Badge } from "@/components/ui";
import { hotelFit } from "@/lib/fitRule";
import { profileSummary } from "@/lib/profileSummary";
import { useStore } from "@/lib/store";
import { formatINR } from "@/lib/trip";
import { profileStore } from "@/lib/tripState";
import type { Hotel } from "@/lib/types";

const HOTELS = hotels as Hotel[];

// Home page hotels. We only call a hotel a fit after the family has entered the chair:
// before that, this section asks for the chair instead of making any claims.
export default function FeaturedHotels() {
  const profile = useStore(profileStore);

  if (profile?.chairWidthCm == null) {
    return (
      <div className="mt-8 grid gap-6 rounded-lg border-2 border-dashed border-brand/45 bg-tint p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-md bg-brand text-accent">
          <ChairIcon className="h-9 w-9" />
        </span>
        <div>
          <p className="font-brand text-xl font-bold">Which hotels fit your parent&apos;s wheelchair?</p>
          <p className="mt-1 max-w-prose text-muted">We only call a hotel a fit after checking it against the chair. Add the width once, and we&apos;ll show the hotels that pass.</p>
        </div>
        <Link href="/check?next=/" className="lift rounded-md bg-accent px-6 py-3.5 text-center font-bold text-ink hover:bg-accent-dark">Add my parent&apos;s chair</Link>
      </div>
    );
  }

  const results = HOTELS.map((h) => ({ h, verdict: hotelFit(profile, h).verdict }));
  // Up to six, so the home page stays short; the city pages list every one.
  const fits = results.filter((r) => r.verdict === "fits").slice(0, 6);
  const withHelp = results.filter((r) => r.verdict === "help").length;

  return (
    <>
      <p className="measure mt-2 text-muted">
        Checked for: {profileSummary(profile)} · <Link href="/check?next=/" className="font-semibold text-brand underline">change</Link>
      </p>
      {fits.length === 0 ? (
        <p className="mt-8 rounded-lg border border-rule bg-tint p-6">
          No hotel fully fits yet. {withHelp > 0 && `${withHelp} fit${withHelp === 1 ? "s" : ""} with help. `}
          <Link href="/cities" className="font-semibold text-brand underline">Choose a city to see every hotel and why</Link>.
        </p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {fits.map(({ h, verdict }) => (
            <li key={h.id} className="lift flex flex-col overflow-hidden rounded-lg border border-rule bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={h.photo} alt="" className="aspect-[16/10] w-full object-cover" />
              <div className="flex flex-1 flex-col gap-2 p-5">
                <Badge verdict={verdict} />
                <h3 className="font-brand text-lg font-bold leading-snug">{h.name}</h3>
                <p className="text-sm text-muted">{h.area}{h.isPlaceholder && " · sample hotel"}</p>
                <ProofBadge evidence={h.evidence} />
                <div className="mt-auto flex items-center justify-between border-t border-rule pt-4">
                  <p>{typeof h.ratePerNight === "number" ? <><span className="measure text-xl font-bold">{formatINR(h.ratePerNight)}</span><span className="text-sm text-muted"> / night</span></> : "Price on request"}</p>
                  <Link href={`/hotels/${h.id}`} className="rounded-md bg-accent px-5 py-2.5 font-bold text-ink hover:bg-accent-dark">View</Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {fits.length > 0 && withHelp > 0 && (
        <p className="mt-5 text-sm text-muted">{withHelp} more hotel{withHelp === 1 ? "" : "s"} fit with help. <Link href="/cities" className="font-semibold text-brand underline">See them by city</Link>.</p>
      )}
    </>
  );
}
