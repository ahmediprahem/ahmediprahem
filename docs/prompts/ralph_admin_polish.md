# Ralph Loop — polish the «إدارة زنها» admin console

## Context
I have a working **Zenha Pro owner admin console** («إدارة زنها»), live behind Cloudflare Access:
- **Frontend:** `src/admin_console/console.html`, `console.css`, `console.js` (vanilla JS, Arabic RTL, light Zenha theme). `python3 build_web.py` builds it into `worker/admin/public/console/` (with the PWA manifest, service worker, and the violet/gold admin icon from `assets/admin_icon/`).
- **Backend:** `worker/admin/index.mjs` (Cloudflare Worker, D1 database `zenha_admin`, R2 backups `BK`, internal link `RELAY` to the relay for stats).
- **Pages today:** overview (specialist journey, signups chart, needs-attention, recent specialists, clients totals), specialists (search, filters, WhatsApp, management drawer with in-browser license signing), Zenha users, resources & limits, backups & restore. Other nav items show «قريباً».
- **Tests:** `tests/e2e_console.js`, `tests/e2e_console_install.js`, `tests/test_admin.js`, `tests/test_admin_backup.js`, `tests/test_stats191.js`, `tests/e2e_admincloud.js`.

The Ralph Loop plugin and the `frontend-design` skill are installed. I want this console to look and feel like it was built by a professional product team at a real company.

## Instruction
Each iteration of the loop:
1. **Review.** Build, run the console tests, and take screenshots: desktop 1440×900 and mobile 390×844 of every real page, using the test server from `tests/e2e_console.js` with its test data. Save them as `docs/shots/console/ralph_<iteration>_<page>.png`. List concrete problems: layout, spacing, hierarchy, copy, states, accessibility, RTL/Arabic rendering.
2. **Improve.** Fix the highest-impact problems in the smallest safe scope.
3. **Verify with the `frontend-design` skill.** Is it clean, usable, well-arranged, visually polished, and not templated? Also apply the `arabic-design` and `ux-writing-arabic` rules: no letter-spacing on Arabic, correct line-heights, Arabic punctuation, and clear Arabic microcopy. Record the verdict.
4. Re-run all console and admin tests. They must pass, and every new behavior needs a test.
5. Commit in Arabic, as in the existing history, and push to the current branch.

Stop after **3 iterations at most**. Then do the final documentation pass. Do not ask me questions; just run the loop.

## Hard rules (CLAUDE.md wins over everything here)
- **Enhance, don't rebuild.** Keep the existing pages, data, API contracts, D1 schema, auth (Cloudflare Access + member roles), and license signing exactly as they are.
- **No fake data in the product.** Sections without real data stay «قريباً». Test data only lives in tests.
- **Interface style:** Arabic, RTL, the light Zenha palette (navy `#0b1440`, mint accent `#0f9f73`, background `#f4f7fb`), and the fonts Alexandria (headings and numbers) + IBM Plex Sans Arabic (text). Use line icons from the existing set, never emoji.
- **Do not deploy anything.** Never touch `admin.html` publishing. No clinical numbers or texts. No payments or other money decisions.
- **No secrets** in code or docs.

## Quality bar
- Looks like a real product, not a tutorial project or a hackathon demo.
- Clean layout, consistent spacing scale, professional palette, strong typographic hierarchy.
- Intuitive: a first-time owner knows exactly what each page is for and what to do next.
- Everything is well-arranged; nothing feels randomly placed. Cards follow a clear grid with aligned numbers.
- Works well on desktop, on mobile, and as the installed desktop app (standalone window).
- Has the small details that matter:
  - skeleton loading states, empty states with a next action, and inline error messages with a retry;
  - smooth, restrained interactions that respect reduced motion;
  - visible keyboard focus, accessible labels, and AA contrast.

## Features to add if not already there (using existing APIs and real data only)
- A consistent page header on every page: page title, today's date, «آخر تحديث» time, and a refresh button.
- Global search in the header that finds specialists by name, email or WhatsApp number and opens their management drawer.
- A real «سجل التدقيق» (audit log) page built on the existing `GET /api/audit`, with paging and action filters, replacing its «قريباً».
- Export the specialists list to CSV (client-side, from the data already loaded).
- Skeletons for every page and a friendly offline message for the installed app.

## Output
- A polished, professional-quality «إدارة زنها» console, with all existing and new tests passing.
- An updated `CLAUDE.md` describing the console's final state. Keep the whole file under 200 lines, and add a **«الخطوات التالية»** section:
  - billing and payment gateways (إ4, owner decision);
  - the Cloudflare analytics token for daily server requests;
  - a team roles & permissions page;
  - clinics and seats;
  - scheduled email alerts for limits and backups.
- A dated entry `docs/admin_console_ralph_YYYY-MM-DD.md` summarizing:
  - what Ralph found in each iteration;
  - what was improved;
  - how the `frontend-design` skill verified the quality, with before/after screenshots.
- A `PLAN.md` at the repo root with three sections: **What We Built**, **What We Improved**, **Future Roadmap**.
- A short final report to me in Arabic, ending with a request for «انشر». Nothing is deployed until I say so.

When, and only when, all of the above is true, output: `ADMIN POLISHED`
