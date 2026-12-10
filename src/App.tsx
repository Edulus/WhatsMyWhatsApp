import { useMemo, useState } from "react";
import { searchShows, waLink, type Show } from "@/lib/shows";

function formatNumber(digits: string): string {
  return `+${digits}`;
}

function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

function ShowResult({ show, best }: { show: Show; best: boolean }) {
  return (
    <li className={`text-center ${best ? "" : "border-t border-[#128c7e33] pt-5"}`}>
      <p className={best ? "animate-charcter text-3xl sm:text-4xl" : "text-2xl font-bold text-[#075e54]"}>
        {show.name}
      </p>
      <p className="text-lg mt-1 tracking-wide text-[#075e54]">{formatNumber(show.whatsapp)}</p>
      {show.note && <p className="text-base mt-2 italic">{show.note}</p>}
      <a href={waLink(show)} target="_blank" rel="noopener noreferrer" className="wmw-btn mt-4">
        💬 Message on WhatsApp
      </a>
      <p className="text-sm mt-2 text-[#4a4a4a]">Number last checked {formatDate(show.lastChecked)}</p>
    </li>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchShows(query, 3), [query]);
  const typed = query.trim().length >= 2;

  return (
    <div className="flex flex-col items-center px-4 py-8 min-h-screen">
      <main className="wmw-card w-full max-w-[700px] p-6 sm:p-8 h-fit">
        <h1 className="gradient-title text-center text-4xl sm:text-6xl leading-tight">
          What's My WhatsApp?
        </h1>
        <p className="text-xl text-center mt-3">
          Heard a show on the radio? Find it here and message it on{" "}
          <span className="text-[#097d70] font-bold italic">WhatsApp</span> in one tap.
        </p>

        <form className="mt-6 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()} role="search">
          <label className="wmw-label text-center" htmlFor="search">
            Who are you trying to find?
          </label>
          <input
            id="search"
            type="search"
            className="wmw-input"
            placeholder="e.g. Crowd Science"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
          />
        </form>

        <div className="mt-8" aria-live="polite">
          {typed && results.length > 0 && (
            <ul className="space-y-5">
              {results.map((show, i) => (
                <ShowResult key={show.name} show={show} best={i === 0} />
              ))}
            </ul>
          )}
          {typed && results.length === 0 && (
            <p className="text-center text-lg">
              No show found for "{query.trim()}". Try another spelling or part of the name.
            </p>
          )}
        </div>
      </main>

      <footer className="text-center text-sm text-white/80 mt-6 max-w-[700px]">
        BBC World Service shows. This is an independent site, not run by the BBC or WhatsApp.
      </footer>
    </div>
  );
}
