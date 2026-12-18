import { useMemo, useState } from "react";
import { searchShows, waLink, type Show } from "@/lib/shows";
import { formatNumber } from "@/lib/numbers";

function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** A decorative emoji that screen readers skip. Never used in show names. */
function E({ children }: { children: string }) {
  return <span aria-hidden="true">{children} </span>;
}

/** Shows a link as its address without https:// or www. */
function WebLink({ url, className }: { url: string; className?: string }) {
  const label = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`underline break-all ${className ?? ""}`}>
      {label}
    </a>
  );
}

function ShowResult({ show, best }: { show: Show; best: boolean }) {
  return (
    <li className={`text-center ${best ? "" : "border-t border-[#128c7e33] pt-5"}`}>
      <p className={best ? "animate-charcter text-3xl sm:text-4xl" : "text-2xl font-bold text-[#075e54]"}>
        {show.name}
      </p>
      <p className="text-lg mt-1 tracking-wide text-[#075e54]">
        <E>📱</E>
        {formatNumber(show.whatsapp)}
      </p>
      {show.website && (
        <p className="mt-1 text-sm">
          <E>🌐</E>
          <WebLink url={show.website} className="text-sm text-[var(--wa-teal)]" />
        </p>
      )}
      {show.note && (
        <p className="text-base mt-2 italic">
          <E>💡</E>
          {show.note}
        </p>
      )}
      <a href={waLink(show)} target="_blank" rel="noopener noreferrer" className="wmw-btn mt-4">
        💬 Message on WhatsApp
      </a>
      <p className="text-sm mt-2 text-[#4a4a4a]"><E>🗓️</E>Number last checked {formatDate(show.lastChecked)}</p>
    </li>
  );
}

function StationRow({ show }: { show: Show }) {
  return (
    <li className="flex items-center justify-between gap-3 border-t border-[#128c7e33] py-3 first:border-t-0">
      <div className="text-left">
        <p className="text-lg font-bold text-[#075e54] leading-tight">{show.name}</p>
        <p className="text-sm text-[#4a4a4a]">{formatNumber(show.whatsapp)}</p>
        {show.website && <WebLink url={show.website} className="text-xs text-[var(--wa-teal)]" />}
      </div>
      <a
        href={waLink(show)}
        target="_blank"
        rel="noopener noreferrer"
        className="wmw-btn shrink-0 !px-4 !py-2 !text-base"
        aria-label={`Message ${show.name} on WhatsApp`}
      >
        💬 Message
      </a>
    </li>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const result = useMemo(() => searchShows(query), [query]);
  const results = result.shows;
  const typed = query.trim().length >= 2;

  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-3 py-5 sm:px-4 sm:py-8">
      <main className="wmw-card w-full max-w-[700px] p-4 sm:p-8 h-fit">
        <h1 className="gradient-title text-center text-4xl sm:text-6xl leading-tight">
          What's My WhatsApp?
        </h1>
        <p className="text-lg sm:text-xl text-center mt-3">
          <E>📻</E>Heard a show on the radio? Find it here and message it on{" "}
          <span className="text-[var(--wa-teal)] font-bold italic">WhatsApp</span> in one tap.
        </p>

        <form className="mt-6 max-w-md mx-auto" onSubmit={(e) => {
            e.preventDefault();
            // Close the phone keyboard so the results are visible.
            (document.activeElement as HTMLElement | null)?.blur();
          }} role="search">
          <label className="wmw-label text-center" htmlFor="search">
            <E>🔍</E>Find a radio show
          </label>
          <input
            id="search"
            type="search"
            className="wmw-input"
            placeholder="Show, station or number"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
          />
        </form>

        <div className="mt-6 sm:mt-8 empty:mt-0 [overflow-wrap:anywhere]" aria-live="polite">
          {typed && (result.mode === "station" || (result.mode === "number" && results.length > 1)) && (
            <>
              <p className="text-center text-xl font-bold text-[#075e54] mb-3">
                <E>{result.mode === "station" ? "📻" : "📱"}</E>
                {result.mode === "station" ? `${result.label}: ` : "This number belongs to "}
                {results.length} {results.length === 1 ? "show" : "shows"}
              </p>
              <ul>
                {results.map((show) => (
                  <StationRow key={show.name} show={show} />
                ))}
              </ul>
            </>
          )}
          {typed && (result.mode === "name" || (result.mode === "number" && results.length === 1)) && results.length > 0 && (
            <ul className="space-y-5">
              {results.map((show, i) => (
                <ShowResult key={show.name} show={show} best={i === 0} />
              ))}
            </ul>
          )}
          {typed && results.length === 0 && (
            <p className="text-center text-lg">
              <E>🤔</E>
              {result.mode === "number"
                ? `No show has a number containing "${query.trim()}".`
                : `No show found for "${query.trim()}". Try another spelling or part of the name.`}
            </p>
          )}
        </div>
      </main>

      <footer className="text-center text-sm text-white/80 mt-6 max-w-[700px]">
        BBC radio shows. This is an independent site, not run by the BBC or WhatsApp.
      </footer>
    </div>
  );
}
