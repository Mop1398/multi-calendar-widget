# Persian & Hijri Date Suite — Raycast Extension v1.1

Multi-calendar Raycast extension built around **6 adaptive Root Search Widget faces** (`@raycast/api ^2.16.0`), **Auto / Classic Seasonal / Light / Dark** themes, **multi-country holidays + custom weekends**, and **zero-scroll calendars**.

## What's New in v1.1

1. **6 Refined Widget Faces** (`src/widgets/today-date.tsx`)
   - `rows`: Clean text-only 1–3 lines (no icons, no calendar-type clutter)
   - `stats`: Crisp numeric date + weekday/month (duplicate day bug fixed)
   - `tiles`: Custom base64 SVG 4-day strip with accent Today fill & red holiday borders
   - `status`: BiDi-safe single-glance status with holiday suffix
   - `hero`: Big Hero Day SVG card with month progress bar
   - `week`: 7-Day Week Ribbon SVG starting from `firstDayOfWeek`
   - Independent widget calendar overrides (default `inherit`)
2. **English-Default Trilingual Localization & Decoupled Numerals**
   - `language` is the topmost preference (`en` default, `fa`, `ar`).
   - `numeralStyle` applies to the primary calendar while secondary/tertiary follow local language defaults.
3. **4 Themes & Zero-Clipping Calendars**
   - `auto` (matches Raycast `environment.appearance`), `classic` (Seasonal Warm Cream: Spring green, Summer amber, Autumn terracotta, Winter sky blue), `dark`, `light`.
   - Fixed Monthly Card SVG right-edge clipping and added a bottom holiday caption strip.
   - New **Split-Pane Day List** (`List isShowingDetail`) for live keyboard-navigable holiday details.
4. **Multi-Country Holidays & Custom Weekends**
   - Offline native-language dataset for `IR`, `SA`, `EG`, `IQ`, `JO`, `AE`, `QA`, `KW`, `US`, `GB`, `NONE`.
   - Optional keyless **Nager.Date API v3** sync cached in `LocalStorage` for supported countries (`EG`, `US`, `GB`).
5. **Dual View Persistence**
   - Both `current-date` and `calendar-view` support automatic `LocalStorage` memory or explicit Preferences overrides.

> **Note:** `date-converter.tsx` remains marked **Soon** and omitted from active `commands` in `package.json`.

## Quick Start

```bash
npm install
npm run lint
npm run dev
```
