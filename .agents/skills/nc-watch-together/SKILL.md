---
name: nc-watch-together
description: Shared video and lecture study inside Nutrition Coffee (NC) rooms in Zenha Pro: watching a YouTube link or a temporary uploaded video in sync, hold-for-question, timestamped marks, "I'm lost" alerts, quick polls, and the end-of-session study PDF. Use when building, changing, testing or debugging anything about video, recorded lectures, media sync, temporary media storage (R2) or the NC study PDF. Not for the PDF book reader alone or voice calls alone.
---

# NC watch-together

**In one line:** everyone plays the video on their own device; the room only shares a tiny state (playing, position, rate, server time), and every device corrects itself to it. The video is temporary; the study PDF is what people keep.

Plan and phases: `docs/nc-video/PLAN.md`.

## Rules
1. **The server owns the clock.** State = `{kind, ref, playing, pos, rate, at}`; `at` is written by the Durable Object (`now()`), never by a browser. Target time = `pos + (serverNow − at) × rate` while playing.
2. **Server time offset** comes from `ping`/`pong` (pong carries `now`); keep the median of the last 5 samples, half round-trip corrected.
3. **Drift:** under 0.25 s do nothing; 0.25–1 s nudge `playbackRate` ±5% until back; over 1 s seek. Check twice a second, never on every frame.
4. **One player interface**, two adapters: YouTube IFrame API (`youtube-nocookie.com`) and `<video>`. All sync logic talks to the interface only, so it is tested on the file adapter.
5. **Control:** host or presenter only (same rule as `st`). Anyone may `hold` (pause for a question), rate-limited to once per 20 s per person; the host can turn it off.
6. **Autoplay is blocked on phones:** show "tap to join playback", then catch up. Never assume `play()` succeeded; handle the rejected promise.
7. **Audio:** duck the video to 30% while someone talks (existing `talk` levels), restore after 1.5 s of silence. Suggest headphones once.
8. **Marks** reuse the `hl` table with `vt` (seconds) and `tag` (`imp`, `q`, `lost`). "Lost" alert to the host only: 3 distinct people, or 30% of those present, within 30 s.
9. **Temporary media:** uploaded files live in R2 (binding `NCV`, buckets `zenha-nc-temp` / `zenha-nc-temp-preview`, keys `v/<room>/<rand>`) only while the room is open. Delete on `/end`, on replace/clear, by the DO alarm 15 min after the last person leaves (`vdel`, shared with the LiveKit minute alarm), and by the hourly Worker cron `ncSweep` (anything older than 1 day). The GitHub Cloudflare token has no R2 permission, so there is no dashboard lifecycle rule: never remove the cron. Bytes are served by `vidServe` in the Worker with Range; the DO only answers `/vidkey`. Upload cap is `NC.maxVid` (4 GB) until plans exist. Test with `NC_VID_IDLE_MS` / `NC_VID_KEEP_MS` and `scratchpad/nct/upl.js`.
10. **The study PDF is made in the browser** (print to PDF, `kExport`), never stored on the server. Keep a local copy of marks, chat and polls before the socket closes so the PDF still works on the "session ended" screen.

## Limits and safety
- Clean every text with `clean()`: video title 120, poll question 200, option 80, note 1000.
- YouTube embed errors 101/150 → clear message, no retry loop.
- Snapshot of a frame only for uploaded files (cross-origin iframes cannot be captured).
- CSP changes live in `worker/site/public/_headers` (`frame-src`, `script-src`, `img-src`, `media-src`). Recording needs `Permissions-Policy` `camera=(self)` and `display-capture=(self)`.
- Recording a session needs everyone's consent first. AI transcripts are deleted with the media and survive only inside the downloaded PDF.

## Plan session mode (2.72)
- A host starts a «جلسة خطة» in a room: a practice case (title, story, fields, some hidden until someone asks). «انقل للخطة» turns it into a practice client (`practice:1`, code `TR-…`) opened in the real plan screen (portions or grams), full screen, with the room minimized to a thin bar (`src/nc_session.js`).
- Sync: changed top-level keys of the practice client only (`{t:'ses',op:'pc'}`), numbered by the room (`worker/site/nc_ses.mjs`). The plan itself travels with the client, so no shared random seed is needed.
- Privacy: practice clients are never saved locally (`save`/`persist`/`promote` wrapped); a real client is never sent; the room rejects `hx, phone, email, msgs, files, photos, vault, docs, nid, address, code`. Practice cases only.
- Rights: host, the lead (assistant) and specialists the host gave a «إيد» can edit; guests view, suggest and vote. If the host drops, lead moves to a host-peer or hand holder and returns on rejoin.
- Body classes are `ns-session`, `ns-ro`, `ns-hasbar`, `ns-minroom`. Never reuse a component class name (like `ns-live`) on `body`.
- Tests: `tests/nc-session/setup.sh`, then `wrangler dev --port 8798`, then `node seed.js . && node flow.js` (seed makes a throwaway trial key and fake accounts; run it before each run).

## Testing
- `scratchpad/nct`: `npx wrangler dev --port 8799` after copying `index.mjs` and `nc_do.mjs` from `worker/site`.
- Test video from ffmpeg with a burned-in seconds counter. Playwright with 3 contexts: drift < 0.3 s after play, pause and seek; a late joiner syncs in < 2 s; offline and back recovers alone.
- Real YouTube cannot stream from this sandbox; the owner checks it on `hessanu-preview`.
- `src/*.js` stays ES5 (`npx acorn --ecma5 --silent`).

## Never
- Never deploy to `hessanu` or `hessanu-preview` without the owner's explicit permission for that deploy; never publish `admin.html`.
- Never keep uploaded media after the room closes, and never put media or transcripts in any external service other than the agreed ones.
- Never add health claims to generated study text without the label «من كلام المحاضر، راجعه».
