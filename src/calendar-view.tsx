import {
  List,
  Grid,
  Detail,
  ActionPanel,
  Action,
  Icon,
  Color,
  LocalStorage,
  environment,
  showToast,
  Toast,
  Clipboard,
  getPreferenceValues,
  openExtensionPreferences,
} from "@raycast/api";
import { useState, useMemo, useEffect } from "react";
import {
  AppLanguage,
  AppTheme,
  CalendarSlot,
  CalendarSystem,
  CountryCode,
  FirstDayOfWeek,
  HolidayEvent,
  MultiCalendarCell,
  MultiCalendarMonthData,
  NumeralStyle,
  ResolvedTheme,
  WeekendPreset,
  escapeXml,
  formatDigitsWithStyle,
  generateMultiCalendarMonth,
  getCalendarMonthBounds,
  getCalendarLabel,
  getSeasonInfo,
  getUiStrings,
  isWeekendJsDay,
  resolveEffectiveTheme,
  resolvePrimaryYearMonth,
  toSvgDataUri,
} from "./utils/date";
import {
  holidayYearsForWindow,
  rollingHolidayYears,
  supportsHolidaySync,
  syncHolidayYears,
  useHolidaySync,
} from "./utils/holiday-cache";

type CalendarViewMode = "table" | "season" | "grid" | "split" | "list";
type CalendarViewPref = "remember" | CalendarViewMode;

const CALENDAR_VIEW_STORAGE_KEY = "calendar-command-view-mode-v1";

interface Preferences {
  language?: AppLanguage;
  numeralStyle?: NumeralStyle;
  theme?: AppTheme;
  primaryCalendar?: CalendarSystem;
  secondaryCalendar?: CalendarSlot;
  tertiaryCalendar?: CalendarSlot;
  firstDayOfWeek?: FirstDayOfWeek;
  weekendDays?: WeekendPreset;
  hijriOffset?: string;
  holidayCountry?: CountryCode;
  enableOnlineHolidaySync?: boolean;
  defaultCalendarView?: CalendarViewPref;
}

function arrangeWeeksForDisplay(
  cells: MultiCalendarCell[],
  isRtl: boolean,
): MultiCalendarCell[] {
  const ordered: MultiCalendarCell[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    const row = cells.slice(i, i + 7);
    ordered.push(...(isRtl ? [...row].reverse() : row));
  }
  return ordered;
}

function monthEventLines(month: MultiCalendarMonthData, compact: boolean) {
  const grouped = new Map<
    string,
    { title: string; isHoliday: boolean; days: number[] }
  >();
  for (const day of month.days) {
    for (const event of day.holidays) {
      const key = `${event.isHoliday}:${event.title}`;
      const group = grouped.get(key) ?? {
        title: event.title,
        isHoliday: event.isHoliday,
        days: [],
      };
      if (!group.days.includes(day.primaryDay)) group.days.push(day.primaryDay);
      grouped.set(key, group);
    }
  }
  const digits = (day: number) =>
    formatDigitsWithStyle(day, month.numeralStyle, month.language);
  const entries = [...grouped.values()].map(({ title, isHoliday, days }) => {
    const consecutive = days.every((day, index) => day === days[0] + index);
    const dates =
      days.length > 1 && consecutive
        ? `${digits(days[0])}–${digits(days[days.length - 1])}`
        : days.map(digits).join("،");
    const full = `${dates} ${title}`;
    return {
      text: full.length > 64 ? `${full.slice(0, 63)}…` : full,
      isHoliday,
    };
  });
  type Entry = (typeof entries)[number];
  const wrap = (items: Entry[]): Entry[][] => {
    const lines: Entry[][] = [];
    let line: Entry[] = [];
    let width = 0;
    for (const entry of items) {
      if (line.length && width + entry.text.length + 3 > 78) {
        lines.push(line);
        line = [];
        width = 0;
      }
      line.push(entry);
      width += entry.text.length + 3;
    }
    if (line.length) lines.push(line);
    return lines;
  };
  const holidayLines = wrap(entries.filter((entry) => entry.isHoliday));
  const observanceLines = wrap(entries.filter((entry) => !entry.isHoliday));
  const visibleObservances = observanceLines.slice(0, compact ? 1 : 2);
  const hiddenCount = observanceLines
    .slice(visibleObservances.length)
    .flat().length;
  if (hiddenCount) {
    const more =
      month.language === "fa"
        ? "مناسبت دیگر"
        : month.language === "ar"
          ? "مناسبات أخرى"
          : "more events";
    visibleObservances.push([
      { text: `+${digits(hiddenCount)} ${more}`, isHoliday: false },
    ]);
  }
  // Every official holiday gets space; additional observances remain available in the day grid/list.
  return [...holidayLines, ...visibleObservances];
}

function buildMultiCalendarCardSvg(
  monthData: MultiCalendarMonthData,
  resolvedTheme: ResolvedTheme,
  weekendDays: WeekendPreset,
  compact: boolean,
  isActiveQuarterMonth = false,
): string {
  const isClassic = resolvedTheme === "classic";
  const isLight = resolvedTheme === "light" || isClassic;
  const isRtl = monthData.isRtl;
  const headers = isRtl
    ? [...monthData.weekdayHeaders].reverse()
    : monthData.weekdayHeaders;
  const cells = arrangeWeeksForDisplay(monthData.gridCells, isRtl);
  const rows = Math.ceil(cells.length / 7);
  const sp = monthData.seasonPalette;

  // Compact width (604px) prevents Friday edge clipping even when Raycast Actions/Sidebar opens
  const padX = 14;
  const colW = 78;
  const colGap = 5;
  const gridW = colW * 7 + colGap * 6; // 576px
  const totalW = gridW + padX * 2; // 604px

  const topCardY = 2;
  const headerAreaH = compact ? 46 : 48;
  const weekBarY = topCardY + headerAreaH;
  const weekBarH = compact ? 24 : 26;
  const gridStartY = weekBarY + weekBarH + 5;
  const rowGap = compact ? 3.5 : rows >= 6 ? 3 : 4;
  const rowH = compact ? 34 : rows >= 6 ? 32 : 39;
  const gridH = rows * (rowH + rowGap) - rowGap;
  const eventLines = monthEventLines(monthData, compact);
  const footerH = eventLines.length ? eventLines.length * 15 + 10 : 0;
  const totalH = gridStartY + gridH + footerH + (compact ? 8 : 10);

  const surfaceBg = isClassic ? sp.cardBg : isLight ? "#fcfbf7" : "#12151f";
  const cardBorder = isActiveQuarterMonth
    ? "#f59e0b"
    : isClassic
      ? sp.cardBorder
      : isLight
        ? "#e5dfd3"
        : "#283044";
  const cardBorderW = isActiveQuarterMonth ? "2" : "1.5";
  const titleColor = isClassic ? sp.titleText : isLight ? "#18181b" : "#f8fafc";
  const subColor = isClassic ? sp.subText : isLight ? "#52525b" : "#94a3b8";
  const weekBarBg = isClassic ? sp.headerBg : isLight ? "#1e293b" : "#3730a3";
  const weekBarText = "#ffffff";
  const weekBarWeekendText = "#fecaca";

  const spanParts = [monthData.secondarySpan, monthData.tertiarySpan].filter(
    Boolean,
  );
  const spanLine = spanParts.join("  •  ");
  const daysWord =
    monthData.language === "en"
      ? "days"
      : monthData.language === "ar"
        ? "يوماً"
        : "روز";
  const sideText = `${formatDigitsWithStyle(monthData.totalDays, monthData.numeralStyle, monthData.language)} ${daysWord}`;

  // Fixed SVG clipping bug: LTR right-edge label uses text-anchor="end" at totalW - 20
  const sideAlignX = isRtl ? 20 : totalW - 20;
  const sideAnchor = "end";
  const sideDir = isRtl ? 'direction="rtl"' : 'direction="ltr"';
  const centerX = totalW / 2;
  const titleDir = isRtl ? 'direction="rtl"' : 'direction="ltr"';

  const titleSvg = `
    <text x="${sideAlignX}" y="${topCardY + 21}" text-anchor="${sideAnchor}" ${sideDir} font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="600" fill="${subColor}">${escapeXml(sideText)}</text>
    <text x="${centerX}" y="${topCardY + 21}" text-anchor="middle" ${titleDir} font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="${compact ? 16 : 18}" font-weight="800" fill="${titleColor}">${escapeXml(`${monthData.monthName} ${monthData.yearFormatted}`)}</text>
    ${spanLine ? `<text x="${centerX}" y="${topCardY + 37}" text-anchor="middle" ${titleDir} font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="10" font-weight="600" fill="${subColor}">${escapeXml(spanLine)}</text>` : ""}
  `;

  const weekBarSvg = `
    <rect x="${padX}" y="${weekBarY}" width="${gridW}" height="${weekBarH}" rx="7" fill="${weekBarBg}"/>
    ${headers
      .map((h, colIdx) => {
        const cx = padX + colIdx * (colW + colGap) + colW / 2;
        const isOffCol = isWeekendJsDay(h.jsDay, weekendDays);
        const labelColor = isOffCol ? weekBarWeekendText : weekBarText;
        return `
          <text x="${cx}" y="${weekBarY + (compact ? 16 : 17)}" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="10" font-weight="700" fill="${labelColor}">${escapeXml(h.label)}</text>
        `;
      })
      .join("")}
  `;

  const cellsSvg = cells
    .map((c, idx) => {
      const r = Math.floor(idx / 7);
      const col = idx % 7;
      const x = padX + col * (colW + colGap);
      const y = gridStartY + r * (rowH + rowGap);

      const isCurrent = c.isCurrentMonth;
      const isOff = c.isWeekend || c.isHoliday;
      const hasNote = c.holidays.length > 0;

      let fill = isClassic ? sp.cellBg : isLight ? "#ffffff" : "#1a2030";
      let stroke = isClassic ? sp.cellBorder : isLight ? "#e6e1d6" : "#2b344c";
      let strokeW = "1";
      let dayColor = isClassic ? sp.cellText : isLight ? "#18181b" : "#f1f5f9";
      let miniColor = isLight ? "#64748b" : "#94a3b8";

      if (!isCurrent) {
        fill = isLight
          ? isOff
            ? "#fff5f5"
            : "#f4f2ea"
          : isOff
            ? "#23141b"
            : "#141925";
        stroke = isLight
          ? isOff
            ? "#fecdd3"
            : "#eae6dc"
          : isOff
            ? "#4c1d2a"
            : "#21283b";
        dayColor = isLight
          ? isOff
            ? "#fca5a5"
            : "#a1a1aa"
          : isOff
            ? "#9f1239"
            : "#475569";
        miniColor = dayColor;
      } else if (c.isToday) {
        fill = isClassic ? sp.todayBg : isLight ? "#ecfdf5" : "#073528";
        stroke = c.isHoliday
          ? "#ef4444"
          : isClassic
            ? sp.todayBorder
            : "#10b981";
        strokeW = "2.5";
        dayColor = isClassic ? sp.todayText : isLight ? "#047857" : "#6ee7b7";
        miniColor = isClassic ? sp.subText : isLight ? "#059669" : "#34d399";
      } else if (c.isHoliday) {
        fill = isLight ? "#fff1f1" : "#2b161e";
        stroke = isLight ? "#ef4444" : "#dc2626";
        strokeW = "1.4";
        dayColor = isLight ? "#dc2626" : "#fca5a5";
        miniColor = isLight ? "#ef4444" : "#f87171";
      } else if (c.isWeekend) {
        dayColor = isLight ? "#dc2626" : "#fca5a5";
      }

      const hasCorners = Boolean(
        c.secondaryDayFormatted || c.tertiaryDayFormatted,
      );
      const isSixRow = !compact && rows >= 6;
      const centerY =
        y + (hasCorners ? (isSixRow ? 17 : compact ? 18 : 21) : rowH / 2 + 6);
      const dayFontSize = isSixRow ? 16.5 : compact ? 17.5 : 19.5;
      const miniFontSize = isSixRow ? 9.5 : 10.5;
      const bottomY = y + rowH - (isSixRow ? 3.5 : 4.5);

      const todayDot =
        isCurrent && c.isToday
          ? `<circle cx="${x + 8}" cy="${y + 8}" r="2.6" fill="${isClassic ? sp.accentHex : "#10b981"}"/>`
          : "";
      const holDot =
        isCurrent && hasNote && !c.isToday
          ? `<circle cx="${x + colW - 8}" cy="${y + 8}" r="2.4" fill="${c.isHoliday ? "#ef4444" : "#f59e0b"}"/>`
          : "";

      return `<g>
        <rect x="${x}" y="${y}" width="${colW}" height="${rowH}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"/>
        ${todayDot}
        ${holDot}
        <text x="${x + colW / 2}" y="${centerY}" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="${dayFontSize}" font-weight="800" fill="${dayColor}">${escapeXml(c.primaryDayFormatted)}</text>
        ${c.secondaryDayFormatted ? `<text x="${x + 6}" y="${bottomY}" text-anchor="start" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="${miniFontSize}" font-weight="700" fill="${miniColor}">${escapeXml(c.secondaryDayFormatted)}</text>` : ""}
        ${c.tertiaryDayFormatted ? `<text x="${x + colW - 6}" y="${bottomY}" text-anchor="end" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="${miniFontSize}" font-weight="700" fill="${miniColor}">${escapeXml(c.tertiaryDayFormatted)}</text>` : ""}
      </g>`;
    })
    .join("");

  const footerY = gridStartY + gridH + 5;
  const footerSvg = eventLines
    .map((line, index) => {
      const spans = line
        .map(
          (entry) =>
            `<tspan fill="${entry.isHoliday ? (isLight ? "#b91c1c" : "#fca5a5") : titleColor}">${escapeXml(entry.text)}</tspan>`,
        )
        .join(`<tspan fill="${subColor}"> · </tspan>`);
      return `<text x="${centerX}" y="${footerY + 12 + index * 15}" text-anchor="middle" ${titleDir} font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="10" font-weight="600">${spans}</text>`;
    })
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
  <rect x="1" y="${topCardY}" width="${totalW - 2}" height="${totalH - topCardY - 1}" rx="16" fill="${surfaceBg}" stroke="${cardBorder}" stroke-width="${cardBorderW}"/>
  ${titleSvg}
  ${weekBarSvg}
  ${cellsSvg}
  ${footerSvg}
</svg>`;
  return toSvgDataUri(svg);
}

function buildDayTileSvg(
  cell: MultiCalendarCell,
  resolvedTheme: ResolvedTheme,
  accentHex: string,
  todayBg: string,
  todayText: string,
  weekdayHeader?: string,
): string {
  const isClassic = resolvedTheme === "classic";
  const isLight = resolvedTheme === "light" || isClassic;
  const isOff = cell.isWeekend || cell.isHoliday;
  const bg = !cell.isCurrentMonth
    ? isLight
      ? "#f4f2ea"
      : "#141925"
    : cell.isToday
      ? isClassic
        ? todayBg
        : isLight
          ? "#ecfdf5"
          : "#073528"
      : cell.isHoliday
        ? isLight
          ? "#fff1f1"
          : "#2b161e"
        : isLight
          ? "#ffffff"
          : "#1a2030";
  const border = cell.isToday
    ? cell.isHoliday
      ? "#ef4444"
      : isClassic
        ? accentHex
        : "#10b981"
    : cell.isHoliday
      ? "#ef4444"
      : isLight
        ? "#dfd8ca"
        : "#2b344c";
  const dayColor = !cell.isCurrentMonth
    ? isLight
      ? "#a1a1aa"
      : "#475569"
    : cell.isToday
      ? isClassic
        ? todayText
        : isLight
          ? "#047857"
          : "#6ee7b7"
      : isOff
        ? isLight
          ? "#dc2626"
          : "#fca5a5"
        : isLight
          ? "#18181b"
          : "#f8fafc";
  const miniColor = isLight ? "#64748b" : "#94a3b8";
  const cardY = weekdayHeader ? 23 : 2;
  const holDot =
    cell.holidays.length > 0
      ? `<circle cx="144" cy="${cardY + 12}" r="4" fill="${cell.isHoliday ? "#ef4444" : "#f59e0b"}"/>`
      : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90">
  ${weekdayHeader ? `<text x="80" y="18" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${cell.isWeekend ? "#ef4444" : miniColor}">${escapeXml(weekdayHeader)}</text>` : ""}
  <rect x="2" y="${cardY}" width="156" height="${88 - cardY}" rx="12" fill="${bg}" stroke="${border}" stroke-width="${cell.isToday ? "3" : "1.5"}"/>
  ${holDot}
  <text x="80" y="${weekdayHeader ? 59 : 50}" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="${weekdayHeader ? 32 : 38}" font-weight="800" fill="${dayColor}">${escapeXml(cell.primaryDayFormatted)}</text>
  ${cell.secondaryDayFormatted ? `<text x="12" y="79" text-anchor="start" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="${miniColor}">${escapeXml(cell.secondaryDayFormatted)}</text>` : ""}
  ${cell.tertiaryDayFormatted ? `<text x="148" y="79" text-anchor="end" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="${miniColor}">${escapeXml(cell.tertiaryDayFormatted)}</text>` : ""}
</svg>`;
  return toSvgDataUri(svg);
}

function buildDayBadgeSvg(
  dayFormatted: string,
  isToday: boolean,
  isOff: boolean,
  resolvedTheme: ResolvedTheme,
  accentHex: string,
  todayBg: string,
  todayText: string,
): string {
  const isClassic = resolvedTheme === "classic";
  const isLight = resolvedTheme === "light" || isClassic;
  const bg = isToday
    ? isClassic
      ? todayBg
      : isLight
        ? "#ecfdf5"
        : "#073528"
    : isOff
      ? isLight
        ? "#fff1f1"
        : "#2b161e"
      : isLight
        ? "#fcfbf7"
        : "#1a2030";
  const border = isToday
    ? isClassic
      ? accentHex
      : "#10b981"
    : isOff
      ? "#ef4444"
      : isClassic
        ? accentHex
        : isLight
          ? "#94380a"
          : "#6366f1";
  const text = isToday
    ? isClassic
      ? todayText
      : isLight
        ? "#047857"
        : "#6ee7b7"
    : isOff
      ? isLight
        ? "#dc2626"
        : "#fca5a5"
      : isLight
        ? "#18181b"
        : "#e2e8f0";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect x="3" y="3" width="58" height="58" rx="16" fill="${bg}" stroke="${border}" stroke-width="2.5"/>
  <text x="32" y="42" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="25" font-weight="800" fill="${text}">${escapeXml(dayFormatted)}</text>
</svg>`;
  return toSvgDataUri(svg);
}

export default function CalendarViewCommand() {
  const prefs = getPreferenceValues<Preferences>();
  const language: AppLanguage = prefs.language || "en";
  const numeralStyle: NumeralStyle = prefs.numeralStyle || "auto";
  const themePref: AppTheme = prefs.theme || "auto";
  const resolvedTheme = resolveEffectiveTheme(
    themePref,
    environment.appearance,
  );
  const primaryCalendar: CalendarSystem = prefs.primaryCalendar || "persian";
  const secondaryCalendar: CalendarSlot =
    prefs.secondaryCalendar || "gregorian";
  const tertiaryCalendar: CalendarSlot = prefs.tertiaryCalendar || "islamic";
  const firstDayOfWeek: FirstDayOfWeek = prefs.firstDayOfWeek || "saturday";
  const weekendDays: WeekendPreset = prefs.weekendDays || "fri";
  const holidayCountry: CountryCode = prefs.holidayCountry || "IR";
  const enableOnlineSync = Boolean(prefs.enableOnlineHolidaySync);
  const defaultViewPref: CalendarViewPref =
    prefs.defaultCalendarView || "remember";
  const hijriOffset = parseInt(prefs.hijriOffset || "0", 10) || 0;

  const copy = getUiStrings(language);
  const initialYm = resolvePrimaryYearMonth(
    primaryCalendar,
    new Date(),
    hijriOffset,
  );
  const [currentYear, setCurrentYear] = useState<number>(initialYm.year);
  const [currentMonth, setCurrentMonth] = useState<number>(initialYm.month);
  const [viewMode, setViewMode] = useState<CalendarViewMode>(
    defaultViewPref !== "remember" ? defaultViewPref : "table",
  );
  const [showSidebar, setShowSidebar] = useState<boolean>(false);
  const [selectedGridDate, setSelectedGridDate] = useState<string | null>(null);
  const [manualHolidays, setManualHolidays] = useState<{
    country: CountryCode;
    holidays: Record<string, HolidayEvent[]>;
  } | null>(null);
  const requestedYears = useMemo(() => {
    const firstMonth =
      viewMode === "season"
        ? Math.floor((currentMonth - 1) / 3) * 3 + 1
        : currentMonth;
    const lastMonth = viewMode === "season" ? firstMonth + 2 : currentMonth;
    const first = getCalendarMonthBounds(
      primaryCalendar,
      currentYear,
      firstMonth,
      hijriOffset,
    );
    const last = getCalendarMonthBounds(
      primaryCalendar,
      currentYear,
      lastMonth,
      hijriOffset,
    );
    const start = new Date(first.startDate.getTime() - 6 * 86400000);
    const end = new Date(
      last.startDate.getTime() + (last.totalDays + 12) * 86400000,
    );
    return [
      ...new Set([
        ...rollingHolidayYears(),
        ...holidayYearsForWindow(start, end),
      ]),
    ].sort();
  }, [primaryCalendar, currentYear, currentMonth, hijriOffset, viewMode]);
  const { holidays: syncedHolidays } = useHolidaySync(
    holidayCountry,
    enableOnlineSync,
    requestedYears,
  );
  const extraHolidays = useMemo(
    () => ({
      ...syncedHolidays,
      ...(manualHolidays?.country === holidayCountry
        ? manualHolidays.holidays
        : {}),
    }),
    [syncedHolidays, manualHolidays, holidayCountry],
  );

  useEffect(() => {
    if (defaultViewPref !== "remember") {
      setViewMode(defaultViewPref);
      return;
    }
    let mounted = true;
    LocalStorage.getItem<string>(CALENDAR_VIEW_STORAGE_KEY).then((saved) => {
      if (
        mounted &&
        (saved === "table" ||
          saved === "season" ||
          saved === "grid" ||
          saved === "split" ||
          saved === "list")
      ) {
        setViewMode(saved);
      }
    });
    return () => {
      mounted = false;
    };
  }, [defaultViewPref]);

  const changeViewMode = (next: CalendarViewMode) => {
    setViewMode(next);
    if (defaultViewPref === "remember") {
      LocalStorage.setItem(CALENDAR_VIEW_STORAGE_KEY, next).catch(() => {});
    }
  };

  const monthData = useMemo(
    () =>
      generateMultiCalendarMonth(primaryCalendar, currentYear, currentMonth, {
        secondaryCalendar,
        tertiaryCalendar,
        language,
        numeralStyle,
        firstDayOfWeek,
        weekendDays,
        hijriOffset,
        holidayCountry,
        extraGregorianMap: extraHolidays,
      }),
    [
      primaryCalendar,
      currentYear,
      currentMonth,
      secondaryCalendar,
      tertiaryCalendar,
      language,
      numeralStyle,
      firstDayOfWeek,
      weekendDays,
      hijriOffset,
      holidayCountry,
      extraHolidays,
    ],
  );

  const quarterMonths = useMemo(() => {
    const quarterStart = Math.floor((currentMonth - 1) / 3) * 3 + 1;
    return [quarterStart, quarterStart + 1, quarterStart + 2].map((m) =>
      generateMultiCalendarMonth(primaryCalendar, currentYear, m, {
        secondaryCalendar,
        tertiaryCalendar,
        language,
        numeralStyle,
        firstDayOfWeek,
        weekendDays,
        hijriOffset,
        holidayCountry,
        extraGregorianMap: extraHolidays,
      }),
    );
  }, [
    primaryCalendar,
    currentYear,
    currentMonth,
    secondaryCalendar,
    tertiaryCalendar,
    language,
    numeralStyle,
    firstDayOfWeek,
    weekendDays,
    hijriOffset,
    holidayCountry,
    extraHolidays,
  ]);

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentYear((y) => y - 1);
      setCurrentMonth(12);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentYear((y) => y + 1);
      setCurrentMonth(1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleResetToday = () => {
    const todayYm = resolvePrimaryYearMonth(
      primaryCalendar,
      new Date(),
      hijriOffset,
    );
    setCurrentYear(todayYm.year);
    setCurrentMonth(todayYm.month);
  };

  const handleManualOnlineSync = async () => {
    if (!supportsHolidaySync(holidayCountry)) {
      await showToast({
        style: Toast.Style.Animated,
        title: copy.offlineHolidaysActive,
        message: holidayCountry,
      });
      return;
    }
    try {
      const { holidays, failedYears } = await syncHolidayYears(
        holidayCountry,
        requestedYears,
        true,
      );
      setManualHolidays({ country: holidayCountry, holidays });
      await showToast({
        style: failedYears.length ? Toast.Style.Failure : Toast.Style.Success,
        title: failedYears.length ? copy.syncFailed : copy.syncSuccess,
        message: failedYears.length
          ? `${holidayCountry} • ${failedYears.join(", ")}`
          : `${holidayCountry} • ${requestedYears[0]}–${requestedYears[requestedYears.length - 1]}`,
      });
    } catch (err) {
      await showToast({
        style: Toast.Style.Failure,
        title: copy.syncFailed,
        message: String(err),
      });
    }
  };

  const handleCopy = async (text: string, title: string) => {
    await Clipboard.copy(text);
    await showToast({
      style: Toast.Style.Success,
      title: copy.copied,
      message: title,
    });
  };

  const navTitle = monthData.monthHolidaySummary
    ? `${monthData.monthName} ${monthData.yearFormatted}  •  ${monthData.monthHolidaySummary}`
    : `${monthData.monthName} ${monthData.yearFormatted}`;

  const sharedActionSections = (
    <>
      <ActionPanel.Section title={copy.navigation}>
        <Action
          title={copy.goToToday}
          icon={Icon.Calendar}
          shortcut={{ modifiers: ["cmd"], key: "t" }}
          onAction={handleResetToday}
        />
        <Action
          title={copy.nextMonth}
          icon={Icon.ArrowRight}
          shortcut={{ modifiers: ["cmd"], key: "]" }}
          onAction={handleNextMonth}
        />
        <Action
          title={copy.prevMonth}
          icon={Icon.ArrowLeft}
          shortcut={{ modifiers: ["cmd"], key: "[" }}
          onAction={handlePrevMonth}
        />
      </ActionPanel.Section>
      <ActionPanel.Section title={copy.viewAndPanel}>
        <Action
          title={copy.viewMonthly}
          icon={Icon.Calendar}
          shortcut={{ modifiers: ["cmd"], key: "1" }}
          onAction={() => changeViewMode("table")}
        />
        <Action
          title={copy.viewQuarter}
          icon={Icon.Sun}
          shortcut={{ modifiers: ["cmd"], key: "2" }}
          onAction={() => changeViewMode("season")}
        />
        <Action
          title={copy.viewGrid}
          icon={Icon.AppWindowGrid3x3}
          shortcut={{ modifiers: ["cmd"], key: "3" }}
          onAction={() => changeViewMode("grid")}
        />
        <Action
          title={copy.viewSplit}
          icon={Icon.Sidebar}
          shortcut={{ modifiers: ["cmd"], key: "4" }}
          onAction={() => changeViewMode("split")}
        />
        <Action
          title={copy.viewList}
          icon={Icon.List}
          shortcut={{ modifiers: ["cmd"], key: "5" }}
          onAction={() => changeViewMode("list")}
        />
        {viewMode === "table" && (
          <Action
            title={showSidebar ? copy.hideInfoPanel : copy.showInfoPanel}
            icon={Icon.Info}
            shortcut={{ modifiers: ["cmd"], key: "m" }}
            onAction={() => setShowSidebar((prev) => !prev)}
          />
        )}
      </ActionPanel.Section>
      <ActionPanel.Section title={copy.settings}>
        <Action
          title={copy.syncOnlineHolidays}
          icon={Icon.Cloud}
          onAction={handleManualOnlineSync}
        />
        <Action
          title={copy.extensionPrefs}
          icon={Icon.Gear}
          onAction={openExtensionPreferences}
        />
      </ActionPanel.Section>
    </>
  );

  const sharedActions = <ActionPanel>{sharedActionSections}</ActionPanel>;

  const renderViewDropdown = (kind: "grid" | "list") => {
    const onChange = (val: string) => changeViewMode(val as CalendarViewMode);
    if (kind === "grid") {
      return (
        <Grid.Dropdown tooltip="View" value={viewMode} onChange={onChange}>
          <Grid.Dropdown.Item title={copy.viewMonthly} value="table" />
          <Grid.Dropdown.Item title={copy.viewQuarter} value="season" />
          <Grid.Dropdown.Item title={copy.viewGrid} value="grid" />
          <Grid.Dropdown.Item title={copy.viewSplit} value="split" />
          <Grid.Dropdown.Item title={copy.viewList} value="list" />
        </Grid.Dropdown>
      );
    }
    return (
      <List.Dropdown tooltip="View" value={viewMode} onChange={onChange}>
        <List.Dropdown.Item title={copy.viewMonthly} value="table" />
        <List.Dropdown.Item title={copy.viewQuarter} value="season" />
        <List.Dropdown.Item title={copy.viewGrid} value="grid" />
        <List.Dropdown.Item title={copy.viewSplit} value="split" />
        <List.Dropdown.Item title={copy.viewList} value="list" />
      </List.Dropdown>
    );
  };

  if (viewMode === "table") {
    const uri = buildMultiCalendarCardSvg(
      monthData,
      resolvedTheme,
      weekendDays,
      false,
    );
    return (
      <Detail
        markdown={`![${monthData.monthName} ${monthData.yearFormatted}](${uri})`}
        navigationTitle={navTitle}
        actions={sharedActions}
        metadata={
          showSidebar ? (
            <Detail.Metadata>
              <Detail.Metadata.Label
                title={copy.primaryCal}
                text={getCalendarLabel(primaryCalendar, language)}
              />
              {monthData.secondarySpan ? (
                <Detail.Metadata.Label
                  title={copy.secondaryCal}
                  text={monthData.secondarySpan}
                />
              ) : null}
              {monthData.tertiarySpan ? (
                <Detail.Metadata.Label
                  title={copy.tertiaryCal}
                  text={monthData.tertiarySpan}
                />
              ) : null}
              <Detail.Metadata.Label
                title={copy.daysLabel}
                text={formatDigitsWithStyle(
                  monthData.totalDays,
                  numeralStyle,
                  language,
                )}
              />
              <Detail.Metadata.Label
                title={copy.holidaysLabel}
                text={formatDigitsWithStyle(
                  monthData.monthHolidaysCount,
                  numeralStyle,
                  language,
                )}
              />
              {primaryCalendar === "persian" && (
                <Detail.Metadata.Label
                  title={copy.seasonLabel}
                  text={getSeasonInfo(currentMonth, 1, currentYear).name}
                />
              )}
            </Detail.Metadata>
          ) : undefined
        }
      />
    );
  }

  if (viewMode === "season") {
    const cardsMd = quarterMonths
      .map(
        (m) =>
          `![${m.monthName}](${buildMultiCalendarCardSvg(m, resolvedTheme, weekendDays, true, m.month === currentMonth)})`,
      )
      .join("\n\n");
    return (
      <Detail
        markdown={cardsMd}
        navigationTitle={`${copy.viewQuarter} • ${monthData.yearFormatted}`}
        actions={sharedActions}
      />
    );
  }

  if (viewMode === "grid") {
    const orderedCells = arrangeWeeksForDisplay(
      monthData.gridCells,
      monthData.isRtl,
    );
    const orderedHeaders = monthData.isRtl
      ? [...monthData.weekdayHeaders].reverse()
      : monthData.weekdayHeaders;
    const dateId = (cell: MultiCalendarCell) =>
      cell.fullDate.toISOString().slice(0, 10);
    const selectedCell =
      orderedCells.find((cell) => dateId(cell) === selectedGridDate) ??
      monthData.days.find((cell) => cell.isToday) ??
      monthData.days[0];
    const selectedId = dateId(selectedCell);
    const selectedTitle = `${selectedCell.weekdayLabel} ${selectedCell.primaryDayFormatted}`;
    const selectedNavTitle = selectedCell.holidaySummary
      ? `${selectedTitle} • ${selectedCell.holidaySummary}`
      : `${monthData.monthName} ${monthData.yearFormatted} • ${selectedTitle}`;

    return (
      <Grid
        columns={7}
        aspectRatio="16/9"
        fit={Grid.Fit.Fill}
        inset={Grid.Inset.Zero}
        navigationTitle={selectedNavTitle}
        filtering={false}
        selectedItemId={selectedId}
        onSelectionChange={setSelectedGridDate}
        searchBarAccessory={renderViewDropdown("grid")}
      >
        <Grid.Section
          title={`${monthData.monthName} ${monthData.yearFormatted}`}
        >
          {orderedCells.map((cell, idx) => {
            const tileUri = buildDayTileSvg(
              cell,
              resolvedTheme,
              monthData.seasonPalette.accentHex,
              monthData.seasonPalette.todayBg,
              monthData.seasonPalette.todayText,
              idx < 7 ? orderedHeaders[idx].label : undefined,
            );
            const summary = [
              cell.persianFormatted,
              cell.islamicFormatted,
              cell.gregorianFormatted,
            ].join("\n");
            return (
              <Grid.Item
                key={dateId(cell)}
                id={dateId(cell)}
                content={{
                  value: { source: tileUri },
                  tooltip: cell.holidaySummary || cell.weekdayLabel,
                }}
                title={
                  dateId(cell) === selectedId
                    ? cell.holidaySummary || undefined
                    : undefined
                }
                keywords={[
                  cell.primaryDayFormatted,
                  cell.weekdayLabel,
                  cell.persianFormatted,
                  cell.gregorianFormatted,
                  cell.holidaySummary,
                ]}
                actions={
                  <ActionPanel>
                    <Action
                      title={copy.copyAll}
                      icon={Icon.Clipboard}
                      onAction={() =>
                        handleCopy(summary, cell.primaryDayFormatted)
                      }
                    />
                    <Action
                      title={copy.viewSplit}
                      icon={Icon.Sidebar}
                      onAction={() => changeViewMode("split")}
                    />
                    {sharedActionSections}
                  </ActionPanel>
                }
              />
            );
          })}
        </Grid.Section>
      </Grid>
    );
  }

  // SPLIT-PANE DAY LIST (Live right-hand detail panel with holidays & occasions)
  if (viewMode === "split") {
    return (
      <List
        isShowingDetail
        navigationTitle={navTitle}
        searchBarAccessory={renderViewDropdown("list")}
      >
        <List.Section
          title={`${monthData.monthName} ${monthData.yearFormatted}`}
          subtitle={monthData.secondarySpan || undefined}
        >
          {monthData.days.map((day) => {
            const isOff = day.isWeekend || day.isHoliday;
            const summary = [
              day.persianFormatted,
              day.islamicFormatted,
              day.gregorianFormatted,
            ].join("\n");
            const detailMd = [
              `## ${day.weekdayLabel} — ${day.primaryDayFormatted} ${monthData.monthName} ${monthData.yearFormatted}`,
              "",
              day.holidays.length > 0
                ? `### ${copy.holidaysLabel}\n${day.holidays.map((h) => `- **${h.title}** (${h.isHoliday ? copy.officialHoliday : copy.observance})`).join("\n")}`
                : `*${copy.noHolidays}*`,
            ].join("\n");

            return (
              <List.Item
                key={day.primaryDay}
                id={`split-${day.primaryDay}`}
                title={`${day.primaryDayFormatted} ${day.weekdayLabel}`}
                subtitle={day.holidays[0]?.title || undefined}
                icon={{
                  source: buildDayBadgeSvg(
                    day.primaryDayFormatted,
                    day.isToday,
                    isOff,
                    resolvedTheme,
                    monthData.seasonPalette.accentHex,
                    monthData.seasonPalette.todayBg,
                    monthData.seasonPalette.todayText,
                  ),
                }}
                keywords={[
                  day.primaryDayFormatted,
                  day.weekdayLabel,
                  day.holidaySummary,
                  day.gregorianNumeric,
                  day.persianNumeric,
                ]}
                detail={
                  <List.Item.Detail
                    markdown={detailMd}
                    metadata={
                      <List.Item.Detail.Metadata>
                        <List.Item.Detail.Metadata.Label
                          title={getCalendarLabel("persian", language)}
                          text={day.persianFormatted}
                        />
                        <List.Item.Detail.Metadata.Label
                          title={getCalendarLabel("islamic", language)}
                          text={day.islamicFormatted}
                        />
                        <List.Item.Detail.Metadata.Label
                          title={getCalendarLabel("gregorian", language)}
                          text={day.gregorianFormatted}
                        />
                        <List.Item.Detail.Metadata.Separator />
                        <List.Item.Detail.Metadata.Label
                          title={copy.seasonLabel}
                          text={monthData.seasonPalette.label[language]}
                        />
                        {isOff && (
                          <List.Item.Detail.Metadata.TagList
                            title={copy.statusLabel}
                          >
                            <List.Item.Detail.Metadata.TagList.Item
                              text={
                                day.isHoliday
                                  ? copy.officialHoliday
                                  : copy.weekend
                              }
                              color={Color.Red}
                            />
                          </List.Item.Detail.Metadata.TagList>
                        )}
                      </List.Item.Detail.Metadata>
                    }
                  />
                }
                actions={
                  <ActionPanel>
                    <Action
                      title={copy.copyAll}
                      icon={Icon.Clipboard}
                      onAction={() =>
                        handleCopy(summary, day.primaryDayFormatted)
                      }
                    />
                    {sharedActionSections}
                  </ActionPanel>
                }
              />
            );
          })}
        </List.Section>
      </List>
    );
  }

  return (
    <List
      navigationTitle={navTitle}
      searchBarAccessory={renderViewDropdown("list")}
    >
      <List.Section
        title={`${monthData.monthName} ${monthData.yearFormatted}`}
        subtitle={monthData.secondarySpan || undefined}
      >
        {monthData.days.map((day) => {
          const isOff = day.isWeekend || day.isHoliday;
          const summary = [
            day.persianFormatted,
            day.islamicFormatted,
            day.gregorianFormatted,
          ].join("\n");
          const accessories: List.Item.Accessory[] = [];
          if (day.secondaryDayFormatted)
            accessories.push({ text: day.secondaryDayFormatted });
          if (day.tertiaryDayFormatted)
            accessories.push({ text: day.tertiaryDayFormatted });
          if (day.isHoliday)
            accessories.push({
              tag: { value: copy.officialHoliday, color: Color.Red },
            });
          else if (day.isToday)
            accessories.push({
              tag: { value: copy.today, color: Color.Green },
            });
          return (
            <List.Item
              key={day.primaryDay}
              id={`day-${day.primaryDay}`}
              title={`${day.weekdayLabel} — ${day.primaryDayFormatted} ${monthData.monthName}`}
              subtitle={day.holidaySummary || undefined}
              icon={{
                source: buildDayBadgeSvg(
                  day.primaryDayFormatted,
                  day.isToday,
                  isOff,
                  resolvedTheme,
                  monthData.seasonPalette.accentHex,
                  monthData.seasonPalette.todayBg,
                  monthData.seasonPalette.todayText,
                ),
              }}
              accessories={accessories}
              actions={
                <ActionPanel>
                  <Action
                    title={copy.copyAll}
                    icon={Icon.Clipboard}
                    onAction={() =>
                      handleCopy(summary, day.primaryDayFormatted)
                    }
                  />
                  {sharedActionSections}
                </ActionPanel>
              }
            />
          );
        })}
      </List.Section>
    </List>
  );
}
