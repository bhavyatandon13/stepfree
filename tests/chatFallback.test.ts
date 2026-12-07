import { describe, expect, it } from "vitest";
import { fallbackReply } from "../lib/chatFallback";
import { cityMentioned, UNVERIFIED } from "../lib/stepfreeTools";

const user = (content: string) => ({ role: "user" as const, content });

describe("finding the city in a sentence", () => {
  it("finds English, other names and Hindi script", () => {
    expect(cityMentioned("Goa jaana hai")).toBe("Goa");
    expect(cityMentioned("going to bangalore next week")).toBe("Bengaluru");
    expect(cityMentioned("हम मुंबई जा रहे हैं")).toBe("Mumbai");
    expect(cityMentioned("we're off to Pune")).toBeNull();
  });
});

describe("the chat's answer when the AI is offline", () => {
  it("checks hotels from a Hinglish message, using the fit rule", () => {
    const r = fallbackReply([user("Mummy ki wheelchair 27 inch chaudi hai, Goa jaana hai. Ek bhi seedhi nahi chadh sakti, bed pe shift karne mein thodi madad chahiye.")]);
    expect(r).toContain("offline");
    expect(r).toContain("I read: **chair 69 cm, 0 steps, some help, Goa**");
    expect(r).toContain("[Sample Beach Resort](/hotels/h9): Fits with help");
    expect(r).toContain("[Sample Old Quarter Guesthouse](/hotels/h10): Doesn't fit");
    expect(r).toContain("Freedom Cab: Yes, the chair fits");
    expect(r).toContain(UNVERIFIED);
  });
  it("asks for what's missing instead of guessing", () => {
    expect(fallbackReply([user("Which hotel should I book?")])).toContain("Please tell me the wheelchair width (in cm or inches) and the city");
    expect(fallbackReply([user("Hotels in Pune for a 65 cm chair?")])).toContain("Please tell me the city");
  });
  it("puts details from earlier messages together, newest first", () => {
    const r = fallbackReply([user("My dad's chair is 66 cm"), { role: "assistant", content: "Which city?" }, user("Mumbai")]);
    expect(r).toContain("I read: **chair 66 cm, Mumbai**");
  });
  it("gives the taxi booking contact when asked", () => {
    expect(fallbackReply([user("Taxi booking ka number do")])).toContain("+91 76685 70551");
  });
  it("says when a chair size can't be right", () => {
    expect(fallbackReply([user("chair is 6 cm, going to Goa")])).toContain("looks wrong");
  });
});
