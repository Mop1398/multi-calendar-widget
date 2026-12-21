import {
  Widget,
  ActionPanel,
  Action,
  Color,
  Icon,
  getPreferenceValues,
  openCommandPreferences,
  openExtensionPreferences,
  launchCommand,
  LaunchType,
} from "@raycast/api";
import {
  AppLanguage,
  CalendarSlot,
  CalendarSystem,
  CountryCode,
  FirstDayOfWeek,
  NumeralStyle,
  WeekendPreset,
  bidiIsolateLtr,
  bidiRtl,
  formatDigitsWithStyle,
  getHolidaysForMultiDate,
  getLocalizedDateEntry,
  getUiStrings,
  isWeekendJsDay,
} from "../utils/date";
import { holidayYearsForWindow, useHolidaySync } from "../utils/holiday-cache";

type WidgetFace = "rows" | "stats" | "tiles" | "status" | "hero" | "week";
type WidgetCalendarOverride = CalendarSystem | "inherit";
type WidgetSlotOverride = CalendarSlot | "inherit";

interface WidgetPreferences {
  language?: AppLanguage;
  numeralStyle?: NumeralStyle;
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
  widgetPrimaryCalendar?: WidgetCalendarOverride;
  widgetSecondaryCalendar?: WidgetSlotOverride;
  widgetTertiaryCalendar?: WidgetSlotOverride;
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

export default function TodayDateWidget() {
  const prefs = getPreferenceValues<WidgetPreferences>();
  const language = prefs.language || "en";
  const numeralStyle =
    prefs.widgetNumeralStyle && prefs.widgetNumeralStyle !== "inherit"
      ? prefs.widgetNumeralStyle
      : prefs.numeralStyle || "auto";
  const primaryCalendar =
    prefs.widgetPrimaryCalendar && prefs.widgetPrimaryCalendar !== "inherit"
      ? prefs.widgetPrimaryCalendar
      : prefs.primaryCalendar || "persian";
  const secondaryCalendar =
    prefs.widgetSecondaryCalendar && prefs.widgetSecondaryCalendar !== "inherit"
      ? prefs.widgetSecondaryCalendar
      : prefs.secondaryCalendar || "gregorian";
  const tertiaryCalendar =
    prefs.widgetTertiaryCalendar && prefs.widgetTertiaryCalendar !== "inherit"
      ? prefs.widgetTertiaryCalendar
      : prefs.tertiaryCalendar || "islamic";
  const firstDayOfWeek = prefs.firstDayOfWeek || "saturday";
  const weekendDays = prefs.weekendDays || "fri";
  const holidayCountry = prefs.holidayCountry || "IR";
  const hijriOffset = parseInt(prefs.hijriOffset || "0", 10) || 0;
  const widgetFace = prefs.widgetFace || "status";
  const activeCalendars = getOrderedActiveCalendars(
    primaryCalendar,
    secondaryCalendar,
    tertiaryCalendar,
  );
  const copy = getUiStrings(language);
  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12),
  );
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
    language === "en" ? value : bidiRtl(value);
  const numeric = (value: string) => bidiIsolateLtr(value);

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
      extras: entries
        .slice(1)
        .map((entry) => `${entry.dayFormatted} ${entry.monthName}`)
        .join(" · "),
      holidayText,
      isOff,
      note: holidayText || (isWeekend ? copy.weekend : ""),
      isToday: date.getTime() === todayUtc.getTime(),
      copyText: entries.map((entry) => entry.fullFormatted).join(" | "),
    };
  }

  const today = getDay(todayUtc);
  const primaryEntry = today.main;
  const dayTooltip = (day: ReturnType<typeof getDay>) =>
    [
      day.isToday ? copy.today : "",
      ...day.entries.map((entry) => entry.fullFormatted),
      day.note,
    ]
      .filter(Boolean)
      .join(" · ");
  const openCalendar = () =>
    launchCommand({ name: "calendar-view", type: LaunchType.UserInitiated });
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
        onAction={openCommandPreferences}
      />
      <Action
        title={copy.extensionPrefs}
        icon={Icon.Gear}
        onAction={openExtensionPreferences}
      />
    </ActionPanel>
  );
  const entryActions = (
    entry: ReturnType<typeof getLocalizedDateEntry>,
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
        onAction={openCommandPreferences}
      />
    </ActionPanel>
  );

  // Native stats expose the prominent value typography even on compact cards.
  if (widgetFace === "status") {
    return (
      <Widget.Stats isLoading={isLoadingHolidays} actions={sharedActions}>
        <Widget.Stats.Item
          id="status-today"
          value={numeric(primaryEntry.numericFormatted)}
          title={directional(
            [primaryEntry.weekdayDayMonth, today.note, today.extras]
              .filter(Boolean)
              .join(" · "),
          )}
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

  if (widgetFace === "stats") {
    return (
      <Widget.Stats isLoading={isLoadingHolidays} actions={sharedActions}>
        {today.entries.map((entry, index) => (
          <Widget.Stats.Item
            key={entry.calendar}
            id={`stat-${entry.calendar}`}
            title={directional(
              [entry.weekdayDayMonth, index === 0 ? today.holidayText : ""]
                .filter(Boolean)
                .join(" · "),
            )}
            value={numeric(entry.numericFormatted)}
            fraction={entry.dayOfYearFraction}
            color={today.isOff ? Color.Red : undefined}
            tooltip={dayTooltip(today)}
            actions={entryActions(entry, today.copyText, today.holidayText)}
          />
        ))}
        {today.entries.length === 1 && (
          <Widget.Stats.Item
            id="stat-year-progress"
            title={copy.yearProgress}
            value={`${formatDigitsWithStyle(Math.round(primaryEntry.dayOfYearFraction * 100), numeralStyle, language)}%`}
            fraction={primaryEntry.dayOfYearFraction}
            actions={sharedActions}
          />
        )}
      </Widget.Stats>
    );
  }

  if (widgetFace === "hero") {
    return (
      <Widget.Stats isLoading={isLoadingHolidays} actions={sharedActions}>
        <Widget.Stats.Item
          id="hero-today"
          value={primaryEntry.dayFormatted}
          title={directional(
            `${primaryEntry.weekday} · ${primaryEntry.monthName} ${primaryEntry.yearFormatted}${today.note ? ` · ${today.note}` : ""}`,
          )}
          tooltip={today.note || primaryEntry.fullFormatted}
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
            value={entry.dayFormatted}
            title={directional(`${entry.monthName} ${entry.yearFormatted}`)}
            actions={entryActions(entry, today.copyText, today.holidayText)}
          />
        ))}
      </Widget.Stats>
    );
  }

  // Stats reserve a prominent value for each day, avoiding cropped tile accessories.
  if (widgetFace === "tiles") {
    const days = Array.from({ length: 4 }, (_, index) =>
      getDay(new Date(todayUtc.getTime() + index * 86400000)),
    );
    return (
      <Widget.Stats isLoading={isLoadingHolidays} actions={sharedActions}>
        {days.map((day) => (
          <Widget.Stats.Item
            key={day.id}
            id={day.id}
            value={day.main.dayFormatted}
            title={directional(
              `${day.isToday ? copy.today : language === "en" ? day.main.weekday.slice(0, 3) : day.main.weekday} · ${day.main.monthName}${day.note ? " · •" : ""}`,
            )}
            tooltip={dayTooltip(day)}
            actions={entryActions(day.main, day.copyText, day.holidayText)}
          />
        ))}
      </Widget.Stats>
    );
  }

  // Seven native rows remain accessible by paging even at quarter width.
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
        {weekDays.map((day) => (
          <Widget.List.Item
            key={day.id}
            id={day.id}
            title={directional(
              day.isToday
                ? `${copy.today} · ${day.main.dayFormatted} ${day.main.monthName}`
                : day.main.weekdayDayMonth,
            )}
            accessories={[
              {
                text: {
                  value: day.isToday
                    ? "●"
                    : day.note
                      ? day.isOff
                        ? "●"
                        : "◆"
                      : day.entries
                          .slice(1)
                          .map((entry) => entry.dayFormatted)
                          .join(" · ") || numeric(day.main.numericFormatted),
                  color: day.isToday
                    ? Color.Green
                    : day.isOff
                      ? Color.Red
                      : day.note
                        ? Color.Orange
                        : undefined,
                },
                tooltip: dayTooltip(day),
              },
            ]}
            actions={entryActions(day.main, day.copyText, day.holidayText)}
          />
        ))}
      </Widget.List>
    );
  }

  return (
    <Widget.List
      layout={Widget.List.Layout.Rows}
      isLoading={isLoadingHolidays}
      actions={sharedActions}
    >
      {today.entries.map((entry, index) => (
        <Widget.List.Item
          key={entry.calendar}
          id={`row-${entry.calendar}`}
          title={directional(
            `${entry.weekday} ${numeric(entry.numericFormatted)}`,
          )}
          accessories={
            index === 0 && today.note
              ? [
                  {
                    text: {
                      value: directional(today.note),
                      color: today.isOff ? Color.Red : Color.Orange,
                    },
                    tooltip: today.note,
                  },
                ]
              : undefined
          }
          actions={entryActions(entry, today.copyText, today.holidayText)}
        />
      ))}
    </Widget.List>
  );
}
