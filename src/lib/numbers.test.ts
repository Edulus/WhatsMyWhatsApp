import { describe, expect, it } from "vitest";
import { checkNumber, formatNumber } from "./numbers";
import { shows } from "./shows";

describe("checkNumber", () => {
  it("accepts UK mobiles without warning", () => {
    expect(checkNumber("+44 7730 751925")).toMatchObject({ kind: "mobile", ok: true, warning: false });
  });
  it("accepts UK 03 numbers without warning", () => {
    expect(checkNumber("+44 330 678 2707")).toMatchObject({ kind: "non-geographic", ok: true, warning: false });
  });
  it("flags UK 08 and freephone numbers", () => {
    expect(checkNumber("+44 845 000 0000")).toMatchObject({ kind: "non-geographic", ok: true, warning: true });
    expect(checkNumber("+44 800 032 0470")).toMatchObject({ kind: "freephone", ok: true, warning: true });
  });
  it("rejects UK landlines", () => {
    expect(checkNumber("+44 1449 609000")).toMatchObject({ kind: "landline", ok: false });
  });
  it("rejects malformed numbers", () => {
    expect(checkNumber("12345").kind).toBe("invalid");
    expect(checkNumber("+44 7730 75192").kind).toBe("invalid");
  });
  it("flags non-UK numbers for a manual check", () => {
    expect(checkNumber("+254 791 269243")).toMatchObject({ kind: "other", ok: true, warning: true });
  });
});

describe("formatNumber", () => {
  it("spaces numbers for reading", () => {
    expect(formatNumber("443306782707")).toBe("+44 330 678 2707");
    expect(formatNumber("447730751925")).toBe("+44 7730 751925");
    expect(formatNumber("448000320470")).toBe("+44 800 032 0470");
    expect(formatNumber("19176861176")).toBe("+1 917 686 1176");
    expect(formatNumber("254791269243")).toBe("+254 791 269243");
    expect(formatNumber("3312345678")).toBe("+3312345678");
  });
});

describe("every show in shows.json", () => {
  it("has a number that is not a landline or malformed", () => {
    for (const s of shows) {
      const c = checkNumber(s.whatsapp);
      expect(c.ok, `${s.name}: ${c.message}`).toBe(true);
    }
  });
  it("prints a warning list for numbers to check by hand", () => {
    const flagged = shows
      .map((s) => ({ name: s.name, ...checkNumber(s.whatsapp) }))
      .filter((c) => c.warning);
    console.log(
      "Numbers to check by hand:\n" + flagged.map((c) => `  ${c.name}: ${c.message}`).join("\n"),
    );
  });
});
