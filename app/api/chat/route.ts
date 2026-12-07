import { AiHttpError, chatStep, MissingKeyError, type ChatMessage } from "@/lib/claude";
import { CHAT_SYSTEM, readChat } from "@/lib/chatbot";
import { chatTools, runTool } from "@/lib/chatTools";

// The StepFree chatbot. Claude (through OpenRouter) reads the family's words and decides which tools to call;
// the tools run StepFree's fixed fit rule, so every verdict comes from code, not the model.
// Needs OPENROUTER_API_KEY in .env.local (and in Vercel for the live site), the same key as the site's other AI.

const MAX_ROUNDS = 6;
// Replies are a few lines. OpenRouter holds back credit for the full limit on every request,
// so a small limit lets a small balance last longer.
const MAX_TOKENS = 600;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Please type a message." }, { status: 400 });
  }
  const chat = readChat(body);
  if (!chat.ok) return Response.json({ error: chat.error }, { status: 400 });

  let handedOff = false;
  const tools = chatTools(() => (handedOff = true));
  const specs = tools.map((t) => t.spec);
  const messages: ChatMessage[] = [{ role: "system", content: CHAT_SYSTEM }, ...chat.turns];
  let tokens = 0;

  try {
    for (let round = 0; round < MAX_ROUNDS; round++) {
      const step = await chatStep({ messages, tools: specs, maxTokens: MAX_TOKENS, model: process.env.OPENROUTER_CHAT_MODEL || undefined });
      tokens += step.tokens;
      if (!step.toolCalls.length) {
        const reply = step.content?.trim() || "Sorry, I didn't get that. Could you say it another way?";
        return Response.json({ reply, handedOff, tokens });
      }
      messages.push({ role: "assistant", content: step.content, tool_calls: step.toolCalls });
      for (const call of step.toolCalls) {
        messages.push({ role: "tool", tool_call_id: call.id, content: await runTool(tools, call.function.name, call.function.arguments) });
      }
    }
    console.error(`Chatbot stopped after ${MAX_ROUNDS} rounds without an answer.`);
    return Response.json({ reply: "Sorry, that took too many steps. Could you ask in a simpler way?", handedOff, tokens });
  } catch (e) {
    if (e instanceof MissingKeyError) {
      console.error("Chatbot not connected. Missing keys: OPENROUTER_API_KEY");
      return Response.json({ error: "The chat isn't switched on yet. You can still use Check my parent's chair." }, { status: 503 });
    }
    if (e instanceof AiHttpError) {
      console.error("Chatbot:", e.message);
      if (e.status === 429) return Response.json({ error: "The chat is busy. Please try again in a minute." }, { status: 429 });
      return Response.json({ error: "The chat isn't working right now. Please try again later." }, { status: 503 });
    }
    console.error("Chatbot failed:", e instanceof Error ? e.message : e);
    return Response.json({ error: "Sorry, something went wrong. Please try again." }, { status: 502 });
  }
}
