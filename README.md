# Multi-Calendar Widget

**Alpha preview (0.1.0-alpha)** for Raycast on Windows.

See Persian (Solar Hijri / Jalali), Islamic (Lunar Hijri), and Gregorian dates at a glance. Combine up to three calendars, browse upcoming and past dates, and discover holidays with the calendar configuration that suits you.

## Widgets

Open **Manage Widgets** in Raycast and add **Multi-Calendar Widget**. Choose from six layouts in the widget settings:

- **Status** (default) — today's date in large numeric type, with the weekday and month below.
- **Big Hero Day** — the selected calendars' day numbers in prominent type.
- **Stats Ring** — dates and year progress.
- **4-Day Tiles** — today and the next three days.
- **Multi-Calendar** — compact dates for up to three calendars.
- **7-Day Week** — the current week with a highlighted today indicator.

The widget can inherit the extension's calendar selections or use its own. Choose English, Persian, or Arabic and set digit style independently.

## Commands

- **Show Today's Date** — view and copy dates across the selected calendars.
- **View Calendar** — browse monthly cards, three-month quarters, seven-column grids, and daily lists with holiday details.

The extension supports customizable week starts, weekends, and light, dark, automatic, and seasonal visual themes.

## Holidays and privacy

Calendar calculations and the bundled Iran holiday data work offline. The annual public holiday lists for Solar Hijri years 1403–1406 are included, with observance coverage varying by year. Other countries use built-in recurring holiday rules. Dates outside published annual coverage may be estimates, especially for lunar observances.

Optional online holiday sync supports Egypt, Iraq, the United States, and the United Kingdom through [Nager.Date](https://date.nager.at/). It requests public holidays by country and year, caches the results locally, and requires no API key or account. Sync is disabled by default. See the [provider's terms of service](https://nagerholidays.com/legal/termsofservice) for usage conditions.

The source and update process for the Iranian holiday data are documented in [Iran Holiday Data](docs/IRAN_HOLIDAY_DATA.md).

## Alpha feedback

This early release is being refined across widget sizes, themes, calendar combinations, and holiday data. Please use the extension's **Report Bug** or **Request Feature** action in Raycast to report issues or suggest improvements. Include your selected calendar, language, widget layout, and Raycast version when relevant.

## Local development

Requires Raycast with Widgets support (2.16 or later) and a compatible Node.js version.

```bash
npm ci
npm run build
npm run lint
npm run dev
```
