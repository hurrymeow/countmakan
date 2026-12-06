# One photo button

## Goal
Merge the Camera and Upload buttons on the add card into a single Photo button. Tapping it shows two choices: Take photo and Choose from gallery. The card goes from three buttons to two (Photo, Type).

## Decisions and why
- **Option C, an in-app menu (Hari, 2026-12-06).** The two choices appear only after tapping Photo. Hari chose it over the split button (D) for a cleaner single button, and accepts the extra tap.
- **Don't rely on the OS chooser.** On Android 14+, Chrome opens the Photo Picker for `accept="image/*"`, and the Photo Picker has no camera option. So the app has to offer the camera itself.
- **Keep both existing inputs.** `#camera` (`capture="environment"`) and `#upload` stay as they are. The menu items are `<label>`s wrapping them, so the tap is a real user gesture on iOS and Android. Tests that call `setInputFiles('#upload')` keep working.
- **Show the menu inline under the buttons, not as a popover.** This matches the preview, needs no positioning code and has no overlay to dismiss.
- **`#hero` stays on the Photo button.** Specs that check `#hero` visibility don't change.

## Tasks

### 1. Markup and styles
Files: `index.html` (the `#add` card), `css/app.css`.
- Replace the Camera and Upload labels with `<button type="button" class="btn hero" id="hero" aria-expanded="false" aria-controls="photo-menu">` using the camera icon and the label "Photo".
- Add `<div id="photo-menu" class="photo-menu" hidden>` after `.actions` and before `#favs`. It holds two `label.btn` rows:
  - "Take photo" (camera icon) wrapping `#camera`.
  - "Choose from gallery" (picture icon) wrapping `#upload`.
- CSS: `.photo-menu` is a column with `gap: var(--s-2)` and `margin-top: var(--s-2)`. Rows are left-aligned, `min-height: var(--row-h)`, icon 22px. Reuse the `.actions svg` stroke rules. Use existing tokens only.
- Done-check: at 390px the card shows Photo (hero, wide) and Type side by side, as in `shots/one-photo-button/options-390.png` option C. The menu is hidden by default.

### 2. Wiring
File: `js/app.js` (near line 1080).
- Tapping `#hero` toggles `#photo-menu` and sets `aria-expanded` to match.
- Close the menu when: a file is chosen (in `onPhoto` or on `change`), Type is tapped, Escape is pressed, or the tap lands outside `#add`.
- Keep `onPhoto` bound to `#camera`, `#upload` and `#replace` unchanged.
- Done-check: tap Photo and the menu shows. Tap Photo again and it hides. Choosing a file goes to the existing photo flow, and the menu is closed when the user returns to the add step.

### 3. Tests
Files: `tests/e2e/app.spec.js` (or `features.spec.js`), plus `layout.spec.js` / `spacing.spec.js` if they assert the add-card button count or widths.
- New spec: the menu is hidden, `#hero` click shows it with `aria-expanded="true"`, a second click hides it, and Escape hides it.
- Update any assertion that expects three buttons in `.actions`.
- Done-check: typecheck, unit tests and the touched specs pass.

## Do not touch
- The `#replace` input on the editor.
- `onPhoto`, the photo resize, and the AI estimate path.
- The Type button's behaviour and the manual-entry work (`docs/plans/manual-entry.md`).
- Favourite chips and the welcome copy. The welcome copy still says "Snap it before you eat", which still fits.

## Open questions
- Should the menu remember the last choice and list it first? Default: no, keep the fixed order.
- If the extra tap on the camera path feels slow in daily use, the split button (option D) is the fallback. The preview of D is in the same screenshot.
