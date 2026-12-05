# Visual design principles

- **Hierarchy first:** one dominant element per view (usually the number or action the task is about). Size and weight before color.
- **Spacing scale:** use the product's existing scale (in Zenha the `--hx-*` / theme tokens); group with space before borders.
- **Typography:** in Zenha verify in code — IBM Plex Sans Arabic ('Hissa Plex') for UI text, Alexandria ('Zenha Head') for headings and big numbers. No letter-spacing on Arabic. Tabular figures for numbers that change.
- **Color is semantic:** one accent for the primary action; status colors (ok/warn/block) only for status; macro colors consistent everywhere (protein, carbs, fat).
- **Cards:** only for independent objects the user acts on. Not for every paragraph. Avoid card-in-card.
- **Borders & shadows:** minimum needed to separate; prefer spacing and background steps.
- **Icons:** one set, one stroke, one size per context; label anything ambiguous.
- **Numbers:** units always visible; the computed result sits next to the input that drives it.
- **Motion:** only to show cause → effect (a value moving, a row locking); respect prefers-reduced-motion.
- **Never copy** a company's visual identity; extract principles only.
