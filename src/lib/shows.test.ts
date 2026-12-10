import { describe, expect, it } from "vitest";
import { makeSearcher, normalise, searchShows, waLink, shows, type Show } from "./shows";

// Placeholder numbers for tests only. Never copy these into shows.json.
const sample: Show[] = [
  { name: "Crowd Science", whatsapp: "10000000001", lastChecked: "2026-01-01" },
  { name: "Newsday", whatsapp: "10000000002", lastChecked: "2026-01-01" },
  { name: "The Food Chain", whatsapp: "10000000003", lastChecked: "2026-01-01" },
  { name: "Outlook", whatsapp: "10000000004", lastChecked: "2026-01-01", aliases: ["Outlook World Service"] },
];
const search = makeSearcher(sample);
const top = (q: string) => search(q)[0]?.name;

describe("search", () => {
  it("finds exact names", () => expect(top("Crowd Science")).toBe("Crowd Science"));
  it("ignores case and punctuation", () => expect(top("  crowd-SCIENCE! ")).toBe("Crowd Science"));
  it("forgives misspellings", () => {
    expect(top("crowd sceince")).toBe("Crowd Science");
    expect(top("crowed science")).toBe("Crowd Science");
    expect(top("newsdy")).toBe("Newsday");
  });
  it("matches partial names", () => {
    expect(top("crowd")).toBe("Crowd Science");
    expect(top("food chain")).toBe("The Food Chain");
  });
  it("matches aliases", () => expect(top("outlook world")).toBe("Outlook"));
  it("returns nothing for very short or unrelated input", () => {
    expect(search("c")).toEqual([]);
    expect(search("zzzzqqqq")).toEqual([]);
  });
});

describe("helpers", () => {
  it("normalises accents", () => expect(normalise("Café  Ñews")).toBe("cafe news"));
  it("builds digit-only wa.me links", () =>
    expect(waLink({ ...sample[0], whatsapp: "+44 7700 900123" })).toBe("https://wa.me/447700900123"));
});

describe("shows.json", () => {
  it("finds real shows from forgiving input", () => {
    expect(searchShows("outlok")[0]?.name).toBe("Outlook");
    expect(searchShows("global story")[0]?.name).toBe("The Global Story");
    expect(searchShows("busness daily")[0]?.name).toBe("Business Daily");
    expect(searchShows("techlife")[0]?.name).toBe("Tech Life");
  });
  it("every entry is complete and well formed", () => {
    for (const s of shows) {
      expect(s.name.trim()).not.toBe("");
      expect(s.whatsapp).toMatch(/^\d{8,15}$/);
      expect(s.lastChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (s.source) expect(s.source).toMatch(/^https?:\/\//);
    }
  });
  it("has no duplicate names", () => {
    const names = shows.map((s) => normalise(s.name));
    expect(new Set(names).size).toBe(names.length);
  });
});
