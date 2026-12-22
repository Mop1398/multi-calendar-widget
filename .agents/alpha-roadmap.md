# Alpha Release Roadmap (Raycast Store Ready)

This roadmap tracks the remaining steps to take **Multi-Calendar Widget** to an Alpha / Raycast Store-ready release.

## 1. Replace Extension Icon (`assets/command-icon.png`)

- [ ] Design and replace the placeholder icon with a clean **512×512 PNG** icon.
- [ ] Verify high contrast and legibility on both Light and Dark Raycast themes with minimal/no small text.
- [ ] Follow Raycast Store Icon Guidelines and validate with `npm run lint` (`validate extension icons`).

## 2. Capture Official Raycast Store Screenshots (`metadata/`)

- [ ] Use Raycast's built-in **Capture Window** action (2000×1250 PNG) to capture 3–6 clean screenshots showcasing:
  - Root Search widgets (Status, 4-Day Tiles with live analog clock, Multi-Calendar Rows)
  - Monthly Card (`View Calendar`)
  - 7-Column Grid
  - `Ctrl+M` / `Cmd+M` Occasions Side Panel
  - `Show Today's Date` Cards view
- [ ] Place final screenshots in `metadata/` and remove or archive the raw dev screenshots in `screenshots/`.

## 3. Finalize README & Options Documentation (`README.md`, `CHANGELOG.md`)

- [ ] Document all commands, 6 widget faces, and preferences/options clearly:
  - Language (`en`, `fa`, `ar`), `Auto (Match Calendar)` numerals, and Card Fonts (`Vazirmatn / IRANSans`, `Noto Sans Arabic`, `IBM Plex Sans Arabic`, `Tajawal`, classic Persian fonts, system fallback)
  - Visual Themes (`Auto`, `Classic Seasonal`, `Light`, `Dark`)
  - `Widget Click Action` (`View Calendar`, `Show Today's Date`, `Copy Date / Line`), `Widget Card Width`, and `Multi-Calendar Minimal Rows`
  - Holiday Countries, offline data coverage, optional online sync, and macOS/Windows keyboard shortcuts
- [ ] Remove or clean up archived/unused files (e.g., review unused `src/date-converter.tsx`) and update `CHANGELOG.md` for the Alpha / initial release.

## 4. Add Configurable Copy Date Divider Preference (`-`, `/`, `.`, etc.)

- [ ] Add an extension preference (e.g., `copyDateSeparator` dropdown/custom option) allowing users to choose their default numeric date separator (`/`، `-`، `.`، or custom character).
- [ ] Apply the selected separator automatically to primary copy actions (including widget click-to-copy and numeric copy across commands), in addition to the existing `Copy Formats` submenu.
- [ ] Add unit tests in `tests/core.test.mjs` covering separator sanitization and formatted copy outputs.

## 5. Set Developer ID & Publish Build to Raycast (`package.json`)

- [ ] Replace `"author": "developer"` in `package.json` with the real Raycast Store username/handle.
- [ ] Run full pre-ship verification: `npm test`, `npm run lint`, `npm run build`, macOS + Windows smoke tests, and NVDA/keyboard accessibility review.
- [ ] Commit the clean release state and submit/publish the build to Raycast (`npm run publish` / Store PR).
