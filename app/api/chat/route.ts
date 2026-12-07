import Anthropic from "@anthropic-ai/sdk";
import { betaTool } from "@anthropic-ai/sdk/helpers/beta/json-schema";
import { CHAT_MODEL, CHAT_SYSTEM, readChat } from "@/lib/chatbot";
import { checkEnquiry } from "@/lib/enquiry";
import { saveEnquiry } from "@/lib/saveEnquiry";
import { checkHotels, findTaxis, hotelDetails, listCities, toProfile } from "@/lib/stepfreeTools";

// The StepFree chatbot. Claude reads the family's words and decides which tools to call;
// the tools run StepFree's fixed fit rule, so every verdict comes from code, not the model.
// Needs ANTHROPIC_API_KEY in .env.local (and in Vercel for the live site).

const json = (data: unknown) => JSON.stringify(data);

function tools(onHandOff: () => void) {
  return [
    betaTool({
      name: "list_cities",
      description: "List the cities StepFree has hotel or taxi data for, with how many of each.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      run: async () => json(listCities()),
    }),
    betaTool({
      name: "check_hotels",
      description: "Check every StepFree hotel in a city against the parent's chair. Returns each hotel's verdict and reason from StepFree's fit rule. Use this for every hotel verdict.",
      inputSchema: {
        type: "object",
        properties: {
          city: { type: "string", description: "City name, e.g. Goa" },
          chairWidthCm: { type: "number", description: "Wheelchair width in cm" },
          maxSteps: { type: "number", description: "Steps the parent can manage; 0 if none. Leave out if not stated." },
          transferHelp: { type: "string", enum: ["none", "some", "full"], description: "Help needed to move between chair and bed. Leave out if not stated." },
        },
        required: ["city", "chairWidthCm"],
        additionalProperties: false,
      },
      run: async ({ city, chairWidthCm, maxSteps, transferHelp }) =>
        json(checkHotels(city, toProfile(chairWidthCm, maxSteps, transferHelp), transferHelp)),
    }),
    betaTool({
      name: "hotel_details",
      description: "The measured doors, lift, steps and ramp of every StepFree hotel in a city, for questions like 'how deep is the lift?'. Not a verdict.",
      inputSchema: {
        type: "object",
        properties: { city: { type: "string", description: "City name, e.g. Mumbai" } },
        required: ["city"],
        additionalProperties: false,
      },
      run: async ({ city }) => json(hotelDetails(city)),
    }),
    betaTool({
      name: "find_taxis",
      description: "Whether each wheelchair taxi in a city takes the parent's chair, with phone numbers when known.",
      inputSchema: {
        type: "object",
        properties: {
          city: { type: "string", description: "City name, e.g. Delhi" },
          chairWidthCm: { type: "number", description: "Wheelchair width in cm" },
        },
        required: ["city", "chairWidthCm"],
        additionalProperties: false,
      },
      run: async ({ city, chairWidthCm }) => json(findTaxis(city, chairWidthCm)),
    }),
    betaTool({
      name: "talk_to_person",
      description: "Send the family's message to the StepFree team, who email them back. Only call after the family has given their name and email and agreed to send.",
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string", description: "The family member's name, as they gave it" },
          email: { type: "string", description: "Their email address, exactly as they gave it" },
          message: { type: "string", description: "What they want the team to know, in their words, plus the parent's chair details if known" },
        },
        required: ["name", "email", "message"],
        additionalProperties: false,
      },
      run: async ({ name, email, message }) => {
        const check = checkEnquiry({ name, email, message: `${message}\n\n(Sent from the StepFree chatbot.)` });
        if (!check.ok) return json({ error: check.error });
        const saved = await saveEnquiry(check.enquiry);
        if (!saved.ok) return json({ error: saved.error });
        onHandOff();
        return json({ sent: true, confirmationEmailed: saved.emailed, note: "The team will reply by email within 2 days." });
      },
    }),
  ];
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Please type a message." }, { status: 400 });
  }
  const chat = readChat(body);
  if (!chat.ok) return Response.json({ error: chat.error }, { status: 400 });

  if (!process.env.ANTHROPIC_API_KEY?.trim()) {
    console.error("Chatbot not connected. Missing keys: ANTHROPIC_API_KEY");
    return Response.json({ error: "The chat isn't switched on yet. You can still use Check my parent's chair." }, { status: 503 });
  }

  let handedOff = false;
  const client = new Anthropic();
  try {
    const final = await client.beta.messages.toolRunner({
      model: CHAT_MODEL,
      max_tokens: 4000,
      system: CHAT_SYSTEM,
      messages: chat.turns,
      tools: tools(() => (handedOff = true)),
      max_iterations: 6,
      output_config: { effort: "low" },
      // If Claude declines a message for safety reasons, the API retries it on another model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    if (final.stop_reason === "refusal") {
      return Response.json({ reply: "Sorry, I can't help with that. I can check hotels and taxis for your parent's wheelchair.", handedOff });
    }
    const reply = final.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
    return Response.json({ reply: reply || "Sorry, I didn't get that. Could you say it another way?", handedOff });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) {
      console.error("Chatbot: the Anthropic API key was rejected.");
      return Response.json({ error: "The chat isn't working right now. Please try again later." }, { status: 503 });
    } else if (e instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "The chat is busy. Please try again in a minute." }, { status: 429 });
    } else if (e instanceof Anthropic.APIError) {
      console.error(`Chatbot: Anthropic API error ${e.status}:`, e.message);
    } else {
      console.error("Chatbot failed:", e instanceof Error ? e.message : e);
    }
    return Response.json({ error: "Sorry, something went wrong. Please try again." }, { status: 502 });
  }
}
