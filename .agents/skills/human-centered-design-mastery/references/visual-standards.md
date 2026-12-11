# Visual quality standards (Phase 5)

Apply only after the structure is right. Reuse the project's existing tokens first.

## Use
- One spacing scale (e.g. 4/8/12/16/24/32/48) — no one-off values.
- A deliberate type hierarchy: at most 3–4 sizes per screen, weight and colour before size.
- Grouping by proximity and alignment before adding borders or cards.
- One accent colour for the primary action; semantic colours only for status.
- Consistent radii, borders and shadows per component family.
- Icons only when they speed recognition; never two icons for one meaning.
- Every interactive element has hover, focus-visible, active, disabled, loading states.
- Motion short (≤ 200ms), purposeful, and disabled under `prefers-reduced-motion`.

## Avoid
- Cards inside cards inside cards; decorative gradients and glass effects that lower contrast.
- Competing primary buttons on one screen.
- Repeating the same number or chart in several widgets.
- Generic template look that ignores the brand.
- Animations that delay or hide content.

## Responsive
- Design the narrowest state first; let components respond to their container
  (container queries) when they appear in panels of different widths.
- Check at least 360–390px, ~768px, ~1280px and ~1440px+.
