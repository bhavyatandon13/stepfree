import { describe, expect, it } from "vitest";
import { chatTools, runTool } from "../lib/chatTools";

const tools = chatTools(() => {});

describe("chatbot tool calls", () => {
  it("offers the five tools with their required fields", () => {
    expect(tools.map((t) => t.spec.function.name)).toEqual(["list_cities", "check_hotels", "hotel_details", "find_taxis", "talk_to_person"]);
  });
  it("runs check_hotels through the fit rule, even when numbers arrive as text", async () => {
    const out = JSON.parse(await runTool(tools, "check_hotels", '{"city":"Mumbai","chairWidthCm":"63.5","maxSteps":0,"transferHelp":"none"}'));
    expect(out.hotels.map((h: { verdict: string }) => h.verdict)).toEqual(["Fits", "Doesn't fit"]);
  });
  it("tells the model when it calls a missing tool or sends broken arguments", async () => {
    expect(JSON.parse(await runTool(tools, "book_hotel", "{}"))).toEqual({ error: "There is no tool called book_hotel." });
    expect(JSON.parse(await runTool(tools, "find_taxis", "{city: Goa"))).toEqual({ error: "The tool's arguments weren't valid JSON." });
  });
  it("refuses a hand-off without a valid email, so nothing is saved", async () => {
    let handed = false;
    const t = chatTools(() => (handed = true));
    const out = JSON.parse(await runTool(t, "talk_to_person", '{"name":"Asha","email":"not-an-email","message":"Please call me"}'));
    expect(out.error).toContain("valid email");
    expect(handed).toBe(false);
  });
});
