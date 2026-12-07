// The lookups StepFree's chatbot and trip-check agent use. Plain code, no AI:
// every verdict comes from the fixed fit rule in fitRule.ts.
import hotelsData from "../data/hotels.json";
import taxisData from "../data/taxis.json";
import { basicReason, hotelFit, VERDICT_LABEL } from "./fitRule";
import { taxiAnswer } from "./taxiAnswer";
import type { Hotel, Profile, Taxi, TransferHelp } from "./types";
import { validateProfile } from "./validate";

const hotels = hotelsData as Hotel[];
const taxis = taxisData as Taxi[];
const ALIASES: Record<string, string> = { bangalore: "bengaluru", bombay: "mumbai", "new delhi": "delhi" };

// Said next to every hotel or taxi whose details are samples, so nobody books on unverified numbers.
export const UNVERIFIED = "Sample data, not verified yet: phone to confirm before booking.";

const cityOfHotel = (h: Hotel) => h.area.split(",").pop()!.trim();

export function allCities(): string[] {
  return [...new Set([...hotels.map(cityOfHotel), ...taxis.map((t) => t.city)])].sort();
}

// The StepFree city matching a typed name, or null.
export function findCity(name: string | undefined | null): string | null {
  if (!name) return null;
  const want = ALIASES[name.trim().toLowerCase()] ?? name.trim().toLowerCase();
  return allCities().find((c) => c.toLowerCase() === want) ?? null;
}

const HINDI_CITY: Record<string, string> = {
  दिल्ली: "delhi", मुंबई: "mumbai", गोवा: "goa", अहमदाबाद: "ahmedabad", चंडीगढ़: "chandigarh", कोयंबटूर: "coimbatore", बेंगलुरु: "bengaluru", बैंगलोर: "bengaluru",
};

// The first StepFree city named anywhere in a sentence (English, other common names, or Hindi script), or null.
export function cityMentioned(text: string): string | null {
  const t = text.toLowerCase();
  const names: [string, string][] = [
    ...allCities().map((c): [string, string] => [c.toLowerCase(), c]),
    ...Object.entries(ALIASES).map(([alias, c]): [string, string] => [alias, findCity(c)!]),
  ];
  let best: { at: number; city: string } | null = null;
  for (const [name, city] of names) {
    const m = new RegExp(`\\b${name}\\b`).exec(t);
    if (m && (!best || m.index < best.at)) best = { at: m.index, city };
  }
  for (const [hindi, c] of Object.entries(HINDI_CITY)) {
    const at = text.indexOf(hindi);
    if (at >= 0 && (!best || at < best.at)) best = { at, city: findCity(c)! };
  }
  return best?.city ?? null;
}

export function listCities() {
  return allCities().map((city) => ({
    city,
    hotels: hotels.filter((h) => cityOfHotel(h) === city).length,
    taxis: taxis.filter((t) => t.city === city).length,
  }));
}

export type ToolError = { error: string; problems?: string[]; citiesWithData?: string[] };

function noCity(name: string | undefined | null): ToolError {
  return { error: `StepFree has no data for "${name ?? ""}" yet.`, citiesWithData: allCities() };
}

export function hotelDetails(cityName: string) {
  const city = findCity(cityName);
  if (!city) return noCity(cityName);
  return hotels.filter((h) => cityOfHotel(h) === city).map((h) => ({
    id: h.id, name: h.name, area: h.area, page: `/hotels/${h.id}`, auditDate: h.auditDate,
    entranceSteps: h.entranceSteps, ramp: h.ramp, roomDoorCm: h.roomDoorCm, bathroomDoorCm: h.bathroomDoorCm,
    liftDoorCm: h.liftDoorCm, liftDepthCm: h.liftDepthCm, turningSpaceCm: h.turningSpaceCm, lendsWheelchair: h.wheelchairProvided,
    ...(h.isPlaceholder ? { caveat: UNVERIFIED } : {}),
  }));
}

// Checks the parent's details the same way the website's forms do. Empty list = fine.
export function profileProblems(p: Profile, transferHelpGiven?: string | null): string[] {
  const problems = validateProfile(p);
  if (transferHelpGiven && p.transferHelp === null) problems.push('Help to transfer must be "none", "some" or "full".');
  return problems;
}

export function toProfile(chairWidthCm: number | null | undefined, maxSteps?: number | null, transferHelp?: string | null): Profile {
  const help = transferHelp === "none" || transferHelp === "some" || transferHelp === "full" ? (transferHelp as TransferHelp) : null;
  return { chairWidthCm: chairWidthCm ?? null, maxSteps: maxSteps ?? null, transferHelp: help };
}

export function checkHotels(cityName: string, profile: Profile, transferHelpGiven?: string | null) {
  const city = findCity(cityName);
  if (!city) return noCity(cityName);
  const problems = profileProblems(profile, transferHelpGiven);
  if (problems.length) return { error: "The parent's details need fixing before checking.", problems } satisfies ToolError;
  return {
    city,
    parent: profile,
    note: "Verdicts come from StepFree's fixed fit rule. Unknown details never count as a fit.",
    hotels: hotels.filter((h) => cityOfHotel(h) === city).map((h) => {
      const fit = hotelFit(profile, h);
      return {
        id: h.id, name: h.name, area: h.area, page: `/hotels/${h.id}`,
        verdict: VERDICT_LABEL[fit.verdict],
        reason: basicReason(fit),
        problems: fit.checks.filter((c) => c.status !== "ok").map((c) => `${c.label}: ${c.note ?? c.gap ?? c.status}`),
        ...(h.isPlaceholder ? { caveat: UNVERIFIED } : {}),
      };
    }),
  };
}

export function findTaxis(cityName: string, chairWidthCm: number | null | undefined) {
  const city = findCity(cityName);
  if (!city) return noCity(cityName);
  const problems = profileProblems(toProfile(chairWidthCm));
  if (problems.length) return { error: "Taxis need a valid chair width in cm.", problems } satisfies ToolError;
  return taxis.filter((t) => t.city === city).map((t) => ({
    provider: t.provider, vehicle: t.vehicleType, ...taxiAnswer(chairWidthCm!, t),
    phones: t.contactPhones ?? [],
    // Sizes without a published source are samples: the answer can't be trusted yet.
    ...(t.sourceUrl ? { source: t.sourceUrl } : { caveat: UNVERIFIED }),
  }));
}
