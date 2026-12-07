// StepFree's tools for the trip-check agent. Each command prints JSON.
// The verdicts come from the same fixed rule the website uses (lib/fitRule.ts); the agent never decides them.
//
//   npx.cmd tsx tools/stepfree.ts cities
//   npx.cmd tsx tools/stepfree.ts hotels <city>
//   npx.cmd tsx tools/stepfree.ts check <city> --chair <cm> [--steps <n>] [--help none|some|full]
//   npx.cmd tsx tools/stepfree.ts taxis <city> --chair <cm>
import { checkHotels, findTaxis, hotelDetails, listCities, toProfile } from "../../lib/stepfreeTools";

function flag(args: string[], name: string): string | undefined {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
}

function num(value: string | undefined): number | null {
  if (value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}

function out(data: unknown) {
  console.log(JSON.stringify(data, null, 2));
  process.exit(data && typeof data === "object" && "error" in data ? 1 : 0);
}

const [command, ...rest] = process.argv.slice(2);
const chair = num(flag(rest, "chair"));
const steps = num(flag(rest, "steps"));
if (Number.isNaN(chair) || Number.isNaN(steps)) out({ error: "Numbers must be plain numbers, like 66." });

if (command === "cities") out(listCities());
else if (command === "hotels") out(hotelDetails(rest[0]));
else if (command === "check") out(checkHotels(rest[0], toProfile(chair, steps, flag(rest, "help")), flag(rest, "help")));
else if (command === "taxis") out(findTaxis(rest[0], chair));
else out({ error: `Unknown command "${command ?? ""}". Use: cities | hotels <city> | check <city> --chair <cm> [--steps n] [--help none|some|full] | taxis <city> --chair <cm>` });
