# UX audit checklist

Walk the main task as the user. For each item record: where (screen/step), what the
user experiences, impact (blocks / repeats work / confuses / cosmetic), verified or assumed.

## Journey and structure
- [ ] Can the user state where they are and what comes next at every step?
- [ ] Is there more than one progress indicator or navigation scheme for the same task?
- [ ] Are steps ordered the way the user thinks (inputs → decisions → result → review)?
- [ ] Does any step ask for a decision that belongs to an earlier or later step?
- [ ] Is reference material (tables, legends, help) sitting in the decision path?
- [ ] Are labels on "Next" buttons the name of the real next step?

## Repetition (map it explicitly)
- [ ] Information map: list every fact the flow shows (e.g. targets, totals, profile
      data) and every place it appears. More than one *editable* home = defect; more
      than two read-only displays = probable noise.
- [ ] Action map: list every control that triggers the same outcome (generate, save,
      next, edit). Keep one primary, at most one contextual shortcut.
- [ ] Is the user asked to enter or confirm the same input twice?
- [ ] Are empty placeholders ("—") shown before they can have values?

## Cognitive load
- [ ] One primary action per screen, visually dominant.
- [ ] Options hidden until relevant (progressive disclosure), with sensible defaults.
- [ ] Long pages: is the primary action reachable without scrolling to the end?
- [ ] Floating widgets that cover content or headings.

## Feedback and recovery
- [ ] Every action gives visible feedback; long ones show progress.
- [ ] Destructive or overwriting actions confirm or offer undo.
- [ ] Status messages never contradict the state (e.g. "OK" when nothing exists yet).
- [ ] Errors explain how to fix, next to the field.

## Mobile, accessibility, consistency
- [ ] Smallest screen first: nothing clipped, squeezed or overlapping; touch targets ≥ 44px.
- [ ] Layout responds to the container it lives in, not only the viewport.
- [ ] Keyboard reachable, visible focus, labels on inputs, contrast ≥ 4.5:1 for text.
- [ ] Colour is never the only signal.
- [ ] RTL/locale specifics respected (direction, numerals, no letter-spacing on Arabic).
