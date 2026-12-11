# Color systems

## Roles
primary (brand, main actions) · secondary · accents (sparingly) · neutrals (text, lines,
surfaces; 8–10 steps) · semantic states (success, warning, danger, info) · data colors
(only for charts, distinguishable, color-blind safe) · surfaces (bg, raised, sunken).

## Rules
- Use roles in ratios (≈60–70% neutrals/surfaces, 20–30% primary family, ≤10% accent).
- Build tints/shades of each hue; tint backgrounds of the same hue for status chips.
- One primary action color per screen; destructive actions use danger only.
- Text contrast ≥ 4.5:1 (body) / 3:1 (large, UI parts); never encode meaning by color
  alone — add icon or text.
- Avoid pure black text on pure white for long reading; use a deep neutral.
- Status: a soft tinted background + a strong left/right (RTL) rule or icon reads better
  than a saturated block.
- Dark mode: re-derive (lower saturation, lighter tints for text), don't invert.
- Don't add new hues when an existing tint solves it.
