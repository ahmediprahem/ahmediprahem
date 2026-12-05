# UX audit checklist

## Nielsen's 10 heuristics (cite evidence for each failure)
1. Visibility of system status — progress, saved/unsaved, computed results visible immediately.
2. Match with the real world — the user's vocabulary and units (grams, portions, kg), real task order.
3. User control & freedom — undo, cancel, reset to default, back without data loss.
4. Consistency & standards — same control for same concept across the product.
5. Error prevention — constraints, sensible defaults, locks, confirmation only for destructive acts.
6. Recognition over recall — show options and current values; don't send users to another tab to remember a setting.
7. Flexibility & efficiency — presets for novices, direct input/shortcuts for experts.
8. Aesthetic & minimalist — no irrelevant fields (e.g., fields from another system).
9. Help users recover from errors — say what's wrong, why, and the one-click fix.
10. Help & documentation — inline, short, at the point of need.

## Workflow checks
- Count steps/screens/clicks for the most frequent task; target the shortest sensible path.
- Is the setting edited where its effect is seen? (input and result on the same screen)
- Does any step send the user out of the flow? Why?
- Are silent automatic corrections (normalization, overwrites) visible and reversible?
- Does manual work survive automatic recalculation (locks)?

## States
Empty · loading · success · error · disabled · edited/locked · offline · permission-limited.

## Accessibility
Labels for every input; focus order follows reading order (RTL); visible focus; contrast ≥ 4.5 text / 3 UI; targets ≥ 44px on touch; not color-only meaning; reduced-motion respected.
