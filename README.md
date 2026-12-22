# Multi-Calendar Widget

**Alpha preview (0.1.0-alpha)** for Raycast on **macOS and Windows**.

See Persian (Solar Hijri / Jalali), Islamic (Lunar Hijri), and Gregorian dates at a glance. Combine up to three calendars, browse upcoming and past dates, and discover holidays with the calendar configuration that suits you.

## Widgets

Open **Manage Widgets** in Raycast and add **Multi-Calendar Widget**. Choose from six native layouts in the widget settings:

- **Status** (default) — today's date in large numeric type, with a priority-fitted line below (primary date → occasion → extra calendars) and an occasion-first hover tooltip.
- **Big Hero Day** — prominent ring-free day numbers with primary month and year always preserved below.
- **Stats Ring** — each active calendar with its year progress ring; when only one calendar is enabled, a standalone year-progress percentage card is added.
- **4-Day Tiles** — uses Raycast's large `Widget.Gauges` rings: today features a big live-ticking analog clock SVG (hands + seconds bezel sweep, no digital time), and the next three days display oversized bold day-number glyphs with primary month/year and multiline ring tooltips.
- **Multi-Calendar** — compact rows for up to three calendars with BiDi-safe numeric dates, width-aware occasion labels, and full hover tooltips on every row.
- **7-Day Week** — the current week starting from your configured first day of week, showing clean green (today) and red (holiday/weekend) indicators without yellow observance clutter.

Use **Widget Card Width** (`Compact`, `Medium`, `Wide`) to tune text budgets for the card size you place in Root Search. The widget can inherit the extension's calendar selections or override them independently. Choose English, Persian, or Arabic and set numeral style separately.

### RTL text priority & tooltips

In narrow Raycast widget cards, Persian and Arabic text can clip visually at the start if allowed to overflow. To prevent that, widget labels use Unicode BiDi isolation (`RLI`/`PDI` and `LRI`/`PDI`) together with priority-based logical fitting:

1. **Primary calendar date** (weekday / day / month) — always preserved.
2. **Primary occasion / holiday / weekend note** — shown only when it fits completely.
3. **Secondary / tertiary calendar dates** — shown only when higher-priority items also fit.

Full untruncated dates and occasion details are always placed in each item's hover `tooltip`.

## Commands

- **Show Today's Date** — view and copy dates across the selected calendars in list mode or customizable SVG card mode (with selectable Persian/Arabic card fonts).
- **View Calendar** — browse monthly cards, three-month quarters, seven-column grids, split-pane detail lists, and daily lists with holiday details.

The extension supports customizable week starts, weekends, Hijri moon-sighting offset (`-2` to `+2`), and auto, seasonal, light, and dark visual themes.

## Holidays and privacy

Calendar calculations and the bundled Iran holiday data work offline. All date formatting is anchored to the local OS calendar day encoded at UTC noon with explicit `timeZone: "UTC"` formatting so dates stay consistent across timezones.

The annual public holiday lists for Solar Hijri years 1403–1406 are included, with observance coverage varying by year. Other countries use built-in recurring holiday rules. Dates outside published annual coverage may be estimates, especially for lunar observances.

Optional online holiday sync supports Egypt (`EG`), Iraq (`IQ`), the United States (`US`), and the United Kingdom (`GB`) through [Nager.Date](https://date.nager.at/). It requests public holidays by country and year, caches the results locally, and requires no API key or account. Sync is disabled by default. See the [provider's terms of service](https://nagerholidays.com/legal/termsofservice) for usage conditions.

The source and update process for the Iranian holiday data are documented in [Iran Holiday Data](docs/IRAN_HOLIDAY_DATA.md).

## Store submission & build notes

Before submitting to the Raycast Store:

- Replace `"author": "developer"` in `package.json` with your Raycast account username.
- Replace raw captures in `screenshots/` with 3–6 clean screenshots inside `metadata/` (taken via Raycast's **Capture Window** command).
- Verify both macOS and Windows behavior if targeting `["macOS", "Windows"]`.

## Local development

Requires Raycast with Widgets support (2.16 or later) and Node.js 22+ (tested on Node 24).

```bash
npm ci
npm test
npm run lint
npm run build
npm run dev
```
