// StepFree's tools for the trip-check agent. Each command prints JSON.
// The verdicts come from the same fixed rule the website uses (lib/fitRule.ts); the agent never decides them.
//
//   npx.cmd tsx tools/stepfree.ts cities
//   npx.cmd tsx tools/stepfree.ts hotels <city>
//   npx.cmd tsx tools/stepfree.ts check <city> --chair <cm> [--steps <n>] [--help none|some|full]
//   npx.cmd tsx tools/stepfree.ts taxis <city> --chair <cm>
import hotelsData from "../../data/hotels.json";
import taxisData from "../../data/taxis.json";
import { basicReason, hotelFit, VERDICT_LABEL } from "../../lib/fitRule";
import { taxiAnswer } from "../../lib/taxiAnswer";
import type { Hotel, Profile, Taxi, TransferHelp } from "../../lib/types";
import { validateProfile } from "../../lib/validate";

const hotels = hotelsData as Hotel[];
const taxis = taxisData as Taxi[];
const ALIASES: Record<string, string> = { bangalore: "bengaluru", bombay: "mumbai", "new delhi": "delhi" };

const cityOfHotel = (h: Hotel) => h.area.split(",").pop()!.trim();
const allCities = () => [...new Set([...hotels.map(cityOfHotel), ...taxis.map((t) => t.city)])].sort();

function findCity(name: string | undefined): string | null {
  if (!name) return null;
  const want = ALIASES[name.trim().toLowerCase()] ?? name.trim().toLowerCase();
  return allCities().find((c) => c.toLowerCase() === want) ?? null;
}

function flag(args: string[], name: string): string | undefined {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
}

function num(value: string | undefined): number | null {
  if (value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}

function out(data: unknown, code = 0): never {
  console.log(JSON.stringify(data, null, 2));
  process.exit(code);
}

function needCity(arg: string | undefined): string {
  const city = findCity(arg);
  if (!city) out({ error: `No StepFree data for "${arg ?? ""}".`, citiesWithData: allCities() }, 1);
  return city;
}

function profileFrom(args: string[]): Profile {
  const help = flag(args, "help");
  const profile: Profile = {
    chairWidthCm: num(flag(args, "chair")),
    maxSteps: num(flag(args, "steps")),
    transferHelp: help === "none" || help === "some" || help === "full" ? (help as TransferHelp) : null,
  };
  const problems = validateProfile(profile);
  if (help !== undefined && profile.transferHelp === null) problems.push('--help must be "none", "some" or "full".');
  if (Number.isNaN(profile.chairWidthCm) || Number.isNaN(profile.maxSteps)) problems.push("Numbers must be plain numbers, like 66.");
  if (problems.length) out({ error: "The parent's details need fixing before checking.", problems }, 1);
  return profile;
}

const [command, ...rest] = process.argv.slice(2);

if (command === "cities") {
  out(allCities().map((city) => ({
    city,
    hotels: hotels.filter((h) => cityOfHotel(h) === city).length,
    taxis: taxis.filter((t) => t.city === city).length,
  })));
}

if (command === "hotels") {
  const city = needCity(rest[0]);
  out(hotels.filter((h) => cityOfHotel(h) === city).map((h) => ({
    id: h.id, name: h.name, area: h.area, sampleData: h.isPlaceholder, auditDate: h.auditDate,
    entranceSteps: h.entranceSteps, ramp: h.ramp, roomDoorCm: h.roomDoorCm, bathroomDoorCm: h.bathroomDoorCm,
    liftDoorCm: h.liftDoorCm, liftDepthCm: h.liftDepthCm, turningSpaceCm: h.turningSpaceCm, lendsWheelchair: h.wheelchairProvided,
  })));
}

if (command === "check") {
  const city = needCity(rest[0]);
  const profile = profileFrom(rest);
  out({
    city,
    parent: profile,
    note: "Verdicts come from StepFree's fixed fit rule. Unknown details never count as a fit.",
    hotels: hotels.filter((h) => cityOfHotel(h) === city).map((h) => {
      const fit = hotelFit(profile, h);
      return {
        id: h.id, name: h.name, area: h.area, sampleData: h.isPlaceholder,
        verdict: VERDICT_LABEL[fit.verdict],
        reason: basicReason(fit),
        problems: fit.checks.filter((c) => c.status !== "ok").map((c) => `${c.label}: ${c.note ?? c.gap ?? c.status}`),
      };
    }),
  });
}

if (command === "taxis") {
  const city = needCity(rest[0]);
  const { chairWidthCm } = profileFrom(rest);
  if (chairWidthCm === null) out({ error: "Taxis need --chair <cm>." }, 1);
  out(taxis.filter((t) => t.city === city).map((t) => ({
    provider: t.provider, vehicle: t.vehicleType, ...taxiAnswer(chairWidthCm, t),
    phones: t.contactPhones ?? [], sampleData: !t.sourceUrl,
  })));
}

out({ error: `Unknown command "${command ?? ""}". Use: cities | hotels <city> | check <city> --chair <cm> [--steps n] [--help none|some|full] | taxis <city> --chair <cm>` }, 1);
