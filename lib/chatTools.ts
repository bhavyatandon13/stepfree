// The chatbot's tools: what the model is told about each one, and the plain code that runs it.
// Every verdict comes from lib/stepfreeTools.ts (the fixed fit rule), never from the model.
import type { ToolSpec } from "./claude";
import { checkEnquiry } from "./enquiry";
import { saveEnquiry } from "./saveEnquiry";
import { checkHotels, findTaxis, hotelDetails, listCities, toProfile } from "./stepfreeTools";

type Args = Record<string, unknown>;
type Tool = { spec: ToolSpec; run: (args: Args) => Promise<unknown> | unknown };

// The model sends arguments as JSON text; numbers sometimes arrive as "66".
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);

function tool(name: string, description: string, properties: object, required: string[], run: Tool["run"]): Tool {
  return {
    spec: { type: "function", function: { name, description, parameters: { type: "object", properties, required, additionalProperties: false } } },
    run,
  };
}

export function chatTools(onHandOff: () => void): Tool[] {
  return [
    tool("list_cities", "List the cities StepFree has hotel or taxi data for, with how many of each.", {}, [], () => listCities()),
    tool(
      "check_hotels",
      "Check every StepFree hotel in a city against the parent's chair. Returns each hotel's verdict and reason from StepFree's fit rule. Use this for every hotel verdict.",
      {
        city: { type: "string", description: "City name, e.g. Goa" },
        chairWidthCm: { type: "number", description: "Wheelchair width in cm" },
        maxSteps: { type: "number", description: "Steps the parent can manage; 0 if none. Leave out if not stated." },
        transferHelp: { type: "string", enum: ["none", "some", "full"], description: "Help needed to move between chair and bed. Leave out if not stated." },
      },
      ["city", "chairWidthCm"],
      (a) => checkHotels(str(a.city), toProfile(num(a.chairWidthCm), num(a.maxSteps), str(a.transferHelp) || null), str(a.transferHelp) || null),
    ),
    tool(
      "hotel_details",
      "The measured doors, lift, steps and ramp of every StepFree hotel in a city, for questions like 'how deep is the lift?'. Not a verdict.",
      { city: { type: "string", description: "City name, e.g. Mumbai" } },
      ["city"],
      (a) => hotelDetails(str(a.city)),
    ),
    tool(
      "find_taxis",
      "Whether each wheelchair taxi in a city takes the parent's chair, with phone numbers when known.",
      {
        city: { type: "string", description: "City name, e.g. Delhi" },
        chairWidthCm: { type: "number", description: "Wheelchair width in cm" },
      },
      ["city", "chairWidthCm"],
      (a) => findTaxis(str(a.city), num(a.chairWidthCm)),
    ),
    tool(
      "talk_to_person",
      "Send the family's message to the StepFree team, who email them back. Only call after the family has given their name and email and agreed to send.",
      {
        name: { type: "string", description: "The family member's name, as they gave it" },
        email: { type: "string", description: "Their email address, exactly as they gave it" },
        message: { type: "string", description: "What they want the team to know, in their words, plus the parent's chair details if known" },
      },
      ["name", "email", "message"],
      async (a) => {
        const check = checkEnquiry({ name: str(a.name), email: str(a.email), message: `${str(a.message)}\n\n(Sent from the StepFree chatbot.)` });
        if (!check.ok) return { error: check.error };
        const saved = await saveEnquiry(check.enquiry);
        if (!saved.ok) return { error: saved.error };
        onHandOff();
        return { sent: true, confirmationEmailed: saved.emailed, note: "The team will reply by email within 2 days." };
      },
    ),
  ];
}

// Runs one tool call from the model. Unknown tools and broken arguments come back as an error the model can read.
export async function runTool(tools: Tool[], name: string, rawArgs: string): Promise<string> {
  const t = tools.find((x) => x.spec.function.name === name);
  if (!t) return JSON.stringify({ error: `There is no tool called ${name}.` });
  let args: Args;
  try {
    args = rawArgs.trim() ? (JSON.parse(rawArgs) as Args) : {};
  } catch {
    return JSON.stringify({ error: "The tool's arguments weren't valid JSON." });
  }
  return JSON.stringify(await t.run(args && typeof args === "object" ? args : {}));
}
