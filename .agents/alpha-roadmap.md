# Multi-Calendar Widget Roadmap

Single source of truth for **Mandatory v1 Store Release** items and **Post-Release Updates (v1.1+)**.

---

## Key features

- **Show Today's Date** displays dates and holidays for up to three calendars, with a card and copy actions for each active calendar.
- **View Calendar** offers five layouts for browsing dates, holidays, and occasions. These include monthly cards, a three-month seasonal overview, a seven-column grid, a split-pane day list, and a day list.
- **Multi-Calendar Widget** has six faces for different Raycast Root Search widths, including a seven-day view. Its click action can copy the date or open either command.
- Commands and widgets can show one to three calendars, with a primary calendar and optional secondary and tertiary calendars. Preferences include numeral styles, widget numeral overrides, weekend days, a Hijri moon-sighting offset, and a holiday country. Holiday coverage varies by country and year.
- Calendar cards support font and theme preferences, including preset colors and a theme that changes with the seasons.

---

## Part 1 — Mandatory for v1 Store Release (الزامی برای انتشار اول در Raycast Store)

1. **Extension Icon (`assets/command-icon.png`)**
   - [x] Finalize custom **512×512 PNG** icon (transparent background installed in `assets/command-icon.png`).
   - [x] Validate via `npm run lint` (`validate extension icons`).
2. **Store-Ready Docs & Repo Cleanup (`README.md`, `CHANGELOG.md`, `docs/`)**
   - [x] Tighten `README.md` (widget-focused, concise, privacy/ToS disclosed for `Nager.Date` and `docs/IRAN_HOLIDAY_DATA.md`).
   - [x] Tighten `CHANGELOG.md` under `## [Initial Release] - {PR_MERGE_DATE}`.
   - [x] Remove unused `src/date-converter.tsx` (preserved in git history at commit `272f08f`) and stray root `stream-*.log` files.
   - [x] Consolidate roadmaps into this single file and remove duplicate `docs/ROADMAP_AND_BACKLOG.md`.
   - [x] Sync `docs/EARLY_RELEASE_ARCHITECTURE.md` with the current widget and command implementation.
   - [ ] Publish from a clean `release` branch without `.agents/` (confirmed `@raycast/api`'s `copyDir` does not auto-exclude `.agents/`).
3. **Official Store Screenshots (`metadata/`)**
   - [x] Capture 3–6 crisp screenshots using Raycast's built-in **Capture Window** action (2000×1250 PNG) and place them inside `metadata/` (6 screenshots `multi-calendar-widget-1.png` through `multi-calendar-widget-6.png` verified).
   - [x] Remove raw development captures in `screenshots/` once `metadata/` is complete.
4. **Developer Handle & Publish (`package.json`)**
   - [x] Create/check your Raycast handle (username) at `raycast.com` (Profile settings) and replace `"author": "developer"` in `package.json` (`"Mammad"`, live-validated by `ray lint`).
   - [x] Run final verification: `npm test`, `npm run lint`, `npm run build` (metadata, icon, author, tests, ESLint, Prettier all green).
   - [ ] Authenticate with `npx ray login` and run `npm run publish` from the clean `release` branch (opens a Draft PR on `raycast/extensions`).

---

## Part 2 — Post-Release Updates (آپدیت‌های پس از انتشار — v1.1+)

Prioritize these updates based on adoption and user feedback.

- [ ] **Configurable Copy Format & Numerals (v1.1):**
  - **`Default Copy Format`:** `Auto (Calendar Default)` *(default — inherits `YYYY/MM/DD` for Persian/Hijri and `YYYY-MM-DD` for Gregorian)* or explicit override (`YYYY/MM/DD`, `YYYY-MM-DD`, `YYYY.MM.DD`, `DD/MM/YYYY`, `MM/DD/YYYY`, `Full Text`), while keeping the `Copy Formats...` submenu intact.
  - **`Copy Numerals`:** Single unified dropdown (`Match Display` default, `Match Each Calendar`, `Latin (0-9)`, `Persian (۰-۹)`, `Eastern Arabic (٠-٩)`) instead of 3 separate per-calendar dropdowns.
  - Cover the new formatting and numeral combinations with unit tests in `tests/core.test.mjs`.
- [ ] **Expandable Occasions Chip & Panel:** Revisit the chevron chip below Monthly / 3-Month cards (see `.agents/furtherSuggestions.md` for the SVG `direction="rtl"` + `text-anchor="start"` note).
- [ ] **Date Converter Revival:** Re-introduce `date-converter.tsx` (available in git commit `272f08f`) with three-way Jalali/Hijri/Gregorian input and quick-parse UX.
- [ ] **Holiday countries and sync sources**
  - Default new installs to **System Region** for the holiday country and use the OS calendar preference for the primary calendar when the extension supports it. If the region or calendar cannot be resolved, offer a manual choice with a searchable country list. Preserve existing explicit choices, let users override either setting independently, and keep the calendar and holidays independent of display language.
  - Start with **Auto** (bundled official records where available, then Nager.Holidays v4 for supported countries and verified OpenWorkdays coverage for gaps) and **Offline**. Add explicit Nager and OpenWorkdays overrides once the automatic behavior is validated. Both public sources can be used without end-user accounts.
  - Fetch only the selected country and Gregorian years covered by the view, then cache by source, country, and year. Preserve the last successful data on network failure, deduplicate holidays, and distinguish estimated lunar dates from official announcements.
  - Add manual `.ics` import as a separate step. Start with all-day events, a preview, and a removable import. Agree on country assignment and deduplication before adding recurring or timed events. Imported holidays should also work offline and for countries without an online provider.
  - Apply holiday overlays by absolute date across the calendar views and widgets, including when a holiday's originating calendar is hidden or unavailable as a display option.
  - Provider references. [Nager.Holidays v4](https://nagerholidays.com/api) · [OpenWorkdays API](https://openworkdays.com/api/) · [OpenWorkdays methodology](https://openworkdays.com/methodology/)
- [ ] **Hebrew, Chinese, and Indian calendar systems**
  - Make each available in any of the existing three calendar slots, including as the primary calendar. Apply the selection to commands, widget faces, and date-copy actions.
  - Specify the Indian calendar variant explicitly before implementation. Validate platform locale support, leap months in the Hebrew and Chinese calendars, month and year navigation, and date conversions across Windows and macOS before enabling the new options.
- [ ] **Local Day Memos and Custom Holidays:** Let users add, edit, and remove notes on an individual day. Store notes, personal occasions, birthdays, and team holidays locally in `LocalStorage` and show them alongside holidays in the day's events.
- [ ] **Menu-Bar & Countdown Command (`mode: "menu-bar"`):** Show today's date or countdowns (e.g., Nowruz / Ramadan) in the OS menu bar / tray.

---

## Release & Windows EOL Workflow

- **Windows EOL setup (run once on any new Windows clone):**
  ```powershell
  git config --local core.autocrlf false
  git config --local core.eol lf
  ```
  `.gitattributes` lives on `develop` only (`* text=auto eol=lf`, binary rules for `.png`/`.jpg`) so fresh clones keep LF without adding extra files to Store PRs.
- **Branch layout & sync workflow:**
  - `develop` holds repo-only files (`.agents/`, `tests/`, `docs/`, `LICENSE`, `.gitattributes`, and the `"test"` script in `package.json`).
  - Do **not** merge `develop` directly into `release`. Copy only Store files: `git checkout develop -- src/ media/` (and update Store-only `README.md` if needed).
  - Keep `main` and `release` identical by fast-forwarding `main`: `git checkout main && git merge --ff-only release && git push origin main`.
  - Before `npm run publish` on `release`, remove any stray `stream-*.log` and `dist/`, verify `git status --short` is empty, and run `npm run lint`.
