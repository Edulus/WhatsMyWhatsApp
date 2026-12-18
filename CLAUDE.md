# WhatsMyWhatsApp: hand-off

Read docs/PLAN.md first. It holds the vision, staged roadmap and stage 1 architecture.

Current state: stage 1 is built on this branch, and Edward has widened the list to other BBC stations (each show has a station field). Static React and Vite site, show list in src/data/shows.json, forgiving search, wa.me button, deploys on Cloudflare Pages. Merged into master on 18 December 2026. The old server, database and registration pages are in git history.

Next steps: Edward tap-tests numbers (docs/number-checks.md), then set lastChecked per show. Deploy is Cloudflare Pages from master. Only add numbers Edward provides or approves. Never invent numbers or URLs.

Owner preferences: plain language, short answers, one step at a time, no em dashes.
