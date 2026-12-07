import { describe, expect, it } from "vitest";
import { chatLines, safeHref } from "../lib/chatMarkup";

describe("chat reply formatting", () => {
  it("turns hotel links and bold text into pieces", () => {
    expect(chatLines("**Fits**: [Sample Sea View Hotel](/hotels/h7) in Bandra")).toEqual([
      [
        { kind: "bold", text: "Fits" },
        { kind: "text", text: ": " },
        { kind: "link", text: "Sample Sea View Hotel", href: "/hotels/h7" },
        { kind: "text", text: " in Bandra" },
      ],
    ]);
  });
  it("keeps each line separate", () => {
    expect(chatLines("one\ntwo")).toEqual([[{ kind: "text", text: "one" }], [{ kind: "text", text: "two" }]]);
  });
  it("only links to StepFree pages, phone numbers and email", () => {
    expect(safeHref("/city/goa")).toBe("/city/goa");
    expect(safeHref("https://stepfree-psi.vercel.app/check")).toBe("/check");
    expect(safeHref("tel:+91 93537 30661")).toBe("tel:+91 93537 30661");
    expect(safeHref("mailto:team@example.com")).toBe("mailto:team@example.com");
    expect(safeHref("https://evil.example")).toBeNull();
    expect(safeHref("//evil.example")).toBeNull();
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(chatLines("[click](https://evil.example)")).toEqual([[{ kind: "text", text: "click" }]]);
  });
});
