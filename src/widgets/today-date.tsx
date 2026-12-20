import {
  Widget,
  ActionPanel,
  Action,
  Icon,
  environment,
  getPreferenceValues,
  openCommandPreferences,
  openExtensionPreferences,
  launchCommand,
  LaunchType,
} from "@raycast/api";
import {
  AppLanguage,
  AppTheme,
  CalendarSlot,
  CalendarSystem,
  CountryCode,
  FirstDayOfWeek,
  NumeralStyle,
  ResolvedTheme,
  WeekendPreset,
  bidiIsolateLtr,
  bidiRtl,
  escapeXml,
  getHolidaysForMultiDate,
  getLocalizedDateEntry,
  getSeasonalPalette,
  getUiStrings,
  isWeekendJsDay,
  resolveEffectiveTheme,
  toSvgDataUri,
} from "../utils/date";

type WidgetFace = "rows" | "stats" | "tiles" | "status" | "hero" | "week";
type WidgetCalendarOverride = CalendarSystem | "inherit";
type WidgetSlotOverride = CalendarSlot | "inherit";

interface WidgetPreferences {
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
  if (secondary !== "none" && !result.includes(secondary)) {
    result.push(secondary);
  }
  if (tertiary !== "none" && !result.includes(tertiary)) {
    result.push(tertiary);
  }
  return result;
}

function isRtlContext(language: AppLanguage, activeCalendars: CalendarSystem[]): boolean {
  if (language !== "en") return true;
  return activeCalendars.every((c) => c !== "gregorian") && language !== "en";
}

function buildDayTileSvg(options: {
  primaryDay: string;
  weekday: string;
  monthName: string;
  extras: string;
  isToday: boolean;
  isOff: boolean;
  resolvedTheme: ResolvedTheme;
  accentHex: string;
  todayBg: string;
  todayText: string;
  isRtl: boolean;
  badgeText?: string;
}): string {
  const isClassic = options.resolvedTheme === "classic";
  const isLight = options.resolvedTheme === "light" || isClassic;

  let fill = isLight ? "#ffffff" : "#1a2030";
  let stroke = isLight ? "#d4d4d8" : "#2f3850";
  let strokeW = "2";
  let dayColor = isLight ? "#18181b" : "#f8fafc";
  let metaColor = isLight ? "#52525b" : "#94a3b8";
  let extraColor = isLight ? "#3f3f46" : "#cbd5e1";

  if (options.isToday) {
    fill = isClassic ? options.todayBg : isLight ? "#ecfdf5" : "#0b2e24";
    stroke = options.isOff ? "#ef4444" : isClassic ? options.accentHex : "#10b981";
    strokeW = "4";
    dayColor = isClassic ? options.todayText : isLight ? "#047857" : "#6ee7b7";
    metaColor = isClassic ? options.accentHex : isLight ? "#059669" : "#34d399";
    extraColor = dayColor;
  } else if (options.isOff) {
    fill = isLight ? "#fff1f2" : "#2d151d";
    stroke = "#ef4444";
    strokeW = "3";
    dayColor = isLight ? "#dc2626" : "#fca5a5";
    metaColor = isLight ? "#ef4444" : "#f87171";
    extraColor = metaColor;
  }

  const dirAttr = options.isRtl ? 'direction="rtl"' : 'direction="ltr"';
  const line2 = options.extras ? options.extras : options.badgeText || "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96" viewBox="0 0 160 96">
    <rect x="3" y="3" width="154" height="90" rx="16" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"/>
    <text x="80" y="45" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="34" font-weight="900" fill="${dayColor}">${escapeXml(options.primaryDay)}</text>
    <text x="80" y="65" text-anchor="middle" ${dirAttr} font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="${metaColor}">${escapeXml(`${options.weekday} • ${options.monthName.split(" ")[0]}`)}</text>
    ${line2 ? `<text x="80" y="83" text-anchor="middle" ${dirAttr} font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700" fill="${extraColor}">${escapeXml(line2)}</text>` : ""}
  </svg>`;
  return toSvgDataUri(svg);
}

function buildHeroDaySvg(options: {
  dayFormatted: string;
  weekday: string;
  monthName: string;
  yearFormatted: string;
  extras: string;
  holidayLine: string;
  monthProgress: number;
  isOff: boolean;
  resolvedTheme: ResolvedTheme;
  accentHex: string;
  todayBg: string;
  todayText: string;
  isRtl: boolean;
}): string {
  const isClassic = options.resolvedTheme === "classic";
  const isLight = options.resolvedTheme === "light" || isClassic;

  const fill = isClassic ? options.todayBg : isLight ? "#f8fafc" : "#141a28";
  const border = options.isOff ? "#ef4444" : isClassic ? options.accentHex : isLight ? "#10b981" : "#34d399";
  const dayColor = options.isOff
    ? isLight ? "#dc2626" : "#fca5a5"
    : isClassic ? options.todayText : isLight ? "#0f172a" : "#ffffff";
  const subColor = isClassic ? options.accentHex : isLight ? "#334155" : "#cbd5e1";
  const mutedColor = isLight ? "#64748b" : "#94a3b8";
  const barTrack = isLight ? "#e2e8f0" : "#263047";
  const barFill = options.isOff ? "#ef4444" : isClassic ? options.accentHex : "#10b981";
  const barW = Math.max(12, Math.round(330 * Math.min(1, Math.max(0.04, options.monthProgress))));
  const dirAttr = options.isRtl ? 'direction="rtl"' : 'direction="ltr"';

  const bigBoxX = options.isRtl ? 390 : 18;
  const infoX = options.isRtl ? 372 : 148;
  const infoAnchor = options.isRtl ? "start" : "start";
  const barX = options.isRtl ? 42 : 148;
  const clipHoliday = options.holidayLine.length > 42 ? options.holidayLine.slice(0, 41) + "…" : options.holidayLine;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="120" viewBox="0 0 520 120">
    <rect x="3" y="3" width="514" height="114" rx="20" fill="${fill}" stroke="${border}" stroke-width="3.5"/>
    <rect x="${bigBoxX}" y="16" width="112" height="88" rx="16" fill="${isLight ? "#ffffff" : "#1d2538"}" stroke="${border}" stroke-opacity="0.45" stroke-width="1.5"/>
    <text x="${bigBoxX + 56}" y="76" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="52" font-weight="900" fill="${dayColor}">${escapeXml(options.dayFormatted)}</text>
    <text x="${infoX}" y="38" text-anchor="${infoAnchor}" ${dirAttr} font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="${dayColor}">${escapeXml(`${options.weekday} • ${options.monthName} ${options.yearFormatted}`)}</text>
    ${options.extras ? `<text x="${infoX}" y="60" text-anchor="${infoAnchor}" ${dirAttr} font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="700" fill="${subColor}">${escapeXml(options.extras)}</text>` : ""}
    ${clipHoliday ? `<text x="${infoX}" y="80" text-anchor="${infoAnchor}" ${dirAttr} font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="${options.isOff ? "#ef4444" : mutedColor}">${escapeXml(clipHoliday)}</text>` : ""}
    <rect x="${barX}" y="94" width="330" height="7" rx="3.5" fill="${barTrack}"/>
    <rect x="${barX}" y="94" width="${barW}" height="7" rx="3.5" fill="${barFill}"/>
  </svg>`;
  return toSvgDataUri(svg);
}

function buildWeekRibbonSvg(options: {
  days: Array<{
    weekdayShort: string;
    primaryDay: string;
    extras: string;
    isToday: boolean;
    isOff: boolean;
  }>;
  resolvedTheme: ResolvedTheme;
  accentHex: string;
  todayBg: string;
  todayText: string;
  isRtl: boolean;
}): string {
  const isClassic = options.resolvedTheme === "classic";
  const isLight = options.resolvedTheme === "light" || isClassic;
  const ordered = options.isRtl ? [...options.days].reverse() : options.days;

  const colW = 72;
  const gap = 6;
  const padX = 10;
  const totalW = padX * 2 + colW * 7 + gap * 6; // 560
  const totalH = 98;
  const bg = isLight ? "#f8fafc" : "#121723";
  const outerBorder = isLight ? "#e2e8f0" : "#253047";

  const cellsSvg = ordered
    .map((d, idx) => {
      const x = padX + idx * (colW + gap);
      let fill = isLight ? "#ffffff" : "#1a2030";
      let stroke = isLight ? "#e2e8f0" : "#2a3349";
      let strokeW = "1.5";
      let numColor = isLight ? "#18181b" : "#f8fafc";
      let labelColor = isLight ? "#64748b" : "#94a3b8";
      let extraColor = isLight ? "#475569" : "#cbd5e1";

      if (d.isToday) {
        fill = isClassic ? options.todayBg : isLight ? "#ecfdf5" : "#0b2e24";
        stroke = d.isOff ? "#ef4444" : isClassic ? options.accentHex : "#10b981";
        strokeW = "2.5";
        numColor = isClassic ? options.todayText : isLight ? "#047857" : "#6ee7b7";
        labelColor = numColor;
        extraColor = numColor;
      } else if (d.isOff) {
        fill = isLight ? "#fff1f2" : "#2b151d";
        stroke = "#ef4444";
        strokeW = "1.8";
        numColor = isLight ? "#dc2626" : "#fca5a5";
        labelColor = isLight ? "#ef4444" : "#f87171";
        extraColor = labelColor;
      }

      return `<g>
        <rect x="${x}" y="8" width="${colW}" height="82" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"/>
        <text x="${x + colW / 2}" y="27" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="${labelColor}">${escapeXml(d.weekdayShort)}</text>
        <text x="${x + colW / 2}" y="58" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="26" font-weight="900" fill="${numColor}">${escapeXml(d.primaryDay)}</text>
        ${d.extras ? `<text x="${x + colW / 2}" y="79" text-anchor="middle" font-family="Tahoma, Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="700" fill="${extraColor}">${escapeXml(d.extras)}</text>` : ""}
      </g>`;
    })
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
    <rect x="1" y="1" width="${totalW - 2}" height="${totalH - 2}" rx="16" fill="${bg}" stroke="${outerBorder}" stroke-width="1.5"/>
    ${cellsSvg}
  </svg>`;
  return toSvgDataUri(svg);
}

export default function TodayDateWidget() {
  const prefs = getPreferenceValues<WidgetPreferences>();
  const language: AppLanguage = prefs.language || "en";
  const numeralStyle: NumeralStyle = prefs.numeralStyle || "auto";
  const themePref: AppTheme = prefs.theme || "auto";
  const resolvedTheme = resolveEffectiveTheme(themePref, environment.appearance);

  const globalPrimary: CalendarSystem = prefs.primaryCalendar || "persian";
  const globalSecondary: CalendarSlot = prefs.secondaryCalendar || "gregorian";
  const globalTertiary: CalendarSlot = prefs.tertiaryCalendar || "islamic";

  const primaryCalendar: CalendarSystem =
    prefs.widgetPrimaryCalendar && prefs.widgetPrimaryCalendar !== "inherit"
      ? prefs.widgetPrimaryCalendar
      : globalPrimary;
  const secondaryCalendar: CalendarSlot =
    prefs.widgetSecondaryCalendar && prefs.widgetSecondaryCalendar !== "inherit"
      ? prefs.widgetSecondaryCalendar
      : globalSecondary;
  const tertiaryCalendar: CalendarSlot =
    prefs.widgetTertiaryCalendar && prefs.widgetTertiaryCalendar !== "inherit"
      ? prefs.widgetTertiaryCalendar
      : globalTertiary;

  const firstDayOfWeek: FirstDayOfWeek = prefs.firstDayOfWeek || "saturday";
  const weekendDays: WeekendPreset = prefs.weekendDays || "fri";
  const holidayCountry: CountryCode = prefs.holidayCountry || "IR";
  const hijriOffset = parseInt(prefs.hijriOffset || "0", 10) || 0;
  const widgetFace: WidgetFace = prefs.widgetFace || "rows";

  const copy = getUiStrings(language);
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0));

  const activeCalendars = getOrderedActiveCalendars(primaryCalendar, secondaryCalendar, tertiaryCalendar);
  const isRtl = isRtlContext(language, activeCalendars);
  const entries = activeCalendars.map((cal, idx) =>
    getLocalizedDateEntry(cal, todayUtc, language, hijriOffset, idx === 0 ? numeralStyle : "auto"),
  );
  const primaryEntry = entries[0];
  const palette = getSeasonalPalette(primaryCalendar, primaryEntry.monthNumber, todayUtc);
  const todayHolidays = getHolidaysForMultiDate(todayUtc, holidayCountry, hijriOffset);
  const todayIsHoliday = todayHolidays.some((h) => h.isHoliday);
  const todayIsWeekend = isWeekendJsDay(todayUtc.getUTCDay(), weekendDays);
  const todayIsOff = todayIsHoliday || todayIsWeekend;
  const todayHolidayText = todayHolidays.map((h) => h.title).join(" · ");
  const combinedCopyText = entries.map((e) => e.fullFormatted).join(" | ");

  const sharedActions = (
    <ActionPanel>
      <ActionPanel.Section>
        <Action.CopyToClipboard title={copy.copyAll} content={combinedCopyText} />
        <Action
          title={copy.openCalendar}
          icon={Icon.Calendar}
          onAction={() => launchCommand({ name: "calendar-view", type: LaunchType.UserInitiated })}
        />
      </ActionPanel.Section>
      <ActionPanel.Section>
        <Action title={copy.configureWidget} icon={Icon.AppWindowGrid2x2} onAction={openCommandPreferences} />
        <Action title={copy.extensionPrefs} icon={Icon.Gear} onAction={openExtensionPreferences} />
      </ActionPanel.Section>
    </ActionPanel>
  );

  // FACE 1: STATUS (BiDi-safe single-glance with holiday cue)
  if (widgetFace === "status") {
    const formatBidi = (text: string, cal: CalendarSystem) =>
      cal === "gregorian" && language === "en" ? bidiIsolateLtr(text) : isRtl ? bidiRtl(text) : text;

    const mainTitle = formatBidi(primaryEntry.weekdayDayMonth, primaryEntry.calendar);
    const subParts = entries.slice(1).map((e) => {
      const compact = `${e.dayFormatted} ${e.monthName.split(" ")[0]}`;
      return formatBidi(compact, e.calendar);
    });
    if (todayHolidayText) {
      subParts.push(bidiRtl(todayHolidayText));
    } else if (subParts.length === 0) {
      subParts.push(bidiIsolateLtr(primaryEntry.numericFormatted));
    }
    const subtitle = subParts.join("  •  ");

    return (
      <Widget.Status
        title={mainTitle}
        subtitle={subtitle}
        isLoading={false}
        actions={sharedActions}
      />
    );
  }

  // FACE 2: STATS (No duplicate day number, no calendar type label)
  if (widgetFace === "stats") {
    return (
      <Widget.Stats isLoading={false} actions={sharedActions}>
        {entries.map((entry) => (
          <Widget.Stats.Item
            key={entry.calendar}
            id={`stat-${entry.calendar}`}
            title={entry.weekdayDayMonth}
            value={entry.numericFormatted}
            fraction={entry.dayOfYearFraction}
            actions={
              <ActionPanel>
                <Action.CopyToClipboard title={`${copy.copyNumeric} (${entry.numericFormatted})`} content={entry.numericFormatted} />
                <Action.CopyToClipboard title={`${copy.copyFull} (${entry.fullFormatted})`} content={entry.fullFormatted} />
                <Action title={copy.openCalendar} icon={Icon.Calendar} onAction={() => launchCommand({ name: "calendar-view", type: LaunchType.UserInitiated })} />
                <Action title={copy.configureWidget} icon={Icon.AppWindowGrid2x2} onAction={openCommandPreferences} />
              </ActionPanel>
            }
          />
        ))}
        {entries.length === 1 && (
          <Widget.Stats.Item
            id="stat-year-progress"
            title={copy.yearProgress}
            value={`${Math.round(primaryEntry.dayOfYearFraction * 100)}%`}
            fraction={primaryEntry.dayOfYearFraction}
            actions={sharedActions}
          />
        )}
      </Widget.Stats>
    );
  }

  // FACE 3: TILES (4-Day custom SVG strip — no tiny Raycast icons, red border on off/holiday)
  if (widgetFace === "tiles") {
    const fourDays = [0, 1, 2, 3].map((offsetDay) => {
      const target = new Date(todayUtc.getTime() + offsetDay * 86400000);
      const dayEntries = activeCalendars.map((cal, idx) =>
        getLocalizedDateEntry(cal, target, language, hijriOffset, idx === 0 ? numeralStyle : "auto"),
      );
      const main = dayEntries[0];
      const extras = dayEntries
        .slice(1)
        .map((e) => `${e.dayFormatted} ${e.monthName.split(" ")[0]}`)
        .join(" • ");
      const dayHols = getHolidaysForMultiDate(target, holidayCountry, hijriOffset);
      const isOff = dayHols.some((h) => h.isHoliday) || isWeekendJsDay(target.getUTCDay(), weekendDays);
      const tileUri = buildDayTileSvg({
        primaryDay: main.dayFormatted,
        weekday: offsetDay === 0 ? copy.today : main.weekday,
        monthName: main.monthName,
        extras,
        isToday: offsetDay === 0,
        isOff,
        resolvedTheme,
        accentHex: palette.accentHex,
        todayBg: palette.todayBg,
        todayText: palette.todayText,
        isRtl,
        badgeText: dayHols[0]?.title ? dayHols[0].title.slice(0, 18) : undefined,
      });

      return {
        offsetDay,
        main,
        tileUri,
        copyLine: dayEntries.map((e) => e.numericFormatted).join(" | "),
      };
    });

    return (
      <Widget.List layout={Widget.List.Layout.Tiles} isLoading={false} actions={sharedActions}>
        {fourDays.map((item) => (
          <Widget.List.Item
            key={`tile-${item.offsetDay}`}
            id={`tile-${item.offsetDay}`}
            title=""
            icon={{ source: item.tileUri }}
            actions={
              <ActionPanel>
                <Action.CopyToClipboard title={`${copy.copyFull} (${item.main.fullFormatted})`} content={item.main.fullFormatted} />
                <Action.CopyToClipboard title={copy.copyAll} content={item.copyLine} />
                <Action title={copy.openCalendar} icon={Icon.Calendar} onAction={() => launchCommand({ name: "calendar-view", type: LaunchType.UserInitiated })} />
                <Action title={copy.configureWidget} icon={Icon.AppWindowGrid2x2} onAction={openCommandPreferences} />
              </ActionPanel>
            }
          />
        ))}
      </Widget.List>
    );
  }

  // FACE 4: BIG HERO DAY (Dominant single-focus SVG card)
  if (widgetFace === "hero") {
    const extras = entries
      .slice(1)
      .map((e) => `${e.dayFormatted} ${e.monthName} ${e.yearFormatted}`)
      .join("  •  ");
    const heroUri = buildHeroDaySvg({
      dayFormatted: primaryEntry.dayFormatted,
      weekday: primaryEntry.weekday,
      monthName: primaryEntry.monthName,
      yearFormatted: primaryEntry.yearFormatted,
      extras,
      holidayLine: todayHolidayText || (todayIsWeekend ? copy.weekend : ""),
      monthProgress: primaryEntry.monthProgressFraction,
      isOff: todayIsOff,
      resolvedTheme,
      accentHex: palette.accentHex,
      todayBg: palette.todayBg,
      todayText: palette.todayText,
      isRtl,
    });

    return (
      <Widget.List layout={Widget.List.Layout.Tiles} isLoading={false} actions={sharedActions}>
        <Widget.List.Item
          id="hero-today"
          title=""
          icon={{ source: heroUri }}
          actions={sharedActions}
        />
      </Widget.List>
    );
  }

  // FACE 5: 7-DAY WEEK RIBBON (Current week starting from firstDayOfWeek)
  if (widgetFace === "week") {
    const startJsDay =
      firstDayOfWeek === "sunday" ? 0 : firstDayOfWeek === "monday" ? 1 : firstDayOfWeek === "friday" ? 5 : 6;
    const diff = (todayUtc.getUTCDay() - startJsDay + 7) % 7;
    const weekStart = new Date(todayUtc.getTime() - diff * 86400000);
    const shortLabels: Record<AppLanguage, string[]> = {
      en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      fa: ["ی", "د", "س", "چ", "پ", "ج", "ش"],
      ar: ["أح", "إث", "ث", "أر", "خ", "ج", "س"],
    };

    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const target = new Date(weekStart.getTime() + i * 86400000);
      const dayEntries = activeCalendars.map((cal, idx) =>
        getLocalizedDateEntry(cal, target, language, hijriOffset, idx === 0 ? numeralStyle : "auto"),
      );
      const hols = getHolidaysForMultiDate(target, holidayCountry, hijriOffset);
      const isOff = hols.some((h) => h.isHoliday) || isWeekendJsDay(target.getUTCDay(), weekendDays);
      const extras = dayEntries
        .slice(1)
        .map((e) => e.dayFormatted)
        .join(" • ");
      return {
        weekdayShort: shortLabels[language][target.getUTCDay()],
        primaryDay: dayEntries[0].dayFormatted,
        extras,
        isToday: i === diff,
        isOff,
      };
    });

    const ribbonUri = buildWeekRibbonSvg({
      days: weekDays,
      resolvedTheme,
      accentHex: palette.accentHex,
      todayBg: palette.todayBg,
      todayText: palette.todayText,
      isRtl,
    });

    return (
      <Widget.List layout={Widget.List.Layout.Tiles} isLoading={false} actions={sharedActions}>
        <Widget.List.Item
          id="week-ribbon"
          title=""
          icon={{ source: ribbonUri }}
          actions={sharedActions}
        />
      </Widget.List>
    );
  }

  // FACE 6: ROWS (Clean text-only 1-3 lines — no icons, no calendar type labels)
  return (
    <Widget.List layout={Widget.List.Layout.Rows} isLoading={false} actions={sharedActions}>
      {entries.map((entry, idx) => {
        const displayTitle = entries.length <= 2 ? entry.fullFormatted : entry.weekdayDayMonth;
        const rowTitle = isRtl ? bidiRtl(displayTitle) : displayTitle;
        const accessoryText =
          idx === 0 && todayHolidayText
            ? `${todayHolidayText.slice(0, 18)} • ${entry.numericFormatted}`
            : entry.numericFormatted;

        return (
          <Widget.List.Item
            key={entry.calendar}
            id={`row-${entry.calendar}`}
            title={rowTitle}
            accessories={[{ text: accessoryText }]}
            actions={
              <ActionPanel>
                <Action.CopyToClipboard title={`${copy.copyNumeric} (${entry.numericFormatted})`} content={entry.numericFormatted} />
                <Action.CopyToClipboard title={`${copy.copyFull} (${entry.fullFormatted})`} content={entry.fullFormatted} />
                <Action.CopyToClipboard title={copy.copyAll} content={combinedCopyText} />
                <Action title={copy.openCalendar} icon={Icon.Calendar} onAction={() => launchCommand({ name: "calendar-view", type: LaunchType.UserInitiated })} />
                <Action title={copy.configureWidget} icon={Icon.AppWindowGrid2x2} onAction={openCommandPreferences} />
                <Action title={copy.extensionPrefs} icon={Icon.Gear} onAction={openExtensionPreferences} />
              </ActionPanel>
            }
          />
        );
      })}
    </Widget.List>
  );
}