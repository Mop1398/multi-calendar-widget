/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Calendar Script & Labels - Choose English, Persian, or Arabic for calendar month names, weekday headers, and date layout (menus stay in English). */
  "language": "en" | "fa" | "ar",
  /** Primary Numerals - Customize digits for the primary calendar, or pick Auto (Match Calendar) to give every calendar its native digits. */
  "numeralStyle": "auto" | "calendar" | "latin" | "persian" | "arabic",
  /** Visual Theme - Auto-match Raycast appearance, use Classic Seasonal Warm Cream palettes, or force Dark / Light. */
  "theme": "auto" | "classic" | "dark" | "light",
  /** Calendar Card Font - Choose the font family used for Persian/Arabic SVG calendar cards and day badges (falls back gracefully if not installed). */
  "cardFont": "vazir" | "system" | "yekan" | "nazanin" | "mitra" | "nastaliq" | "noto-arabic" | "ibm-arabic" | "tajawal" | "arabic",
  /** Primary Calendar - Main calendar shown first in widgets and as the large center number in monthly calendar cells. */
  "primaryCalendar": "persian" | "islamic" | "gregorian",
  /** Secondary Calendar - Second calendar shown in widgets and bottom-left cell corner (choose None to hide). */
  "secondaryCalendar": "gregorian" | "islamic" | "persian" | "none",
  /** Tertiary Calendar - Third calendar shown in widgets and bottom-right cell corner (choose None to hide). */
  "tertiaryCalendar": "islamic" | "gregorian" | "persian" | "none",
  /** First Day of Week - Choose which weekday starts the 7-column calendar table and Week Ribbon widget. */
  "firstDayOfWeek": "saturday" | "sunday" | "monday" | "friday",
  /** Weekend Days - Choose which days are highlighted as weekly days off across commands and widgets. */
  "weekendDays": "fri" | "thu-fri" | "fri-sat" | "sat-sun" | "sun" | "none",
  /** Hijri Moon Sighting Offset - Adjust Lunar Hijri dates by +/- days based on regional moon sighting. */
  "hijriOffset": "-2" | "-1" | "0" | "1" | "2",
  /** Holiday Calendar Country - Choose the country whose public holidays to show. Offline countries include built-in data and also support OpenWorkdays; online-only countries require a holiday download. */
  "holidayCountry": "IR" | "SA" | "EG" | "IQ" | "JO" | "AE" | "QA" | "KW" | "US" | "GB" | "AR" | "AU" | "AT" | "BE" | "BR" | "CA" | "CL" | "CN" | "CO" | "CZ" | "DK" | "FI" | "FR" | "DE" | "GR" | "HK" | "IN" | "ID" | "IE" | "IL" | "IT" | "JP" | "MX" | "NL" | "NZ" | "NO" | "PK" | "PH" | "PL" | "PT" | "SG" | "ZA" | "KR" | "ES" | "SE" | "CH" | "TW" | "TH" | "TR" | "VN" | "NONE",
  /** Online Holiday Sync - Download and cache holidays for supported country and source combinations. You can also sync manually from View Calendar. */
  "enableOnlineHolidaySync": boolean,
  /** Holiday Data Source - Automatic picks Nager where available and OpenWorkdays for all other countries. Choose Offline Built-in Data Only to disable network sync. OpenWorkdays covers all 50 countries (2024–2030; UK covers England and Wales). Nager falls back to OpenWorkdays where Nager has no data. Neither online service needs a key or account. */
  "holidayProvider": "auto" | "offline" | "openworkdays" | "nager",
  /** Default Calendar View - Remember your last active view in LocalStorage or force a fixed starting view. */
  "defaultCalendarView": "remember" | "table" | "season" | "grid" | "split" | "list",
  /** Default Today Command View - Remember your last view in Show Today's Date or force List / Cards. */
  "defaultTodayView": "remember" | "list" | "cards"
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `current-date` command */
  export type CurrentDate = ExtensionPreferences & {}
  /** Preferences accessible in the `calendar-view` command */
  export type CalendarView = ExtensionPreferences & {}
}

declare namespace Preferences {
  namespace Widgets {
    export type TodayDate = ExtensionPreferences & {
  /** Widget Face - Choose between Status, Big Hero Day, Stats Ring, 4-Day Tiles, Multi-Calendar, or 7-Day Week. */
  "widgetFace": "status" | "hero" | "stats" | "tiles" | "rows" | "week",
  /** Widget Click Action - Choose what happens when you click the widget or a date item. */
  "widgetClickAction": "calendar" | "today" | "copy",
  /** Widget Card Width - Tune text budgets for compact, medium, or wide widget cards so RTL text uses available space without clipping. */
  "widgetSize": "compact" | "medium" | "wide",
  /** Multi-Calendar Minimal Rows - Show only the 1–3 calendar date lines without right-side occasion or month accessories. */
  "widgetHideRowAccessories": boolean,
  /** Widget Numerals - Use one numeral style for all calendars or match each calendar's native digits. */
  "widgetNumeralStyle": "inherit" | "auto" | "calendar" | "latin" | "persian" | "arabic",
  /** Widget Primary Calendar - Inherit the extension primary calendar or override it just for the widget. */
  "widgetPrimaryCalendar": "inherit" | "persian" | "islamic" | "gregorian",
  /** Widget Secondary Calendar - Inherit the extension secondary calendar, override it, or hide it in the widget. */
  "widgetSecondaryCalendar": "inherit" | "gregorian" | "islamic" | "persian" | "none",
  /** Widget Tertiary Calendar - Inherit the extension tertiary calendar, override it, or hide it in the widget. */
  "widgetTertiaryCalendar": "inherit" | "islamic" | "gregorian" | "persian" | "none"
}
  }
}

declare namespace Arguments {
  /** Arguments passed to the `current-date` command */
  export type CurrentDate = {}
  /** Arguments passed to the `calendar-view` command */
  export type CalendarView = {}
}

