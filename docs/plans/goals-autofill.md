# Auto-fill goals from calories and protein

## Goal
In Daily goals, typing calories or protein recalculates carbs, fat, sugar and fibre live.
Hari usually knows calories and protein, so these two numbers are the only inputs needed.

## Decisions and why
- **Option B picked by Hari (2026-12-06):** live auto-fill in the goal boxes, no extra mode in Suggest for me.
- Same split as `suggestTargets` today, so both paths agree:
  - Fat 30% of kcal (WHO under 30%, IOM AMDR 20–35%).
  - Carbs = the rest after protein (4 kcal/g) and fat (9 kcal/g).
  - Sugar 10% of kcal (WHO). Fibre 14 g per 1000 kcal (US DGA).
  - Sodium stays as is. It does not depend on calories.
- **Pins:** a box you type into yourself is pinned and never auto-filled again. Pins last until the page reloads.
  - Why: auto-fill must not overwrite a number set on purpose.
  - Why session-only: nothing saves until Save goals, so an overwrite is visible and fixable. No new stored state.
- Auto-filled boxes get the existing green `.suggested` style, so the change is visible.
- If protein plus fat use more than the calories, leave carbs untouched and show a plain status line. Never fill 0 or a negative.
- High protein can push carbs under 45% of kcal. Allowed, no warning.

## Tasks
One Sonnet execution thread, one PR.

1. **Shared split helper** — `js/suggest.js`
   - Add `splitFromKcalProtein(kcal, protein)` returning `{ carbs, fat, sugar, fibre }`. Throw a plain error when carbs would go below 0.
   - `suggestTargets` calls it instead of its inline maths. Results must not change.
   - Done: `tests/suggest.test.js` passes unchanged. New cases: 1800 kcal + 120 g gives fat 60, carbs 195, sugar 45, fibre 25. 1200 kcal + 250 g throws.
2. **Live auto-fill** — `js/app.js` (goal boxes ~L745, input listener ~L1086), `index.html` `#kcal-help`
   - On input in `#t-kcal` or `#t-protein`, when both are above 0, fill every unpinned box of carbs, fat, sugar, fibre and add `.suggested`.
   - On input in carbs, fat, sugar or fibre, pin that box and drop its `.suggested`.
   - On error, show the message in a status line under the boxes. Clear it on the next valid input.
   - Then call `syncSaveTargets` so Save goals shows.
   - Add one muted line: "Carbs, fat, sugar and fibre follow calories and protein. Type in a box to set your own."
   - Done: e2e in `tests/e2e/features.spec.js`: type 1800 and 120, see 195/60/45/25 and Save visible. Type 150 in carbs, then change kcal, carbs stays 150. `tests/e2e/spacing.spec.js` passes for Settings.
3. Screenshot of Settings goals after auto-fill at 390 px into `/mnt/project-files/shots/goals-autofill/`, shown before merge.

## Do not touch
Suggest for me form and its profile logic, saved targets format, tower and Today code.

## Open questions
- Should pins persist across reloads? Default no. Revisit if Hari keeps a custom carb goal.
