# Multi-Calendar Widget

View Persian (Jalali), Islamic (Hijri), and Gregorian dates and holidays in Raycast on macOS and Windows.

## Widgets

Open **Manage Widgets** and add **Multi-Calendar Widget**. Pick one of six layouts in widget preferences:

- **Status** *(default)* — numeric date with a fitted occasion/date line below.
- **Big Hero Day** — large day numbers with full date underneath.
- **Stats Ring** — active calendars with year-progress rings.
- **4-Day Tiles** — live analog clock for today and bold day badges for the next three days.
- **Multi-Calendar** — compact rows for 1–3 calendars (with optional minimal date-only mode).
- **7-Day Week** — current week with green (today) and red (holiday/weekend) dots.

You can customize the click action (open calendar, open today, or copy without closing Raycast), card width (`Compact` / `Medium` / `Wide`), independent calendar overrides, language (`en` / `fa` / `ar`), and numeral style. Full dates and occasions appear in hover tooltips.

## Commands

- **Show Today's Date** — list or card view with quick copy formats (`/`, `-`, `.`, `DD/MM/YYYY`, `MM/DD/YYYY`, full text).
- **View Calendar** — monthly card, 3-month, 7-column grid, and list views with a `Cmd+M` / `Ctrl+M` occasions panel and theme/font options.

## Holidays & Privacy

Calendar conversions and bundled Iran public holidays (`1403–1406`) work offline; other countries use built-in recurring rules. See [Iran Holiday Data](docs/IRAN_HOLIDAY_DATA.md) for sources.

Optional online holiday sync via [Nager.Date](https://date.nager.at/) supports `EG`, `IQ`, `US`, and `GB`. It is disabled by default, requires no API key, and caches results locally. See the [terms of service](https://nagerholidays.com/legal/termsofservice).

## Development

```bash
npm ci
npm test
npm run lint
npm run dev
```
