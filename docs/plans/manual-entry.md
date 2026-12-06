# Quick manual meal entry (no AI)

Brainstorm: thread "Add quick manual meal entry" (2026-12-06). Hari picked B.

## Goal
- Log a meal by typing its name and calories, with no AI call.
- Save it as a favourite in the same step, so next time it is a chip tap.

## Decisions and why
- **B, a quick form, not search-as-you-type (C).** Hari logs repeats through favourites already. A form covers the new meals. C is deferred, not dropped.
- **Entry point is the Type step.** "Enter it myself" sits under "Count calories" on the compose step when there is no photo. Text already typed carries over as the meal name. The add card keeps its three buttons, so the hero layout and its specs don't move.
- **Calories are the only required number.** Protein, carbs and fat are optional and start blank. Blank saves as 0, the same as `normalizeItem` does today.
- **"Save as a favourite" tick, default off.** Ticking it saves the favourite with the meal. Off by default so one-off meals don't flood the chip row.
- **One food per quick entry.** Need more foods or sugar, fibre and sodium? "More detail" hands the draft to the existing editor.
- **Save goes through the editor's save path.** Export `saveDraft` from `js/editor.js` (or split out a `saveEntry`) so Google Health sync, toast, tower and History all behave as for any meal. Only `source` differs: `'manual'`.
- **Favourite chips are unchanged.** A tap still opens the editor with the meal, then Save. That is two taps, with no AI.
- **Execution:** one Sonnet thread, one PR. It needs reading `app.js` sheet steps to wire a new step.

## Tasks

### T1. Quick entry step (Sonnet, one PR)
Files: `index.html` (new `#quick` card inside `#sheet`, button `#enter-myself` on `#compose`), `js/app.js` (`SHEET_STEPS`, `showStep` id list, `openCompose` shows the button only without a photo, wiring), `js/quick.js` (new: `quickEntry({ name, kcal, protein, carbs, fat }, now)` returns a draft), `js/editor.js` (export the save path), `css/app.css` (reuse `.item-macros`, `label`, `.btn` styles; new rules only if needed), `tests/quick.test.js` (new), `tests/e2e/features.spec.js`.
- Sheet title for the step: "Enter it yourself".
- Fields: "What did you eat?" (text, required), "Calories" (`inputmode="numeric"`, required, > 0), then "Protein g", "Carbs g", "Fat g" in one `.item-macros` row.
- Buttons: "Save meal" (primary), "More detail" (opens the editor with the draft, `isNew: true`), "Cancel" (back to the add step).
- Tick: "Save as a favourite". On save, add `favFromEntry(entry, uid())` to the front of favourites and store its id as `favId` on the entry.
- Errors in a `.form-error` with `role="alert"`: "Please type what you ate." and "Please enter the calories."
- Do not touch: the AI estimate path, the add card buttons, favourite chip behaviour, the tower.
- Done-check:
  - Unit: `quickEntry` builds one item with `confidence: 1`, `source: 'manual'`, blank macros as 0, and rejects empty name or kcal ≤ 0.
  - E2E: Type → type "Kaya toast" → Enter it myself → name prefilled → Calories 420 → tick favourite → Save. The meal shows in Today with 420, a "Kaya toast" chip appears, and no request reaches a provider route.
  - E2E: "More detail" opens the editor with the same name and calories.
  - Typecheck, lint, unit tests and touched specs pass. Screenshot of the step at 390 px in the PR.

## Open questions
- Should "Enter it myself" also get a spot on the add card, if Hari finds two taps to reach it too many? Decide after using it.
- Revisit C (search favourites, past meals and the 45-dish hawker table while typing) once the favourites list grows past what the chip row shows comfortably.
