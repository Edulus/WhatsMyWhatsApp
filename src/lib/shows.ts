import Fuse from "fuse.js";
import showsData from "@/data/shows.json";

/** One entry in the show list. Edward adds these by hand to src/data/shows.json. */
export type Show = {
  /** Show name as listeners hear it on air, e.g. "Crowd Science". */
  name: string;
  /** WhatsApp number in international format, digits only, no + or spaces, e.g. "447700900123". */
  whatsapp: string;
  /** Date the number was last checked against a public source, YYYY-MM-DD. */
  lastChecked: string;
  /** Optional: other names listeners might type, e.g. a short form. */
  aliases?: string[];
  /** Optional: a tip shown to listeners, e.g. what to start the message with. */
  note?: string;
  /** Optional: public page where the number was found. Not shown on the site. */
  source?: string;
};

export const shows: Show[] = showsData as Show[];

/** Lower case, strip accents and punctuation, collapse spaces. */
export function normalise(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function makeSearcher(list: Show[]) {
  const fuse = new Fuse(list, {
    keys: [
      { name: "name", weight: 1 },
      { name: "aliases", weight: 0.8 },
    ],
    getFn: (show, path) => {
      const key = Array.isArray(path) ? path[0] : path;
      if (key === "name") return normalise(show.name);
      return (show.aliases ?? []).map(normalise);
    },
    ignoreLocation: true,
    includeScore: true,
    threshold: 0.4,
    minMatchCharLength: 2,
  });

  return (query: string, limit = 5): Show[] => {
    const q = normalise(query);
    if (q.length < 2) return [];
    return fuse.search(q, { limit }).map((r) => r.item);
  };
}

export const searchShows = makeSearcher(shows);

/** wa.me click-to-chat link. Digits only, as WhatsApp requires. */
export function waLink(show: Show): string {
  return `https://wa.me/${show.whatsapp.replace(/\D/g, "")}`;
}
