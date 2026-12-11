---
name: human-centered-design-mastery
description: Human-centered UX/UI workflow for websites, dashboards, SaaS products, landing pages and web apps. Use when asked to review, audit, simplify, redesign or improve a screen, flow or user journey; when users feel confused, distracted or repeat steps; when reducing cognitive load, removing duplicate actions or controls, fixing visual hierarchy, spacing, responsiveness or accessibility; or before implementing any significant UI change. Not for pure backend, data or infrastructure work.
---

# Human-Centered Design Mastery

**Philosophy:** Understand the human, simplify the experience, and master the details.
The interface adapts to how people think and work, never the other way round. Every
design decision must serve at least one purpose: usability, lower cognitive load,
clearer information, goal completion, trust, accessibility, identity, or delight that
costs no function. A decision that serves none is removed.

Rooted in Norman (mental models, feedback, affordances), Nielsen (heuristics, error
recovery), Krug (don't make me think, scanning), Wroblewski (mobile first), Garrett
(strategy → scope → structure → skeleton → surface), Schoger (hierarchy through
spacing, weight and contrast), Rams (less, but better).

## The seven principles (how they change what you do)

1. **Human before interface.** Name the user, their goal and the task they are in the
   middle of before touching any pixel. No random colour, font or layout changes.
2. **Clarity before visual complexity.** At every moment the user knows where they are,
   what they are looking at, and the one next action.
3. **Simplicity before complexity.** Remove redundant steps, duplicate controls and
   repeated information. Purposeful simplicity, never removal of useful function.
4. **Visual design serves function.** Type, spacing, contrast, colour and motion exist
   to guide attention to what matters now.
5. **Mobile first.** Judge the smallest screen first, then enhance upward.
6. **Design for real behaviour.** People scan, skip, misclick and forget. Give sensible
   defaults, visible feedback, undo, and errors that say how to fix the problem.
7. **Test, learn, improve.** Verify with real checks. Label every finding as
   *verified* (seen, measured, tested) or *assumed*.

## Workflow (follow in order; do not skip to Phase 4)

**Phase 1 — Understand.** Read the project before changing it: purpose, users, primary
goals, navigation, existing design system, framework, reusable components, brand.
Read the project's own rules (CLAUDE.md, contributing docs) — they override this skill.
The current structure and identity are the starting point.

**Phase 2 — Audit the journey, not the screen.** Walk the main task end to end as the
user, in the real running product when possible (screenshots at mobile and desktop).
Use [references/audit-checklist.md](references/audit-checklist.md). In particular map
**every place each piece of information is shown or entered** and every action that
does the same thing — repetition is the most common hidden cost. Rank problems by
user impact: blocked or wrong outcome > repeated work > confusion > visual polish.

**Phase 3 — Direction.** Decide the one primary action per step, the information
hierarchy, the layout and responsive strategy, and reuse the existing typography,
spacing, colour and components. No new fonts, colours, icons or effects without a
user problem they solve.

**Phase 4 — Improve the experience.** Fix structure before surface: merge steps that
belong to one decision, give each fact one home, collapse duplicate actions into one,
move reference material out of the decision path. Improve existing components rather
than adding replacements. No new features unless they solve an identified problem or
the owner asked.

**Phase 5 — Refine details.** Only after the structure is right: type scale, spacing,
alignment, contrast, states, motion. See
[references/visual-standards.md](references/visual-standards.md).

**Phase 6 — Validate.** Re-walk the main journeys, check mobile/tablet/desktop,
keyboard and focus, empty/loading/success/error states, run the project's tests, fix
regressions. Show before/after evidence. Never claim something was tested if it was not.

## Decision framework (ask before every significant change)

1. Does it help the user accomplish a goal?
2. Is it understandable without explanation?
3. Does it reduce cognitive load?
4. Is it consistent with the existing product?
5. Is there a simpler solution?
6. Does it work on mobile?
7. Is the gain worth the added complexity?

## Execution rules

- Inspect first, then plan, then execute; ask only when a requirement is genuinely
  ambiguous or a change could cause real damage.
- Preserve existing functionality, data, APIs and brand identity.
- Work in stages small enough to review; each stage ships with before/after evidence.
- Never deploy, publish or push to production without explicit authorisation.
- Do not impose one visual style on every project: same philosophy, local visual language.

**Final standard:** the user feels the product understands what they need, guides them
naturally, and never makes them work harder than necessary.
