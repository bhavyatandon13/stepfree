import { describe, expect, it } from "vitest";
import { readTriage } from "../lib/triage";

describe("triage labels", () => {
  it("accepts the five categories with a yes/no urgent", () => {
    expect(readTriage({ category: "complaint", urgent: true })).toEqual({ category: "complaint", urgent: true });
    expect(readTriage({ category: " Spam ", urgent: "no" })).toEqual({ category: "spam", urgent: false });
    expect(readTriage({ category: "job", urgent: "yes" })).toEqual({ category: "job", urgent: true });
  });
  it("refuses anything outside the allowed answers, so nothing odd is saved", () => {
    expect(readTriage({ category: "feedback", urgent: false })).toBeNull();
    expect(readTriage({ category: "order" })).toBeNull();
    expect(readTriage({ category: "order", urgent: "maybe" })).toBeNull();
    expect(readTriage(null)).toBeNull();
  });
});
