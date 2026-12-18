import Fuse from "fuse.js";
import showsData from "@/data/shows.json";

/** One entry in the show list. Edward adds these by hand to src/data/shows.json. */
export type Show = {
  /** Show name as listeners hear it on air, e.g. "Crowd Science". */
  name: string;
  /** Broadcaster or network, e.g. "BBC World Service". Typing it lists all its shows. */
  station: string;
  /** WhatsApp number in international format, digits only, no + or spaces, e.g. "447700900123". */
  whatsapp: string;
  /** Optional: the show's own web page, shown under the number. */
  website?: string;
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

export type SearchResult =
  | { mode: "station"; label: string; shows: Show[] }
  | { mode: "name"; shows: Show[] }
  | { mode: "number"; shows: Show[] };

/** A query that is only digits and phone punctuation, with at least 3 digits. */
export function looksLikeNumber(query: string): boolean {
  return /^[\d\s+().-]+$/.test(query.trim()) && query.replace(/\D/g, "").length >= 3;
}

/**
 * Shows whose number contains the typed digits. Understands the forms people
 * hear or write, including UK prefixes 0, +44, +44 (0) and 0044.
 */
export function searchByNumber(list: Show[], query: string): Show[] {
  const d = query.replace(/\D/g, "");
  const forms = new Set([d]);
  const international = d.replace(/^0044/, "44");
  forms.add(international.replace(/^440/, "44")); // Optional UK trunk prefix, e.g. +44 (0).
  if (d.startsWith("0")) forms.add(d.slice(1)); // 07756..., matched inside the number
  return list
    .filter((s) => [...forms].some((f) => f.length >= 3 && s.whatsapp.includes(f)))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * If the query starts with a station name, or the start of one ("bbc", "bbc wor"),
 * returns the matching stations and the rest of the query.
 * The name without its brand ("world service") works too, as whole words.
 */
function matchStation(list: Show[], q: string): { stations: string[]; label: string; rest: string } | null {
  const qw = q.split(" ");
  let best = 0;
  let stations: string[] = [];
  for (const station of new Set(list.map((s) => s.station))) {
    const sw = normalise(station).split(" ");
    let k = 0;
    while (k < qw.length && k < sw.length && qw[k] === sw[k]) k++;
    // The last word may still be being typed.
    if (k === qw.length - 1 && k < sw.length && qw[k].length >= 2 && sw[k].startsWith(qw[k])) k++;
    const tail = sw.slice(1);
    if (k === 0 && tail.length > 1 && tail.every((w, i) => qw[i] === w)) k = tail.length;
    if (k === 0) continue;
    if (k > best) {
      best = k;
      stations = [];
    }
    if (k === best) stations.push(station);
  }
  if (best === 0) return null;
  // One station: show its full name. Several: show the words they share, e.g. "BBC".
  const label = stations.length === 1 ? stations[0] : stations[0].split(" ").slice(0, best).join(" ");
  return { stations, label, rest: qw.slice(best).join(" ") };
}

export function makeSearcher(list: Show[]) {
  const options = {
    keys: [
      { name: "name", weight: 1 },
      { name: "aliases", weight: 0.8 },
    ],
    getFn: (show: Show, path: string | string[]) => {
      const key = Array.isArray(path) ? path[0] : path;
      if (key === "name") return normalise(show.name);
      return (show.aliases ?? []).map(normalise);
    },
    ignoreLocation: true,
    includeScore: true,
    threshold: 0.4,
    minMatchCharLength: 2,
  };
  const fuse = new Fuse(list, options);
  const byName = (a: Show, b: Show) => a.name.localeCompare(b.name);

  return (query: string, limit = 3): SearchResult => {
    if (looksLikeNumber(query)) return { mode: "number", shows: searchByNumber(list, query) };

    const q = normalise(query);
    if (q.length < 2) return { mode: "name", shows: [] };

    // Exact show names win over station matching.
    const named = fuse.search(q, { limit });
    const exact = named.find((r) => normalise(r.item.name) === q);
    if (exact) return { mode: "name", shows: named.map((r) => r.item) };

    const st = matchStation(list, q);
    if (st) {
      const inStation = list.filter((s) => st.stations.includes(s.station));
      if (!st.rest) return { mode: "station", label: st.label, shows: [...inStation].sort(byName) };
      const sub = new Fuse(inStation, options).search(st.rest, { limit }).map((r) => r.item);
      if (sub.length) return { mode: "name", shows: sub };
    }
    return { mode: "name", shows: named.map((r) => r.item) };
  };
}

export const searchShows = makeSearcher(shows);

/** wa.me click-to-chat link. Digits only, as WhatsApp requires. */
export function waLink(show: Show): string {
  return `https://wa.me/${show.whatsapp.replace(/\D/g, "")}`;
}
