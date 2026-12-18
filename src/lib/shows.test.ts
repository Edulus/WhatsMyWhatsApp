import { describe, expect, it } from "vitest";
import { makeSearcher, normalise, searchShows, waLink, shows, type Show } from "./shows";

// Placeholder numbers and stations for tests only. Never copy these into shows.json.
const ws = "BBC World Service";
const sample: Show[] = [
  { name: "Crowd Science", station: ws, whatsapp: "10000000001", lastChecked: "2026-01-01" },
  { name: "Newsday", station: ws, whatsapp: "10000000002", lastChecked: "2026-01-01" },
  { name: "The Food Chain", station: ws, whatsapp: "10000000003", lastChecked: "2026-01-01" },
  { name: "Outlook", station: ws, whatsapp: "10000000004", lastChecked: "2026-01-01", aliases: ["Outlook Weekly"] },
  { name: "World Business Report", station: ws, whatsapp: "10000000005", lastChecked: "2026-01-01" },
  { name: "Woman's Hour", station: "BBC Radio 4", whatsapp: "10000000006", lastChecked: "2026-01-01" },
];
const search = makeSearcher(sample);
const names = (q: string) => search(q).shows.map((s) => s.name);
const top = (q: string) => names(q)[0];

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
  it("matches aliases", () => expect(top("outlook weekly")).toBe("Outlook"));
  it("returns nothing for very short or unrelated input", () => {
    expect(names("c")).toEqual([]);
    expect(names("zzzzqqqq")).toEqual([]);
  });
});

describe("station search", () => {
  it("bbc lists every BBC show, sorted by name", () => {
    const r = search("Bbc");
    expect(r.mode).toBe("station");
    expect(r.shows).toHaveLength(6);
    expect(r.shows[0].name).toBe("Crowd Science");
    expect(r.mode === "station" && r.label).toBe("BBC");
  });
  it("bbc world service narrows the list", () => {
    const r = search("BBC World Service");
    expect(r.mode).toBe("station");
    expect(r.shows).toHaveLength(5);
    expect(r.mode === "station" && r.label).toBe("BBC World Service");
  });
  it("works while typing and without the brand", () => {
    expect(search("bbc wor").shows).toHaveLength(5);
    expect(search("world service").shows).toHaveLength(5);
    expect(search("bbc radio").shows.map((s) => s.name)).toEqual(["Woman's Hour"]);
  });
  it("does not treat a show name as a station", () => {
    expect(search("world business").mode).toBe("name");
    expect(top("world business")).toBe("World Business Report");
  });
  it("searches within a station", () => {
    expect(search("bbc outlok").mode).toBe("name");
    expect(top("bbc outlok")).toBe("Outlook");
  });
});

describe("number search", () => {
  const list: Show[] = [
    { name: "Alpha", station: ws, whatsapp: "447756165803", lastChecked: "2026-01-01" },
    { name: "Beta", station: ws, whatsapp: "443306783033", lastChecked: "2026-01-01" },
    { name: "Gamma", station: ws, whatsapp: "443306783033", lastChecked: "2026-01-01" },
  ];
  const find = makeSearcher(list);
  const hit = (q: string) => find(q).shows.map((s) => s.name);
  it("finds a full number in any common form", () => {
    expect(hit("+44 7756 165803")).toEqual(["Alpha"]);
    expect(hit("+44 (0) 7756 165803")).toEqual(["Alpha"]);
    expect(hit("07756 165803")).toEqual(["Alpha"]);
    expect(hit("447756165803")).toEqual(["Alpha"]);
  });
  it("accepts 0044 with or without the optional UK zero", () => {
    expect(hit("0044 330 678 3033")).toEqual(["Beta", "Gamma"]);
    expect(hit("0044 (0) 7756 165803")).toEqual(["Alpha"]);
    expect(hit("0044330")).toEqual(["Beta", "Gamma"]);
  });
  it("finds a partial number", () => {
    expect(hit("165803")).toEqual(["Alpha"]);
    expect(hit("0330 678")).toEqual(["Beta", "Gamma"]);
    expect(find("3033").mode).toBe("number");
  });
  it("needs at least 3 digits and only number characters", () => {
    expect(find("12").mode).not.toBe("number");
    expect(find("bbc radio 4").mode).not.toBe("number");
  });
  it("returns nothing for an unknown number", () => expect(hit("999999")).toEqual([]));
});

describe("helpers", () => {
  it("normalises accents", () => expect(normalise("Café  Ñews")).toBe("cafe news"));
  it("builds digit-only wa.me links", () =>
    expect(waLink({ ...sample[0], whatsapp: "+44 7700 900123" })).toBe("https://wa.me/447700900123"));
});

describe("shows.json", () => {
  it("finds real shows from forgiving input", () => {
    const first = (q: string) => searchShows(q).shows[0]?.name;
    expect(first("outlok")).toBe("Outlook");
    expect(first("global story")).toBe("The Global Story");
    expect(first("busness daily")).toBe("Business Daily");
    expect(first("techlife")).toBe("Tech Life");
    expect(searchShows("bbc").shows).toHaveLength(shows.length);
    expect(first("feedbak")).toBe("Feedback");
    const ws = searchShows("bbc world service").shows;
    expect(ws.length).toBe(shows.filter((s) => s.station === "BBC World Service").length);
    expect(ws.map((s) => s.name)).not.toContain("Feedback");
    expect(searchShows("bbc radio 4").shows.map((s) => s.name)).toContain("Feedback");
    const list = (q: string) => searchShows(q).shows.map((s) => s.name);
    expect(list("radio 2")).toEqual(["Radio 2 studio line", "Sounds of the 60s"]);
    expect(list("bbc radio 1")).toEqual(["Radio 1 Group Chat", "Radio 1's Indie Show"]);
    expect(searchShows("bbc radio").mode).toBe("station");
    expect(first("archers")).toBe("The Archers Podcast");
    expect(first("weekend")).toBe("Weekend");
    expect(first("bbc os")).toBe("Outside Source");
    expect(first("sounds of the sixties")).toBe("Sounds of the 60s");
    expect(list("0330 123 9480")).toEqual(["Newscast", "The Global Story"]);
  });
  it("every entry is complete and well formed", () => {
    for (const s of shows) {
      expect(s.name.trim()).not.toBe("");
      expect(s.station.trim()).not.toBe("");
      expect(s.whatsapp).toMatch(/^\d{8,15}$/);
      expect(s.lastChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (s.source) expect(s.source).toMatch(/^https?:\/\//);
      if (s.website) expect(s.website).toMatch(/^https:\/\//);
    }
  });
  it("has no duplicate names", () => {
    const names = shows.map((s) => normalise(s.name));
    expect(new Set(names).size).toBe(names.length);
  });
});
