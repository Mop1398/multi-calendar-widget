// NOTE: Archived for Early Release v1.1 (marked as "Soon" in ROADMAP_AND_BACKLOG.md).
// Removed from package.json "commands" array until three-way Hijri input + quick-parse UX is finalized.
import {
  Form,
  ActionPanel,
  Action,
  Icon,
  showToast,
  Toast,
  Clipboard,
  getPreferenceValues,
} from "@raycast/api";
import { useState, useMemo } from "react";
import {
  jalaliToGregorian,
  getPersianDate,
  getIslamicDate,
  getGregorianDate,
  getDaysInPersianMonth,
  PERSIAN_MONTHS,
  toPersianDigits,
  isPersianLeapYear,
} from "./utils/date";

interface Preferences {
  hijriOffset?: string;
}

export default function DateConverterCommand() {
  const preferences = getPreferenceValues<Preferences>();
  const offset = parseInt(preferences.hijriOffset || "0", 10) || 0;

  const today = new Date();
  const todayPersian = getPersianDate(today, false);

  const [calendarType, setCalendarType] = useState<"persian" | "gregorian">(
    "persian",
  );
  const [year, setYear] = useState<string>(String(todayPersian.yearNumber));
  const [month, setMonth] = useState<string>(String(todayPersian.monthNumber));
  const [day, setDay] = useState<string>(
    String(parseInt(todayPersian.day, 10)),
  );

  const maxDays = useMemo(() => {
    const y = parseInt(year, 10) || (calendarType === "persian" ? 1405 : 2026);
    const m = parseInt(month, 10) || 1;
    return calendarType === "persian"
      ? getDaysInPersianMonth(y, m)
      : new Date(y, m, 0).getDate();
  }, [calendarType, year, month]);

  const effectiveDay = useMemo(() => {
    const d = parseInt(day, 10);
    if (!d || isNaN(d)) return 1;
    return Math.min(maxDays, Math.max(1, d));
  }, [day, maxDays]);

  const conversionResult = useMemo(() => {
    try {
      const y = parseInt(year, 10);
      const m = parseInt(month, 10);
      const d = effectiveDay;
      if (!y || !m || !d || m < 1 || m > 12) return null;

      const gDate =
        calendarType === "persian"
          ? jalaliToGregorian(y, m, d).date
          : new Date(y, m - 1, d, 12, 0, 0);

      const pInfo = getPersianDate(gDate, true);
      const iInfo = getIslamicDate(gDate, offset, true);
      const gInfo = getGregorianDate(gDate);

      return {
        persian: pInfo,
        islamic: iInfo,
        gregorian: gInfo,
        summary: [
          pInfo.fullFormatted,
          iInfo.fullFormatted,
          gInfo.fullFormatted,
        ].join("\n"),
        leapStatus:
          calendarType === "persian"
            ? isPersianLeapYear(y)
              ? "Leap Year"
              : "Standard Year"
            : "Gregorian",
      };
    } catch {
      return null;
    }
  }, [calendarType, year, month, effectiveDay, offset]);

  const handleCopy = async (text: string) => {
    await Clipboard.copy(text);
    await showToast({
      style: Toast.Style.Success,
      title: "Copied",
      message: text,
    });
  };

  return (
    <Form
      navigationTitle="Date Converter (Soon)"
      actions={
        <ActionPanel>
          {conversionResult && (
            <Action
              title="Copy All Converted Dates"
              icon={Icon.Clipboard}
              onAction={() => handleCopy(conversionResult.summary)}
            />
          )}
        </ActionPanel>
      }
    >
      <Form.Dropdown
        id="calendarType"
        title="Input Calendar"
        value={calendarType}
        onChange={(val) => setCalendarType(val as "persian" | "gregorian")}
      >
        <Form.Dropdown.Item value="persian" title="Persian (Solar Hijri)" />
        <Form.Dropdown.Item value="gregorian" title="Gregorian" />
      </Form.Dropdown>
      <Form.TextField id="year" title="Year" value={year} onChange={setYear} />
      <Form.Dropdown id="month" title="Month" value={month} onChange={setMonth}>
        {(calendarType === "persian"
          ? PERSIAN_MONTHS
          : [
              "Jan",
              "Feb",
              "Mar",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
            ]
        ).map((mName, idx) => (
          <Form.Dropdown.Item
            key={idx + 1}
            value={String(idx + 1)}
            title={`${idx + 1}. ${mName}`}
          />
        ))}
      </Form.Dropdown>
      <Form.Dropdown
        id="day"
        title="Day"
        value={String(effectiveDay)}
        onChange={setDay}
      >
        {Array.from({ length: maxDays }, (_, i) => i + 1).map((d) => (
          <Form.Dropdown.Item
            key={d}
            value={String(d)}
            title={toPersianDigits(d)}
          />
        ))}
      </Form.Dropdown>
      {conversionResult && (
        <>
          <Form.Description
            title="Persian"
            text={conversionResult.persian.fullFormatted}
          />
          <Form.Description
            title="Islamic"
            text={conversionResult.islamic.fullFormatted}
          />
          <Form.Description
            title="Gregorian"
            text={conversionResult.gregorian.fullFormatted}
          />
        </>
      )}
    </Form>
  );
}
