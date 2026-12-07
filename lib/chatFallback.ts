// The chatbot's plain-code answer for when the AI can't be reached (no credit, no key, service down).
// It reads the family's messages with the simple reader, finds the city, and runs the same fit-rule tools.
// No AI: it can only understand plain statements, so it always says back what it read.
import type { ChatTurn } from "./chatbot";
import { TAXI_CONTACT } from "./chatbot";
import { readProfileText } from "./readProfileText";
import { allCities, checkHotels, cityMentioned, findTaxis, toProfile } from "./stepfreeTools";
import type { Profile } from "./types";

const OFFLINE = "Our AI helper is offline right now, so this is a simple check using StepFree's fit rule.";
const ASKS_CONTACT = /\b(?:contact|number|phone|call|whatsapp|book|booking|sampark)\b|नंबर|संपर्क/i;
const MENTIONS_TAXI = /\b(?:taxi|taxis|cab|cabs|car|gaadi|gadi|van)\b|टैक्सी|गाड़ी/i;
const HELP_WORDS: Record<string, string> = { none: "no help", some: "some help", full: "full help" };

// The newest value the family gave for each detail, so a later correction wins.
function readTurns(turns: ChatTurn[]): { profile: Profile; city: string | null } {
  const said = turns.filter((t) => t.role === "user").map((t) => t.content).reverse();
  const profile: Profile = { chairWidthCm: null, maxSteps: null, transferHelp: null };
  let city: string | null = null;
  for (const text of said) {
    const p = readProfileText(text);
    profile.chairWidthCm ??= p.chairWidthCm;
    profile.maxSteps ??= p.maxSteps;
    profile.transferHelp ??= p.transferHelp;
    city ??= cityMentioned(text);
  }
  return { profile, city };
}

export function fallbackReply(turns: ChatTurn[]): string {
  const latest = [...turns].reverse().find((t) => t.role === "user")?.content ?? "";
  const lines = [OFFLINE, ""];

  if (ASKS_CONTACT.test(latest) && MENTIONS_TAXI.test(latest)) {
    lines.push(`To book a wheelchair taxi: ${TAXI_CONTACT}`);
    return lines.join("\n");
  }

  const { profile, city } = readTurns(turns);
  if (profile.chairWidthCm === null || city === null) {
    const missing = [profile.chairWidthCm === null && "the wheelchair width (in cm or inches)", city === null && "the city"].filter(Boolean).join(" and ");
    lines.push(`Please tell me ${missing}, for example "66 cm, Goa".`);
    lines.push(`StepFree covers: ${allCities().join(", ")}.`);
    return lines.join("\n");
  }

  const read = [`chair ${profile.chairWidthCm} cm`, profile.maxSteps === null ? null : `${profile.maxSteps} steps`,
    profile.transferHelp ? HELP_WORDS[profile.transferHelp] : null, city].filter(Boolean).join(", ");
  lines.push(`I read: **${read}**. If that's not right, please correct me.`, "");

  const hotels = checkHotels(city, toProfile(profile.chairWidthCm, profile.maxSteps, profile.transferHelp), profile.transferHelp);
  if ("error" in hotels) {
    lines.push(hotels.problems?.length ? hotels.problems.join(" ") : hotels.error);
    return lines.join("\n");
  }
  lines.push(`**Hotels in ${city}**`);
  for (const h of hotels.hotels) lines.push(`- [${h.name}](${h.page}): ${h.reason}${"caveat" in h && h.caveat ? ` ${h.caveat}` : ""}`);

  const taxis = findTaxis(city, profile.chairWidthCm);
  if (!("error" in taxis) && taxis.length) {
    lines.push("", `**Wheelchair taxis in ${city}**`);
    for (const t of taxis) {
      const phones = t.phones.length ? ` Phone: ${t.phones.join(", ")}.` : "";
      lines.push(`- ${t.provider}: ${t.headline}. ${t.detail}${phones}${"caveat" in t && t.caveat ? ` ${t.caveat}` : ""}`);
    }
  }
  return lines.join("\n");
}
