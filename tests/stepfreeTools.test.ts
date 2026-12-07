import { describe, expect, it } from "vitest";
import { checkHotels, findCity, findTaxis, listCities, toProfile, UNVERIFIED } from "../lib/stepfreeTools";

describe("chatbot and agent tools", () => {
  it("knows every city with data, and common other names", () => {
    expect(listCities().map((c) => c.city)).toContain("Goa");
    expect(findCity("bangalore")).toBe("Bengaluru");
    expect(findCity(" mumbai ")).toBe("Mumbai");
    expect(findCity("Pune")).toBeNull();
  });
  it("gives the fit rule's verdicts, not its own", () => {
    const r = checkHotels("Mumbai", toProfile(63.5, 0, "none"), "none");
    if ("error" in r) throw new Error(r.error);
    const byName = Object.fromEntries(r.hotels.map((h) => [h.name, h.verdict]));
    expect(byName["Sample Sea View Hotel"]).toBe("Fits");
    expect(byName["Sample Station Inn"]).toBe("Doesn't fit");
  });
  it("refuses a city with no data or an impossible chair", () => {
    expect(checkHotels("Pune", toProfile(66))).toMatchObject({ error: expect.stringContaining("Pune") });
    expect(checkHotels("Goa", toProfile(6))).toMatchObject({ problems: [expect.stringContaining("looks wrong")] });
    expect(checkHotels("Goa", toProfile(66, 0, "lots"), "lots")).toMatchObject({ problems: [expect.stringContaining("none")] });
  });
  it("marks every sample hotel and sample taxi as not verified", () => {
    const r = checkHotels("Goa", toProfile(66));
    if ("error" in r) throw new Error(r.error);
    for (const h of r.hotels) expect(h.caveat).toBe(UNVERIFIED);
    const t = findTaxis("Goa", 66);
    if ("error" in t) throw new Error(t.error);
    expect(t[0]).toMatchObject({ provider: "Freedom Cab", caveat: UNVERIFIED });
  });
  it("doesn't mark a taxi with a published source as sample data", () => {
    const t = findTaxis("Bengaluru", 66);
    if ("error" in t) throw new Error(t.error);
    expect(t[0]).toMatchObject({ provider: "Mobility India Wheelchair Taxi" });
    expect(t[0]).not.toHaveProperty("caveat");
  });
});
