# Responsive & mobile-first

- Design the phone layout first (360–430px), then tablet (768), then desktop (≥1280). Zenha's navigation breakpoint is 900px (verify `max-width:900px` in CSS); keep the existing bottom navigation unless usability clearly demands otherwise.
- Phone: one column; the frequent action within thumb reach; tables become row cards or steppers; sticky summary of the key totals.
- Inputs: numeric keyboards (`inputmode="decimal"`), steppers for small adjustments, 44px targets, no hover-only affordances.
- Desktop: use width for side-by-side input ↔ result, not for more chrome.
- RTL: logical properties (margin-inline, inset-inline), mirrored arrows/progress, numbers and units bidi-safe; check LTR only where content is LTR.
- Verify with Playwright screenshots at 390, 768, 1280 (deviceScaleFactor 1 for self-checks, 2 for images shown to people).
