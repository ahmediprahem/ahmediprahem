---
name: world-class-product-design
description: Design decision-making method (not a theme, not a style gallery). Use BEFORE designing, redesigning or auditing any screen, flow, form, navigation or component — "redesign this screen", "rethink the flow", "audit the UX", "why is this hard to use", "make it simpler/faster", "new feature UI", "شكل المسار", "أعد تصميم", "راجع تجربة". Three modes: CREATE, REDESIGN, AUDIT. Teaches how to think (goals → tasks → structure → interaction → visuals) and how to critique with a scorecard.
---

# World-Class Product Design

A decision system distilled from ten practitioners (Kare, Norman, Nielsen, Cooper, Moggridge, Rams, Shneiderman, Maeda, Wroblewski, Zhuo). Principles, never their or anyone's visual identity. Details: `references/design-philosophies.md`.

## Precedence
1. The owner's instructions and the project `CLAUDE.md` override this skill (in Zenha: «Enhance, Don't Rebuild», approval gates, clinical decisions go to the owner).
2. Then this skill's priority ladder.
3. Other design skills (`ui-ux-pro-max`, `frontend-design`, `arabic-design`, `ux-writing-arabic`, `web-design-guidelines`) are tools used inside Phase D/G, not replacements for Phases A–C.

## Priority ladder (higher wins)
1. User needs and the real problem
2. Task completion and workflow efficiency
3. Clarity, usability, accessibility
4. Information architecture and cognitive simplicity
5. Interaction quality and feedback
6. Visual identity, aesthetics, emotion
7. Technical consistency and maintainability

A beautiful screen that makes users work harder has failed. A simple screen that hides needed functionality has also failed. Target: functional sophistication, visual simplicity.

## Conflict rules
Clarity > minimalism · Task efficiency > decoration · Accessibility > experimentation · Consistency > novelty · User expectations > designer taste · Product requirements > artistic taste.

## Modes
- **CREATE** — new screen/feature from requirements: A → G.
- **REDESIGN** — existing screen: A → C, present the proposal (and before/after mock if useful), then D → G **after approval when the project requires it** (Zenha does).
- **AUDIT** — A, B, F only. Do not change code unless asked. Output = findings with evidence (`file:line` or screenshot) + scorecard.
Ask only for information that materially changes the design. Do not ask permission for obvious implementation details.

## Workflow (mandatory)
**A — Understand** (never invent business logic)
- Product, users, the task this screen exists for. Read the actual code and existing components; run the screen and screenshot it. List constraints (stack, data shape, APIs, shared components).
- Verify any feature claimed by a brief exists in code before relying on it.

**B — Analyze** — answer in writing, briefly:
1. Primary goal? 2. Most frequent action? 3. Must be visible immediately? 4. Can be secondary? 5. Can be removed? 6. What errors can happen (and how to prevent them, not explain them)? 7. What happens after each interaction? 8. Shortest sensible workflow (count steps/clicks/screens now vs proposed)?

**C — Architect** — hierarchy; screen structure; navigation; one primary action per view; component tree (reuse first); states: empty, loading, success, error, disabled, locked/edited; responsive behavior (mobile designed, not shrunk). Checklist: `references/ux-audit-checklist.md`.

**D — Design** — `references/visual-design-principles.md`. Deliberate spacing scale; clear type hierarchy; semantic color; few borders/shadows/cards; no decorative gradients; no generic dashboard; icons only when they communicate; motion only when it explains a change.

**E — Implement** — reuse components; respect stack and file style; keep working behavior; no mockups replacing logic; no new dependencies without need; accessible and responsive. Shared component or core structure change → stop and get separate approval (Zenha rule).

**F — Critique** — score 1–10 with `references/design-review-scorecard.md`: usability, workflow efficiency, visual communication, information simplicity, product value. Any score < 8 → name the single biggest weakness and fix it (or state honestly why it remains). Never claim user validation that did not happen.

**G — Verify** — `references/responsive-design.md`. All states; every control; 360 / 768 / 1280 widths; RTL (and LTR if relevant); keyboard and focus; contrast; run the project's real tests and report actual results (including pre-existing failures).

## Output template (REDESIGN / AUDIT)
1. Current screen (screenshot + what it is for) 2. Phase B answers 3. Problems ranked by impact, with evidence 4. Proposed structure (and mock) 5. Keeps / changes 6. Risks and approvals needed 7. Scorecard now → expected 8. Tests to run.
