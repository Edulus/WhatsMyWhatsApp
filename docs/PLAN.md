# What's My WhatsApp: vision, roadmap and architecture

Full version with diagrams: https://claude.ai/artifact/P3H1NRmg6W2SXHnBWbN1WH

## Vision
A website where a radio listener types the name of a show and taps once to open a WhatsApp chat with it. It starts with BBC World Service programmes.

Problem: BBC World Service programmes each have a WhatsApp number. Read out on air, a long number is forgotten at once and few listeners have a pen.

Listener story: a listener finishes an hour of Crowd Science and wants to message the hosts. They remember the site name, search "What's My WhatsApp", type "Crowd Science" into one box, and tap the result to open WhatsApp. No app, no account, no number to remember.

On-air line: the presenter still says the number, then adds "or find us on What's My WhatsApp, just look up Crowd Science."

Success: Edward hears BBC presenters saying the line on air.

Launch approach: launch quietly, then tell the BBC once it works. Handle legal and naming questions when they arise.

## Roadmap
1. Edward in control. All BBC World Service shows. Only Edward adds entries. No public sign-up.
2. Widen the circle. Other BBC shows first, then non-BBC radio shows that use WhatsApp.
3. Open to the public, as the original app works now. Considered after stage 2.

## Architecture
Stages 1 and 2: a static website fed by a show list file that Edward maintains. No server, no database. Host on Cloudflare Pages. A database returns only at stage 3.

| Part | Repo before this branch | Stages 1 and 2 |
| --- | --- | --- |
| Who adds entries | Anyone, by registering three words | Only Edward |
| How a listener finds a contact | Types three words | Types a show name, forgiving match |
| Where entries live | MySQL database | Show list file kept with the site |
| Server | Hono and tRPC API | None |
| Reused | | wa.me click-to-chat link, visual style |

Each show entry: show name, WhatsApp number, date last checked.

## Risks
- WhatsApp objects to the service: link only to the public wa.me address, get a legal check before a wide launch.
- Brand in the site name: rename if challenged.
- Already exists: search for existing services before launch.
- Stale numbers: Edward checks entries, each records a last-checked date.

## Open questions
- Which BBC World Service shows have a WhatsApp number today, and where is each published?
- How forgiving should search be for misspellings and partial names?
- Who checks entries once the list grows past BBC shows?
- What should the site say about being independent of the BBC and WhatsApp?
