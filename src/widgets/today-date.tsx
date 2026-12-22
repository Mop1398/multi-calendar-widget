import {
  Widget,
  ActionPanel,
  Action,
  Color,
  Icon,
  environment,
  getPreferenceValues,
  openCommandPreferences,
  openExtensionPreferences,
  launchCommand,
  LaunchType,
} from "@raycast/api";
import { useEffect, useState } from "react";
import {
  AppLanguage,
  CalendarSlot,
  CalendarSystem,
  CardFont,
  CountryCode,
  FirstDayOfWeek,
  LocalizedDateEntry,
  NumeralStyle,
  WeekendPreset,
  WidgetSize,
  bidiIsolateLtr,
  bidiIsolateRtl,
  buildAnalogClockSvg,
  buildBigDayBadgeSvg,
  fitPrioritizedSegments,
  formatDigitsWithStyle,
  getHolidaysForMultiDate,
  getLocalTodayUtcNoon,
  getLocalizedDateEntry,
  getUiStrings,
  isWeekendJsDay,
  resolveCardFontFamily,
  sanitizeCalendarSlot,
  sanitizeCalendarSystem,
  sanitizeCardFont,
  sanitizeCountryCode,
  sanitizeFirstDayOfWeek,
  sanitizeHijriOffset,
  sanitizeLanguage,
  sanitizeNumeralStyle,
  sanitizeWeekendPreset,
  sanitizeWidgetSize,
  truncateLogical,
} from "../utils/date";
import { holidayYearsForWindow, useHolidaySync } from "../utils/holiday-cache";

type WidgetFace = "rows" | "stats" | "tiles" | "status" | "hero" | "week";
type WidgetCalendarOverride = CalendarSystem | "inherit";
type WidgetSlotOverride = CalendarSlot | "inherit";

const VALID_WIDGET_FACES = new Set<WidgetFace>([
  "rows",
  "stats",
  "tiles",
  "status",
  "hero",
  "week",
]);

interface WidgetPreferences {
  language?: AppLanguage;
  numeralStyle?: NumeralStyle;
  cardFont?: CardFont;
  widgetNumeralStyle?: NumeralStyle | "inherit";
  primaryCalendar?: CalendarSystem;
  secondaryCalendar?: CalendarSlot;
  tertiaryCalendar?: CalendarSlot;
  firstDayOfWeek?: FirstDayOfWeek;
  weekendDays?: WeekendPreset;
  hijriOffset?: string;
  holidayCountry?: CountryCode;
  enableOnlineHolidaySync?: boolean;
  widgetFace?: WidgetFace;
  widgetSize?: WidgetSize;
  widgetPrimaryCalendar?: WidgetCalendarOverride;
  widgetSecondaryCalendar?: WidgetSlotOverride;
  widgetTertiaryCalendar?: WidgetSlotOverride;
}

function sanitizeWidgetFace(value: unknown): WidgetFace {
  return typeof value === "string" &&
    VALID_WIDGET_FACES.has(value as WidgetFace)
    ? (value as WidgetFace)
    : "status";
}

function getOrderedActiveCalendars(
  primary: CalendarSystem,
  secondary: CalendarSlot,
  tertiary: CalendarSlot,
): CalendarSystem[] {
  const result: CalendarSystem[] = [primary];
  if (secondary !== "none" && !result.includes(secondary))
    result.push(secondary);
  if (tertiary !== "none" && !result.includes(tertiary)) result.push(tertiary);
  return result;
}

function compactWeekdayForTile(
  entry: LocalizedDateEntry,
  language: AppLanguage,
): string {
  if (language === "en") return entry.weekday.slice(0, 3);
  return entry.weekday;
}

function getBudgets(size: WidgetSize, isRtl: boolean) {
  if (size === "wide") {
    return {
      status: isRtl ? 64 : 78,
      rowsAccessory: isRtl ? 58 : 72,
      rowsTitle: isRtl ? 40 : 48,
      week: isRtl ? 44 : 54,
      heroPrimary: isRtl ? 50 : 60,
      heroExtra: isRtl ? 28 : 34,
      stats: (count: number) =>
        count === 1
          ? isRtl
            ? 54
            : 64
          : count === 2
            ? isRtl
              ? 32
              : 40
            : isRtl
              ? 24
              : 30,
    };
  }
  if (size === "compact") {
    return {
      status: isRtl ? 26 : 34,
      rowsAccessory: isRtl ? 20 : 26,
      rowsTitle: isRtl ? 22 : 28,
      week: isRtl ? 22 : 26,
      heroPrimary: isRtl ? 24 : 30,
      heroExtra: isRtl ? 16 : 20,
      stats: (count: number) =>
        count === 1
          ? isRtl
            ? 26
            : 32
          : count === 2
            ? isRtl
              ? 18
              : 22
            : isRtl
              ? 14
              : 18,
    };
  }
  return {
    status: isRtl ? 40 : 52,
    rowsAccessory: isRtl ? 34 : 44,
    rowsTitle: isRtl ? 28 : 36,
    week: isRtl ? 30 : 36,
    heroPrimary: isRtl ? 34 : 42,
    heroExtra: isRtl ? 22 : 26,
    stats: (count: number) =>
      count === 1
        ? isRtl
          ? 38
          : 46
        : count === 2
          ? isRtl
            ? 24
            : 30
          : isRtl
            ? 18
            : 24,
  };
}

export default function TodayDateWidget() {
  const prefs = getPreferenceValues<WidgetPreferences>();
  const language = sanitizeLanguage(prefs.language);
  const isRtl = language !== "en";
  const numeralStyle =
    prefs.widgetNumeralStyle && prefs.widgetNumeralStyle !== "inherit"
      ? sanitizeNumeralStyle(prefs.widgetNumeralStyle)
      : sanitizeNumeralStyle(prefs.numeralStyle);
  const primaryCalendar =
    prefs.widgetPrimaryCalendar && prefs.widgetPrimaryCalendar !== "inherit"
      ? sanitizeCalendarSystem(prefs.widgetPrimaryCalendar)
      : sanitizeCalendarSystem(prefs.primaryCalendar);
  const secondaryCalendar =
    prefs.widgetSecondaryCalendar && prefs.widgetSecondaryCalendar !== "inherit"
      ? sanitizeCalendarSlot(prefs.widgetSecondaryCalendar, "gregorian")
      : sanitizeCalendarSlot(prefs.secondaryCalendar, "gregorian");
  const tertiaryCalendar =
    prefs.widgetTertiaryCalendar && prefs.widgetTertiaryCalendar !== "inherit"
      ? sanitizeCalendarSlot(prefs.widgetTertiaryCalendar, "islamic")
      : sanitizeCalendarSlot(prefs.tertiaryCalendar, "islamic");
  const firstDayOfWeek = sanitizeFirstDayOfWeek(prefs.firstDayOfWeek);
  const weekendDays = sanitizeWeekendPreset(prefs.weekendDays);
  const holidayCountry = sanitizeCountryCode(prefs.holidayCountry);
  const hijriOffset = sanitizeHijriOffset(prefs.hijriOffset);
  const widgetFace = sanitizeWidgetFace(prefs.widgetFace);
  const widgetSize = sanitizeWidgetSize(prefs.widgetSize);
  const fontFamily = resolveCardFontFamily(sanitizeCardFont(prefs.cardFont));
  const budgets = getBudgets(widgetSize, isRtl);
  const activeCalendars = getOrderedActiveCalendars(
    primaryCalendar,
    secondaryCalendar,
    tertiaryCalendar,
  );
  const copy = getUiStrings(language);
  const [clockNow, setClockNow] = useState<Date>(() => new Date());
  useEffect(() => {
    if (widgetFace !== "tiles") return;
    const timer = setInterval(() => {
      setClockNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, [widgetFace]);
  const todayUtc = getLocalTodayUtcNoon(clockNow);
  const { holidays: extraHolidays, isLoading: isLoadingHolidays } =
    useHolidaySync(
      holidayCountry,
      Boolean(prefs.enableOnlineHolidaySync),
      holidayYearsForWindow(
        new Date(todayUtc.getTime() - 6 * 86400000),
        new Date(todayUtc.getTime() + 6 * 86400000),
      ),
      true,
    );

  const directional = (value: string) =>
    isRtl && value ? bidiIsolateRtl(value) : value;
  const numeric = (value: string) => (value ? bidiIsolateLtr(value) : value);

  function getDay(date: Date) {
    const entries = activeCalendars.map((calendar) =>
      getLocalizedDateEntry(
        calendar,
        date,
        language,
        hijriOffset,
        numeralStyle,
      ),
    );
    const holidays = getHolidaysForMultiDate(
      date,
      holidayCountry,
      hijriOffset,
      extraHolidays,
    );
    const isWeekend = isWeekendJsDay(date.getUTCDay(), weekendDays);
    const isOff = isWeekend || holidays.some((holiday) => holiday.isHoliday);
    const holidayText = holidays.map((holiday) => holiday.title).join(" · ");
    return {
      id: date.toISOString().slice(0, 10),
      entries,
      main: entries[0],
      holidays,
      holidayText,
      isOff,
      note: holidayText || (isWeekend ? copy.weekend : ""),
      isToday: date.getTime() === todayUtc.getTime(),
      copyText: entries.map((entry) => entry.fullFormatted).join(" | "),
    };
  }

  const today = getDay(todayUtc);
  const primaryEntry = today.main;

  // Put each occasion and each calendar on its own isolated line so RTL/LTR never collide.
  const dayTooltip = (day: ReturnType<typeof getDay>) => {
    const lines: string[] = [];
    if (day.holidays.length > 0) {
      for (const holiday of day.holidays) {
        lines.push(directional(holiday.title));
      }
    } else if (day.note) {
      lines.push(directional(day.note));
    }
    day.entries.forEach((entry, index) => {
      const dateLine = `${entry.fullFormatted} (${numeric(entry.numericFormatted)})`;
      lines.push(
        directional(
          index === 0 && day.isToday ? `${copy.today}: ${dateLine}` : dateLine,
        ),
      );
    });
    return lines.join("\n");
  };

  const entryTooltip = (
    entry: LocalizedDateEntry,
    day: ReturnType<typeof getDay>,
  ) => {
    const lines: string[] = [];
    if (day.holidays.length > 0) {
      for (const holiday of day.holidays) {
        lines.push(directional(holiday.title));
      }
    } else if (day.note) {
      lines.push(directional(day.note));
    }
    const prefix = day.isToday ? `${copy.today} · ${entry.label}` : entry.label;
    lines.push(
      directional(
        `${prefix}: ${entry.fullFormatted} (${numeric(entry.numericFormatted)})`,
      ),
    );
    return lines.join("\n");
  };

  const openCalendar = () => {
    void launchCommand({
      name: "calendar-view",
      type: LaunchType.UserInitiated,
    }).catch(() => {});
  };

  const openWidgetPreferences = () => {
    void openCommandPreferences().catch(() => {
      void openExtensionPreferences().catch(() => {});
    });
  };

  const openExtPreferences = () => {
    void openExtensionPreferences().catch(() => {});
  };

  const sharedActions = (
    <ActionPanel>
      <Action.CopyToClipboard title={copy.copyAll} content={today.copyText} />
      <Action
        title={copy.openCalendar}
        icon={Icon.Calendar}
        onAction={openCalendar}
      />
      <Action
        title={copy.configureWidget}
        icon={Icon.AppWindowGrid2x2}
        onAction={openWidgetPreferences}
      />
      <Action
        title={copy.extensionPrefs}
        icon={Icon.Gear}
        onAction={openExtPreferences}
      />
    </ActionPanel>
  );

  const entryActions = (
    entry: LocalizedDateEntry,
    allDates: string,
    note?: string,
  ) => (
    <ActionPanel>
      <Action.CopyToClipboard
        title={copy.copyNumeric}
        content={entry.numericFormatted}
      />
      <Action.CopyToClipboard
        title={copy.copyFull}
        content={entry.fullFormatted}
      />
      <Action.CopyToClipboard title={copy.copyAll} content={allDates} />
      {note && (
        <Action.CopyToClipboard title={copy.holidaysLabel} content={note} />
      )}
      <Action
        title={copy.openCalendar}
        icon={Icon.Calendar}
        onAction={openCalendar}
      />
      <Action
        title={copy.configureWidget}
        icon={Icon.AppWindowGrid2x2}
        onAction={openWidgetPreferences}
      />
    </ActionPanel>
  );

  // Status face: clean numeric date with NO ring, priority-fitted title, and occasion-first tooltip.
  if (widgetFace === "status") {
    const titleText = fitPrioritizedSegments(
      [
        { text: primaryEntry.weekdayDayMonth, required: true },
        { text: today.note },
        ...today.entries.slice(1).map((entry) => ({
          text: `${entry.dayFormatted} ${entry.monthName}`,
        })),
      ],
      budgets.status,
    );
    return (
      <Widget.Stats isLoading={isLoadingHolidays} actions={sharedActions}>
        <Widget.Stats.Item
          id="status-today"
          value={numeric(primaryEntry.numericFormatted)}
          title={directional(titleText)}
          tooltip={dayTooltip(today)}
          actions={entryActions(
            primaryEntry,
            today.copyText,
            today.holidayText,
          )}
        />
      </Widget.Stats>
    );
  }

  // Stats Ring face: budget scales with BOTH widgetSize and active calendar count.
  if (widgetFace === "stats") {
    const itemCount = today.entries.length;
    const statsBudget = budgets.stats(itemCount);
    const yearPercent = Math.round(primaryEntry.dayOfYearFraction * 100);
    const yearPercentText = `${formatDigitsWithStyle(yearPercent, numeralStyle, language)}%`;
    return (
      <Widget.Stats isLoading={isLoadingHolidays} actions={sharedActions}>
        {today.entries.map((entry, index) => {
          const compactDate =
            itemCount >= 3 && widgetSize === "compact" && isRtl
              ? `${entry.dayFormatted} ${entry.monthName}`
              : entry.weekdayDayMonth;
          const titleText = fitPrioritizedSegments(
            [
              { text: compactDate, required: true },
              ...(index === 0 && today.holidayText
                ? [{ text: today.holidayText }]
                : []),
            ],
            statsBudget,
          );
          return (
            <Widget.Stats.Item
              key={entry.calendar}
              id={`stat-${entry.calendar}`}
              title={directional(titleText)}
              value={numeric(entry.numericFormatted)}
              fraction={entry.dayOfYearFraction}
              color={
                today.isOff
                  ? Color.Red
                  : today.holidayText
                    ? Color.Orange
                    : undefined
              }
              tooltip={entryTooltip(entry, today)}
              actions={entryActions(entry, today.copyText, today.holidayText)}
            />
          );
        })}
        {today.entries.length === 1 && (
          <Widget.Stats.Item
            id="stat-year-progress"
            title={directional(
              truncateLogical(copy.yearProgress, isRtl ? 18 : 22),
            )}
            value={numeric(yearPercentText)}
            fraction={primaryEntry.dayOfYearFraction}
            tooltip={directional(
              `${copy.yearProgress}: ${numeric(yearPercentText)} · ${primaryEntry.fullFormatted}`,
            )}
            actions={sharedActions}
          />
        )}
      </Widget.Stats>
    );
  }

  // Big Hero Day face: NO rings, bold day numbers, and month + year ALWAYS preserved below.
  if (widgetFace === "hero") {
    const monthYear = `${primaryEntry.monthName} ${primaryEntry.yearFormatted}`;
    const withWeekday = `${primaryEntry.weekday} · ${monthYear}`;
    const heroBase =
      withWeekday.length <= budgets.heroPrimary ? withWeekday : monthYear;
    const heroTitle = fitPrioritizedSegments(
      [{ text: heroBase, required: true }, { text: today.note }],
      budgets.heroPrimary,
    );
    return (
      <Widget.Stats isLoading={isLoadingHolidays} actions={sharedActions}>
        <Widget.Stats.Item
          id="hero-today"
          value={numeric(primaryEntry.dayFormatted)}
          title={directional(heroTitle)}
          tooltip={dayTooltip(today)}
          actions={entryActions(
            primaryEntry,
            today.copyText,
            today.holidayText,
          )}
        />
        {today.entries.slice(1).map((entry) => (
          <Widget.Stats.Item
            key={entry.calendar}
            id={`hero-${entry.calendar}`}
            value={numeric(entry.dayFormatted)}
            title={directional(
              truncateLogical(
                `${entry.monthName} ${entry.yearFormatted}`,
                budgets.heroExtra,
              ),
            )}
            tooltip={entryTooltip(entry, today)}
            actions={entryActions(entry, today.copyText, today.holidayText)}
          />
        ))}
      </Widget.Stats>
    );
  }

  // 4-Day Tiles face: Widget.Gauges Ring draws a BIG circular frame where Today hosts
  // a live-ticking analog clock SVG (NO digital time!) with a live seconds-sweep bezel,
  // and the next 3 days display oversized bold day glyphs with primary month & year.
  if (widgetFace === "tiles") {
    const days = Array.from({ length: 4 }, (_, index) =>
      getDay(new Date(todayUtc.getTime() + index * 86400000)),
    );
    return (
      <Widget.Gauges
        variant={Widget.Gauges.Variant.Ring}
        isLoading={isLoadingHolidays}
        actions={sharedActions}
      >
        {days.map((day, index) => {
          const monthYear = `${day.main.monthName} ${day.main.yearFormatted}`;
          if (index === 0) {
            return (
              <Widget.Gauges.Item
                key={day.id}
                id={day.id}
                icon={{
                  source: buildAnalogClockSvg(
                    clockNow,
                    environment.appearance,
                    day.isOff,
                  ),
                }}
                fraction={Math.max(0.02, clockNow.getSeconds() / 60)}
                color={day.isOff ? Color.Red : Color.Green}
                value={directional(
                  `${compactWeekdayForTile(day.main, language)} ${day.main.dayFormatted}`,
                )}
                subtitle={directional(monthYear)}
                title={directional(day.main.fullFormatted)}
                tooltip={dayTooltip(day)}
                actions={entryActions(day.main, day.copyText, day.holidayText)}
              />
            );
          }

          return (
            <Widget.Gauges.Item
              key={day.id}
              id={day.id}
              icon={{
                source: buildBigDayBadgeSvg(
                  day.main.dayFormatted,
                  environment.appearance,
                  day.isOff,
                  false,
                  fontFamily,
                ),
              }}
              fraction={day.isOff ? 1 : 0}
              color={day.isOff ? Color.Red : undefined}
              value={directional(compactWeekdayForTile(day.main, language))}
              subtitle={directional(monthYear)}
              title={directional(day.main.fullFormatted)}
              tooltip={dayTooltip(day)}
              actions={entryActions(day.main, day.copyText, day.holidayText)}
            />
          );
        })}
      </Widget.Gauges>
    );
  }

  // 7-Day Week face: ONLY green dot for today and red dot for official holidays/weekends.
  // Non-holiday observances stay clean with no yellow/orange icon clutter (details remain in tooltip).
  if (widgetFace === "week") {
    const startJsDay =
      firstDayOfWeek === "sunday"
        ? 0
        : firstDayOfWeek === "monday"
          ? 1
          : firstDayOfWeek === "friday"
            ? 5
            : 6;
    const difference = (todayUtc.getUTCDay() - startJsDay + 7) % 7;
    const weekDays = Array.from({ length: 7 }, (_, index) =>
      getDay(new Date(todayUtc.getTime() + (index - difference) * 86400000)),
    );
    return (
      <Widget.List
        layout={Widget.List.Layout.Rows}
        isLoading={isLoadingHolidays}
        actions={sharedActions}
      >
        {weekDays.map((day) => {
          const baseTitle = day.isToday
            ? `${copy.today} · ${day.main.dayFormatted} ${day.main.monthName}`
            : day.main.weekdayDayMonth;
          const rowTitle = fitPrioritizedSegments(
            [
              { text: baseTitle, required: true },
              ...(day.note && widgetSize !== "compact"
                ? [{ text: day.note }]
                : []),
            ],
            budgets.week,
          );
          const extraDaysText = day.entries
            .slice(1)
            .map((entry) => entry.dayFormatted)
            .join(" · ");
          return (
            <Widget.List.Item
              key={day.id}
              id={day.id}
              title={directional(rowTitle)}
              accessories={[
                {
                  text: {
                    value: day.isToday
                      ? "●"
                      : day.isOff
                        ? "●"
                        : numeric(extraDaysText || day.main.numericFormatted),
                    color: day.isToday
                      ? Color.Green
                      : day.isOff
                        ? Color.Red
                        : undefined,
                  },
                  tooltip: dayTooltip(day),
                },
              ]}
              actions={entryActions(day.main, day.copyText, day.holidayText)}
            />
          );
        })}
      </Widget.List>
    );
  }

  // Multi-Calendar Rows face: preserve LRI/PDI around numeric dates so ۲۰۲۶-۱۲-۲۲ never reverses,
  // and scale accessory text with widgetSize so wider cards display full occasions.
  return (
    <Widget.List
      layout={Widget.List.Layout.Rows}
      isLoading={isLoadingHolidays}
      actions={sharedActions}
    >
      {today.entries.map((entry, index) => {
        const weekdayTrimmed = truncateLogical(
          entry.weekday,
          Math.max(8, budgets.rowsTitle - entry.numericFormatted.length - 1),
        );
        const rowTitle = directional(
          `${weekdayTrimmed} ${numeric(entry.numericFormatted)}`,
        );
        const accessoryText =
          index === 0 && today.note
            ? truncateLogical(today.note, budgets.rowsAccessory)
            : truncateLogical(
                `${entry.dayFormatted} ${entry.monthName}`,
                Math.min(budgets.rowsAccessory, isRtl ? 22 : 28),
              );
        return (
          <Widget.List.Item
            key={entry.calendar}
            id={`row-${entry.calendar}`}
            title={rowTitle}
            accessories={[
              {
                text: {
                  value: directional(accessoryText),
                  color:
                    index === 0 && today.note
                      ? today.isOff
                        ? Color.Red
                        : Color.Orange
                      : undefined,
                },
                tooltip: entryTooltip(entry, today),
              },
            ]}
            actions={entryActions(entry, today.copyText, today.holidayText)}
          />
        );
      })}
    </Widget.List>
  );
}
