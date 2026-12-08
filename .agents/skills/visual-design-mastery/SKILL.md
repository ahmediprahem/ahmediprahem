---
name: visual-design-mastery
description: Art-direction and visual design system for web interfaces — marketing sites, landing pages, SaaS, dashboards, e-commerce, creative sites and web apps. Use when asked to design, restyle, polish or "make it look professional/premium/distinctive"; when a page looks generic, template-like, flat, cluttered or inconsistent; when choosing or refining colors, typography (including Arabic/RTL), spacing, grid, composition, imagery, icons, shadows or motion; when analysing a visual reference; or when reviewing visual quality before shipping. Works inside an existing brand by default. Not for backend, data or pure copywriting work.
---

# Visual Design Mastery

**Philosophy:** make a design with character, a considered composition and an identity
people remember. Strong visual design is a *system of art-direction decisions*, not a
pretty surface. Every visual choice belongs to one coherent language; decoration that
serves nothing is removed.

Draws on (principles, never pastiche): Rams (calm, less but better), Vignelli (systems,
consistency under density), Müller-Brockmann (grids, alignment, rhythm), Rand (meaningful
simplicity, memorability), Scher (type as image, scale contrast), Carson (rule-breaking,
only when the brand is expressive), Schoger (spacing, hierarchy, component detail),
Walsh (bold art direction when it serves identity). See `references/visual-principles.md`.

## Non-negotiables

1. **Existing identity wins.** If the project has colors, fonts, logo or tone, keep them
   unless the user asks for a new identity. Refine *how* they are used (proportion,
   hierarchy, rhythm), do not swap them.
2. **Function first.** Never trade legibility, contrast (WCAG AA), performance, RTL
   correctness or existing behaviour for looks. No new libraries without need.
3. **Composition before decoration.** Fix structure, hierarchy and spacing before adding
   shadow, gradient, glass or motion.
4. **One style does not fit all.** Derive the language from this project's personality;
   never reuse a house style across projects.
5. **No production deploy/push without explicit permission.** Work locally or in preview.

## Workflow (follow in order; scale effort to the task)

1. **Visual analysis** — read the real code/screens first. Record: audience, content
   type, brand personality, current palette & tokens, fonts, components, imagery,
   consistency level, strengths, weaknesses. Screenshot at desktop and mobile.
2. **Art direction** — write a 5–8 line brief: personality (calm↔bold, practical↔luxury,
   technical↔creative, formal↔youthful), intended feeling, color direction, type system,
   composition type, imagery style, backgrounds, boldness level, use of space, motion.
   → `references/art-direction.md`
3. **References** — if the user gave references, extract principles (composition, color
   ratios, type pairing, spacing, text/image relations, motion), never copy layouts.
4. **Visual system** — tokens for color roles, type scale, spacing scale, grid, radii,
   borders/shadows (elevation levels), icon style, motion. Reuse existing tokens.
   → `references/color-systems.md`, `references/typography-guide.md`
5. **Composition** — per screen: one focal point, eye path, grouping by proximity,
   alignment to the grid, deliberate contrast, varied section rhythm.
   → `references/composition-guide.md`
6. **Implement** — smallest change in the existing CSS/components; reuse components;
   responsive by construction (container/media queries); dark mode if the project has it.
7. **Art-director review** — screenshot again, compare before/after, run
   `references/visual-quality-checklist.md`, fix anything that looks accidental.

## Decision test (ask before any significant visual element)

Does it serve the personality? Add real value? Strengthen hierarchy? Match the rest?
Is there a more professional way? Does it look intended? Will it scale to every page?
Does it keep the UI clear and usable? — If it is only decoration, rethink or delete it.

## Anti-generic rules

Avoid by default: cards around every section; the same gradient on every project; heavy
shadows; decorative icons with no meaning; huge headings with no purpose; identical
section layouts; random blobs; excessive glassmorphism; motion that adds nothing; stock
imagery that does not serve identity; every element at equal visual weight.

## Arabic / RTL

Use professional Arabic faces that suit the personality; larger x-height means body
≥ 15–16px and line-height 1.6–1.9; avoid letter-spacing on Arabic; mirror direction-aware
icons; balance Latin/Arabic sizes when mixed; numerals consistent per context.

## Output when asked to improve a project

1) Short diagnosis (strengths, top visual weaknesses, with screenshots). 2) Art-direction
brief. 3) Implemented changes, each tied to a principle. 4) Before/after screenshots.
5) What was intentionally kept (identity) and what needs owner approval.

## Reference files (load when needed)

- `references/visual-principles.md` — the eight principles + designer lessons.
- `references/art-direction.md` — personality axes, brief template, reference analysis.
- `references/color-systems.md` — roles, ratios, state colors, dark mode, contrast.
- `references/typography-guide.md` — scales, pairing, Arabic/RTL, numerals.
- `references/composition-guide.md` — grids, focal point, rhythm, balance, spacing.
- `references/visual-quality-checklist.md` — final art-director review.
