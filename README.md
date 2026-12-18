# What's My WhatsApp

A radio listener types the name of a show and taps once to open a WhatsApp chat with it.
Stage 1 covers BBC World Service programmes. See `docs/PLAN.md` for the vision and roadmap.

## How it works

- A static website: React, TypeScript, Vite and Tailwind. No server, no database.
- The show list lives in `src/data/shows.json`. Only Edward edits it.
- Search forgives misspellings and partial names (Fuse.js). Typing a station, like "BBC", lists all its shows. Typing a number, or part of one (any of +44, 0 or +44 (0) forms), finds the shows that use it.
- The button opens WhatsApp with a `https://wa.me/<number>` click-to-chat link.

## Adding or updating a show

Edit `src/data/shows.json`. Each entry:

```json
{
  "name": "Outlook",
  "station": "BBC World Service",
  "whatsapp": "447700900123",
  "lastChecked": "2026-12-10",
  "aliases": ["optional other names"],
  "website": "optional show web page, shown under the number",
  "note": "optional tip shown to listeners",
  "source": "optional URL where you found the number"
}
```

- `station`: the broadcaster. Typing it (or its start, like "BBC") lists all its shows.
- `whatsapp`: international format, digits only, no `+` or spaces.
- `lastChecked`: the date you confirmed the number on a public BBC page, `YYYY-MM-DD`.
- `aliases`, `website`, `note` and `source` are optional. `source` is for your records and is not shown on the site.

Run `npm test` before pushing. It checks every entry is complete and that no name is repeated.

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm test
npm run build   # writes the site to dist/
```

## Deploying on Cloudflare Pages

Connect the repo in Cloudflare Pages with these settings:

- Framework preset: Vite (or None)
- Build command: `npm run build`
- Build output directory: `dist`
- Node version: 22 (set by `.node-version`)

Every push to the chosen branch then redeploys the site.

## History

The original open-registration app (three words per contact, Hono, tRPC and MySQL) is on `main` and in git history.
It may return at stage 3.
