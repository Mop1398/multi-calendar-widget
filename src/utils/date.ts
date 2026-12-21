import iranHolidayData from "./iran-holidays.json";

export type FirstDayOfWeek = "saturday" | "sunday" | "monday" | "friday";
export type WeekendPreset =
  "fri" | "thu-fri" | "fri-sat" | "sat-sun" | "sun" | "none";
export type CalendarSystem = "persian" | "islamic" | "gregorian";
export type CalendarSlot = CalendarSystem | "none";
export type AppLanguage = "en" | "fa" | "ar";
export type NumeralStyle = "auto" | "latin" | "persian" | "arabic";
export type AppTheme = "auto" | "classic" | "light" | "dark";
export type ResolvedTheme = "classic" | "light" | "dark";
export type SeasonKey = "spring" | "summer" | "autumn" | "winter";
export type CountryCode =
  "IR" | "SA" | "EG" | "IQ" | "JO" | "AE" | "QA" | "KW" | "US" | "GB" | "NONE";

export interface HolidayEvent {
  title: string;
  isHoliday: boolean;
  country: Exclude<CountryCode, "NONE">;
  calendar: CalendarSystem;
}

export interface SeasonalPalette {
  key: SeasonKey;
  label: Record<AppLanguage, string>;
  cardBg: string;
  cardBorder: string;
  headerBg: string;
  headerText: string;
  weekendHeaderText: string;
  titleText: string;
  subText: string;
  cellBg: string;
  cellBorder: string;
  cellText: string;
  todayBg: string;
  todayBorder: string;
  todayText: string;
  accentHex: string;
}

export interface PersianDateInfo {
  fullFormatted: string;
  shortFormatted: string;
  weekday: string;
  day: string;
  month: string;
  monthNumber: number;
  year: string;
  yearNumber: number;
  isLeapYear: boolean;
  season: string;
  dayOfYear: number;
  daysRemainingInYear: number;
}

export interface IslamicDateInfo {
  fullFormatted: string;
  shortFormatted: string;
  weekday: string;
  day: string;
  month: string;
  monthNumber: number;
  year: string;
  yearNumber: number;
  hijriOffsetApplied: number;
}

export interface GregorianDateInfo {
  fullFormatted: string;
  isoFormatted: string;
  shortFormatted: string;
  weekday: string;
  day: string;
  month: string;
  monthNumber: number;
  year: string;
  yearNumber: number;
  isLeapYear: boolean;
}

export interface SeasonInfo {
  name: string;
  englishName: string;
  months: string[];
  totalDays: number;
  dayInSeason: number;
  progressPercent: number;
}

export interface MultiCalendarCell {
  primaryDay: number;
  primaryDayFormatted: string;
  secondaryDayFormatted: string;
  tertiaryDayFormatted: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  isFriday: boolean;
  isWeekend: boolean;
  isHoliday: boolean;
  holidays: HolidayEvent[];
  holidaySummary: string;
  weekdayLabel: string;
  weekdayIndex: number;
  jsDay: number;
  fullDate: Date;
  persianFormatted: string;
  islamicFormatted: string;
  gregorianFormatted: string;
  persianNumeric: string;
  islamicNumeric: string;
  gregorianNumeric: string;
}

export interface MultiCalendarMonthData {
  primaryCalendar: CalendarSystem;
  secondaryCalendar: CalendarSlot;
  tertiaryCalendar: CalendarSlot;
  language: AppLanguage;
  numeralStyle: NumeralStyle;
  year: number;
  yearFormatted: string;
  month: number;
  monthName: string;
  totalDays: number;
  secondarySpan: string;
  tertiarySpan: string;
  seasonKey: SeasonKey;
  seasonPalette: SeasonalPalette;
  weekdayHeaders: Array<{
    key: string;
    label: string;
    shortLabel: string;
    jsDay: number;
  }>;
  days: MultiCalendarCell[];
  gridCells: MultiCalendarCell[];
  monthHolidaysCount: number;
  monthHolidaySummary: string;
  isRtl: boolean;
}

export const SUPPORTED_COUNTRIES: Array<{
  code: CountryCode;
  name: string;
  englishName: string;
  arabicName: string;
  defaultWeekend: WeekendPreset;
  supportsNager: boolean;
}> = [
  {
    code: "IR",
    name: "ایران",
    englishName: "Iran",
    arabicName: "إيران",
    defaultWeekend: "fri",
    supportsNager: false,
  },
  {
    code: "SA",
    name: "عربستان سعودی",
    englishName: "Saudi Arabia",
    arabicName: "السعودية",
    defaultWeekend: "fri-sat",
    supportsNager: false,
  },
  {
    code: "EG",
    name: "مصر",
    englishName: "Egypt",
    arabicName: "مصر",
    defaultWeekend: "fri-sat",
    supportsNager: true,
  },
  {
    code: "IQ",
    name: "عراق",
    englishName: "Iraq",
    arabicName: "العراق",
    defaultWeekend: "fri-sat",
    supportsNager: true,
  },
  {
    code: "JO",
    name: "اردن",
    englishName: "Jordan",
    arabicName: "الأردن",
    defaultWeekend: "fri-sat",
    supportsNager: false,
  },
  {
    code: "AE",
    name: "امارات",
    englishName: "UAE",
    arabicName: "الإمارات",
    defaultWeekend: "sat-sun",
    supportsNager: false,
  },
  {
    code: "QA",
    name: "قطر",
    englishName: "Qatar",
    arabicName: "قطر",
    defaultWeekend: "fri-sat",
    supportsNager: false,
  },
  {
    code: "KW",
    name: "کویت",
    englishName: "Kuwait",
    arabicName: "الكويت",
    defaultWeekend: "fri-sat",
    supportsNager: false,
  },
  {
    code: "US",
    name: "آمریکا",
    englishName: "United States",
    arabicName: "الولايات المتحدة",
    defaultWeekend: "sat-sun",
    supportsNager: true,
  },
  {
    code: "GB",
    name: "بریتانیا",
    englishName: "United Kingdom",
    arabicName: "المملكة المتحدة",
    defaultWeekend: "sat-sun",
    supportsNager: true,
  },
  {
    code: "NONE",
    name: "بدون تعطیلات",
    englishName: "None",
    arabicName: "بدون عطلات",
    defaultWeekend: "fri",
    supportsNager: false,
  },
];

export const IRAN_SOLAR_HOLIDAYS: Record<string, HolidayEvent[]> = {
  "1-1": [
    { title: "جشن نوروز", isHoliday: true, country: "IR", calendar: "persian" },
  ],
  "1-2": [
    {
      title: "عید نوروز (روز دوم)",
      isHoliday: true,
      country: "IR",
      calendar: "persian",
    },
  ],
  "1-3": [
    {
      title: "عید نوروز (روز سوم)",
      isHoliday: true,
      country: "IR",
      calendar: "persian",
    },
  ],
  "1-4": [
    {
      title: "عید نوروز (روز چهارم)",
      isHoliday: true,
      country: "IR",
      calendar: "persian",
    },
  ],
  "1-12": [
    {
      title: "روز جمهوری اسلامی",
      isHoliday: true,
      country: "IR",
      calendar: "persian",
    },
  ],
  "1-13": [
    {
      title: "روز طبیعت (سیزده‌بدر)",
      isHoliday: true,
      country: "IR",
      calendar: "persian",
    },
  ],
  "2-28": [
    {
      title: "بزرگداشت خیام",
      isHoliday: false,
      country: "IR",
      calendar: "persian",
    },
  ],
  "3-14": [
    {
      title: "رحلت امام خمینی",
      isHoliday: true,
      country: "IR",
      calendar: "persian",
    },
  ],
  "3-15": [
    {
      title: "قیام ۱۵ خرداد",
      isHoliday: true,
      country: "IR",
      calendar: "persian",
    },
  ],
  "7-7": [
    {
      title: "روز کوروش بزرگ",
      isHoliday: false,
      country: "IR",
      calendar: "persian",
    },
  ],
  "7-20": [
    {
      title: "بزرگداشت حافظ",
      isHoliday: false,
      country: "IR",
      calendar: "persian",
    },
  ],
  "9-30": [
    { title: "شب یلدا", isHoliday: false, country: "IR", calendar: "persian" },
  ],
  "11-22": [
    {
      title: "پیروزی انقلاب اسلامی",
      isHoliday: true,
      country: "IR",
      calendar: "persian",
    },
  ],
  "12-29": [
    {
      title: "ملی شدن صنعت نفت",
      isHoliday: true,
      country: "IR",
      calendar: "persian",
    },
  ],
};

export const ISLAMIC_HOLIDAYS: Record<string, HolidayEvent[]> = {
  "1-1": [
    {
      title: "رأس السنة الهجرية",
      isHoliday: true,
      country: "EG",
      calendar: "islamic",
    },
    {
      title: "رأس السنة الهجرية",
      isHoliday: true,
      country: "IQ",
      calendar: "islamic",
    },
    {
      title: "رأس السنة الهجرية",
      isHoliday: true,
      country: "JO",
      calendar: "islamic",
    },
    {
      title: "رأس السنة الهجرية",
      isHoliday: true,
      country: "AE",
      calendar: "islamic",
    },
    {
      title: "رأس السنة الهجرية",
      isHoliday: true,
      country: "KW",
      calendar: "islamic",
    },
  ],
  "1-9": [
    {
      title: "تاسوعای حسینی",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
  ],
  "1-10": [
    {
      title: "عاشورای حسینی",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
    {
      title: "يوم عاشوراء",
      isHoliday: true,
      country: "IQ",
      calendar: "islamic",
    },
    {
      title: "يوم عاشوراء",
      isHoliday: false,
      country: "SA",
      calendar: "islamic",
    },
  ],
  "2-20": [
    {
      title: "اربعین حسینی",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
    {
      title: "زيارة الأربعين",
      isHoliday: true,
      country: "IQ",
      calendar: "islamic",
    },
  ],
  "2-28": [
    {
      title: "رحلت پیامبر اکرم و امام حسن",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
  ],
  "2-29": [
    {
      title: "شهادت امام رضا (ع)",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
  ],
  "3-8": [
    {
      title: "شهادت امام حسن عسکری",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
  ],
  "3-12": [
    {
      title: "المولد النبوي الشريف",
      isHoliday: true,
      country: "EG",
      calendar: "islamic",
    },
    {
      title: "المولد النبوي الشريف",
      isHoliday: true,
      country: "IQ",
      calendar: "islamic",
    },
    {
      title: "المولد النبوي الشريف",
      isHoliday: true,
      country: "JO",
      calendar: "islamic",
    },
    {
      title: "المولد النبوي الشريف",
      isHoliday: true,
      country: "AE",
      calendar: "islamic",
    },
    {
      title: "المولد النبوي الشريف",
      isHoliday: true,
      country: "KW",
      calendar: "islamic",
    },
    {
      title: "المولد النبوي الشريف",
      isHoliday: false,
      country: "SA",
      calendar: "islamic",
    },
  ],
  "3-17": [
    {
      title: "میلاد پیامبر اکرم و امام صادق",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
  ],
  "6-3": [
    {
      title: "شهادت حضرت فاطمه زهرا",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
  ],
  "7-13": [
    {
      title: "ولادت امام علی / روز پدر",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
  ],
  "7-27": [
    {
      title: "مبعث حضرت رسول اکرم",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
    {
      title: "الإسراء والمعراج",
      isHoliday: true,
      country: "JO",
      calendar: "islamic",
    },
    {
      title: "الإسراء والمعراج",
      isHoliday: true,
      country: "KW",
      calendar: "islamic",
    },
  ],
  "8-15": [
    {
      title: "ولادت حضرت مهدی (نیمه شعبان)",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
  ],
  "9-21": [
    {
      title: "شهادت حضرت علی (ع)",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
  ],
  "10-1": [
    {
      title: "عید سعید فطر",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
    {
      title: "عيد الفطر المبارك",
      isHoliday: true,
      country: "SA",
      calendar: "islamic",
    },
    {
      title: "عيد الفطر المبارك",
      isHoliday: true,
      country: "EG",
      calendar: "islamic",
    },
    {
      title: "عيد الفطر المبارك",
      isHoliday: true,
      country: "IQ",
      calendar: "islamic",
    },
    {
      title: "عيد الفطر المبارك",
      isHoliday: true,
      country: "JO",
      calendar: "islamic",
    },
    {
      title: "عيد الفطر المبارك",
      isHoliday: true,
      country: "AE",
      calendar: "islamic",
    },
    {
      title: "عيد الفطر المبارك",
      isHoliday: true,
      country: "QA",
      calendar: "islamic",
    },
    {
      title: "عيد الفطر المبارك",
      isHoliday: true,
      country: "KW",
      calendar: "islamic",
    },
  ],
  "10-2": [
    {
      title: "تعطیلات عید فطر",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
    {
      title: "إجازة عيد الفطر",
      isHoliday: true,
      country: "SA",
      calendar: "islamic",
    },
    {
      title: "إجازة عيد الفطر",
      isHoliday: true,
      country: "EG",
      calendar: "islamic",
    },
    {
      title: "إجازة عيد الفطر",
      isHoliday: true,
      country: "IQ",
      calendar: "islamic",
    },
    {
      title: "إجازة عيد الفطر",
      isHoliday: true,
      country: "JO",
      calendar: "islamic",
    },
    {
      title: "إجازة عيد الفطر",
      isHoliday: true,
      country: "AE",
      calendar: "islamic",
    },
    {
      title: "إجازة عيد الفطر",
      isHoliday: true,
      country: "QA",
      calendar: "islamic",
    },
    {
      title: "إجازة عيد الفطر",
      isHoliday: true,
      country: "KW",
      calendar: "islamic",
    },
  ],
  "10-25": [
    {
      title: "شهادت امام جعفر صادق",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
  ],
  "12-9": [
    { title: "يوم عرفة", isHoliday: true, country: "SA", calendar: "islamic" },
    {
      title: "وقفة عرفات",
      isHoliday: true,
      country: "EG",
      calendar: "islamic",
    },
    { title: "يوم عرفة", isHoliday: true, country: "JO", calendar: "islamic" },
    { title: "يوم عرفة", isHoliday: true, country: "AE", calendar: "islamic" },
    { title: "يوم عرفة", isHoliday: true, country: "QA", calendar: "islamic" },
    { title: "يوم عرفة", isHoliday: true, country: "KW", calendar: "islamic" },
  ],
  "12-10": [
    {
      title: "عید سعید قربان",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
    {
      title: "عيد الأضحى المبارك",
      isHoliday: true,
      country: "SA",
      calendar: "islamic",
    },
    {
      title: "عيد الأضحى المبارك",
      isHoliday: true,
      country: "EG",
      calendar: "islamic",
    },
    {
      title: "عيد الأضحى المبارك",
      isHoliday: true,
      country: "IQ",
      calendar: "islamic",
    },
    {
      title: "عيد الأضحى المبارك",
      isHoliday: true,
      country: "JO",
      calendar: "islamic",
    },
    {
      title: "عيد الأضحى المبارك",
      isHoliday: true,
      country: "AE",
      calendar: "islamic",
    },
    {
      title: "عيد الأضحى المبارك",
      isHoliday: true,
      country: "QA",
      calendar: "islamic",
    },
    {
      title: "عيد الأضحى المبارك",
      isHoliday: true,
      country: "KW",
      calendar: "islamic",
    },
  ],
  "12-18": [
    {
      title: "عید سعید غدیر خم",
      isHoliday: true,
      country: "IR",
      calendar: "islamic",
    },
    {
      title: "عيد الغدير",
      isHoliday: true,
      country: "IQ",
      calendar: "islamic",
    },
  ],
};

export const GREGORIAN_HOLIDAYS: Record<string, HolidayEvent[]> = {
  "1-1": [
    {
      title: "New Year's Day",
      isHoliday: true,
      country: "US",
      calendar: "gregorian",
    },
    {
      title: "New Year's Day",
      isHoliday: true,
      country: "GB",
      calendar: "gregorian",
    },
    {
      title: "رأس السنة الميلادية",
      isHoliday: true,
      country: "EG",
      calendar: "gregorian",
    },
    {
      title: "رأس السنة الميلادية",
      isHoliday: true,
      country: "IQ",
      calendar: "gregorian",
    },
    {
      title: "رأس السنة الميلادية",
      isHoliday: true,
      country: "JO",
      calendar: "gregorian",
    },
    {
      title: "رأس السنة الميلادية",
      isHoliday: true,
      country: "AE",
      calendar: "gregorian",
    },
    {
      title: "رأس السنة الميلادية",
      isHoliday: true,
      country: "KW",
      calendar: "gregorian",
    },
  ],
  "1-6": [
    {
      title: "عيد الجيش العراقي",
      isHoliday: true,
      country: "IQ",
      calendar: "gregorian",
    },
  ],
  "1-7": [
    {
      title: "عيد الميلاد المجيد",
      isHoliday: true,
      country: "EG",
      calendar: "gregorian",
    },
  ],
  "1-25": [
    {
      title: "عيد الشرطة وثورة ٢٥ يناير",
      isHoliday: true,
      country: "EG",
      calendar: "gregorian",
    },
  ],
  "2-22": [
    {
      title: "يوم التأسيس السعودي",
      isHoliday: true,
      country: "SA",
      calendar: "gregorian",
    },
  ],
  "2-25": [
    {
      title: "العيد الوطني الكويتي",
      isHoliday: true,
      country: "KW",
      calendar: "gregorian",
    },
  ],
  "2-26": [
    {
      title: "يوم التحرير الكويتي",
      isHoliday: true,
      country: "KW",
      calendar: "gregorian",
    },
  ],
  "3-21": [
    {
      title: "عيد نوروز",
      isHoliday: true,
      country: "IQ",
      calendar: "gregorian",
    },
  ],
  "4-25": [
    {
      title: "عيد تحرير سيناء",
      isHoliday: true,
      country: "EG",
      calendar: "gregorian",
    },
  ],
  "5-1": [
    {
      title: "عيد العمال",
      isHoliday: true,
      country: "EG",
      calendar: "gregorian",
    },
    {
      title: "عيد العمال",
      isHoliday: true,
      country: "IQ",
      calendar: "gregorian",
    },
    {
      title: "عيد العمال",
      isHoliday: true,
      country: "JO",
      calendar: "gregorian",
    },
  ],
  "5-25": [
    {
      title: "عيد استقلال الأردن",
      isHoliday: true,
      country: "JO",
      calendar: "gregorian",
    },
  ],
  "6-30": [
    {
      title: "ثورة ٣٠ يونيو",
      isHoliday: true,
      country: "EG",
      calendar: "gregorian",
    },
  ],
  "7-4": [
    {
      title: "Independence Day",
      isHoliday: true,
      country: "US",
      calendar: "gregorian",
    },
  ],
  "7-14": [
    {
      title: "عيد الجمهورية العراقية",
      isHoliday: true,
      country: "IQ",
      calendar: "gregorian",
    },
  ],
  "7-23": [
    {
      title: "عيد ثورة ٢٣ يوليو",
      isHoliday: true,
      country: "EG",
      calendar: "gregorian",
    },
  ],
  "9-23": [
    {
      title: "اليوم الوطني السعودي",
      isHoliday: true,
      country: "SA",
      calendar: "gregorian",
    },
  ],
  "10-3": [
    {
      title: "اليوم الوطني العراقي",
      isHoliday: true,
      country: "IQ",
      calendar: "gregorian",
    },
  ],
  "10-6": [
    {
      title: "عيد القوات المسلحة",
      isHoliday: true,
      country: "EG",
      calendar: "gregorian",
    },
  ],
  "11-11": [
    {
      title: "Veterans Day",
      isHoliday: true,
      country: "US",
      calendar: "gregorian",
    },
  ],
  "12-2": [
    {
      title: "عيد الاتحاد الوطني",
      isHoliday: true,
      country: "AE",
      calendar: "gregorian",
    },
  ],
  "12-3": [
    {
      title: "يوم الشهيد",
      isHoliday: true,
      country: "AE",
      calendar: "gregorian",
    },
  ],
  "12-10": [
    {
      title: "يوم النصر العراقي",
      isHoliday: true,
      country: "IQ",
      calendar: "gregorian",
    },
  ],
  "12-18": [
    {
      title: "اليوم الوطني لدولة قطر",
      isHoliday: true,
      country: "QA",
      calendar: "gregorian",
    },
  ],
  "12-25": [
    {
      title: "Christmas Day",
      isHoliday: true,
      country: "US",
      calendar: "gregorian",
    },
    {
      title: "Christmas Day",
      isHoliday: true,
      country: "GB",
      calendar: "gregorian",
    },
    {
      title: "عيد الميلاد المجيد",
      isHoliday: true,
      country: "JO",
      calendar: "gregorian",
    },
    {
      title: "عيد الميلاد المجيد",
      isHoliday: true,
      country: "IQ",
      calendar: "gregorian",
    },
  ],
  "12-26": [
    {
      title: "Boxing Day",
      isHoliday: true,
      country: "GB",
      calendar: "gregorian",
    },
  ],
  "12-31": [
    {
      title: "New Year's Eve",
      isHoliday: false,
      country: "US",
      calendar: "gregorian",
    },
  ],
};

export const SEASONAL_PALETTES: Record<SeasonKey, SeasonalPalette> = {
  spring: {
    key: "spring",
    label: { en: "Spring", fa: "بهار", ar: "الربيع" },
    cardBg: "#f5fcf7",
    cardBorder: "#b7e4c7",
    headerBg: "#166534",
    headerText: "#ffffff",
    weekendHeaderText: "#fecaca",
    titleText: "#14532d",
    subText: "#3f6212",
    cellBg: "#ffffff",
    cellBorder: "#d8f3dc",
    cellText: "#14532d",
    todayBg: "#dcfce7",
    todayBorder: "#16a34a",
    todayText: "#14532d",
    accentHex: "#15803d",
  },
  summer: {
    key: "summer",
    label: { en: "Summer", fa: "تابستان", ar: "الصيف" },
    cardBg: "#fefcf3",
    cardBorder: "#f3d98b",
    headerBg: "#a16207",
    headerText: "#ffffff",
    weekendHeaderText: "#fecaca",
    titleText: "#713f12",
    subText: "#854d0e",
    cellBg: "#ffffff",
    cellBorder: "#fde68a",
    cellText: "#422006",
    todayBg: "#fef3c7",
    todayBorder: "#d97706",
    todayText: "#78350f",
    accentHex: "#ca8a04",
  },
  autumn: {
    key: "autumn",
    label: { en: "Autumn", fa: "پاییز", ar: "الخريف" },
    cardBg: "#fcfaf5",
    cardBorder: "#e9c8aa",
    headerBg: "#9a3412",
    headerText: "#ffffff",
    weekendHeaderText: "#fecaca",
    titleText: "#7c2d12",
    subText: "#9a3412",
    cellBg: "#ffffff",
    cellBorder: "#fed7aa",
    cellText: "#431407",
    todayBg: "#ffedd5",
    todayBorder: "#ea580c",
    todayText: "#7c2d12",
    accentHex: "#c2410c",
  },
  winter: {
    key: "winter",
    label: { en: "Winter", fa: "زمستان", ar: "الشتاء" },
    cardBg: "#f5faff",
    cardBorder: "#bddcf4",
    headerBg: "#075985",
    headerText: "#ffffff",
    weekendHeaderText: "#fecaca",
    titleText: "#0c4a6e",
    subText: "#0369a1",
    cellBg: "#ffffff",
    cellBorder: "#bae6fd",
    cellText: "#0c4a6e",
    todayBg: "#e0f2fe",
    todayBorder: "#0284c7",
    todayText: "#0c4a6e",
    accentHex: "#0284c7",
  },
};

export const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export const PERSIAN_MONTHS_EN = [
  "Farvardin",
  "Ordibehesht",
  "Khordad",
  "Tir",
  "Mordad",
  "Shahrivar",
  "Mehr",
  "Aban",
  "Azar",
  "Dey",
  "Bahman",
  "Esfand",
];

export const PERSIAN_MONTHS_AR = [
  "فروردين",
  "أرديبهشت",
  "خرداد",
  "تير",
  "مرداد",
  "شهريور",
  "مهر",
  "آبان",
  "آذر",
  "دي",
  "بهمن",
  "إسفند",
];

export const ISLAMIC_MONTHS = [
  "محرم",
  "صفر",
  "ربیع‌الاول",
  "ربیع‌الثانی",
  "جمادی‌الاول",
  "جمادی‌الثانی",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذی‌القعده",
  "ذی‌الحجه",
];

export const ISLAMIC_MONTHS_EN = [
  "Muharram",
  "Safar",
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  "Jumada al-Awwal",
  "Jumada al-Thani",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qi'dah",
  "Dhu al-Hijjah",
];

export const ISLAMIC_MONTHS_AR = [
  "محرّم",
  "صفر",
  "ربيع الأول",
  "ربيع الثاني",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوّال",
  "ذو القعدة",
  "ذو الحجة",
];

export const GREGORIAN_MONTHS_FA = [
  "ژانویه",
  "فوریه",
  "مارس",
  "آوریل",
  "مه",
  "ژوئن",
  "ژوئیه",
  "اوت",
  "سپتامبر",
  "اکتبر",
  "نوامبر",
  "دسامبر",
];

export const GREGORIAN_MONTHS_AR = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

export const GREGORIAN_MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const LOCALIZED_WEEKDAYS: Record<
  AppLanguage,
  Array<{ key: string; label: string; shortLabel: string; jsDay: number }>
> = {
  fa: [
    { key: "sat", label: "شنبه", shortLabel: "ش", jsDay: 6 },
    { key: "sun", label: "یک‌شنبه", shortLabel: "ی", jsDay: 0 },
    { key: "mon", label: "دوشنبه", shortLabel: "د", jsDay: 1 },
    { key: "tue", label: "سه‌شنبه", shortLabel: "س", jsDay: 2 },
    { key: "wed", label: "چهارشنبه", shortLabel: "چ", jsDay: 3 },
    { key: "thu", label: "پنج‌شنبه", shortLabel: "پ", jsDay: 4 },
    { key: "fri", label: "جمعه", shortLabel: "ج", jsDay: 5 },
  ],
  ar: [
    { key: "sat", label: "السبت", shortLabel: "س", jsDay: 6 },
    { key: "sun", label: "الأحد", shortLabel: "أح", jsDay: 0 },
    { key: "mon", label: "الإثنين", shortLabel: "إث", jsDay: 1 },
    { key: "tue", label: "الثلاثاء", shortLabel: "ث", jsDay: 2 },
    { key: "wed", label: "الأربعاء", shortLabel: "أر", jsDay: 3 },
    { key: "thu", label: "الخميس", shortLabel: "خ", jsDay: 4 },
    { key: "fri", label: "الجمعة", shortLabel: "ج", jsDay: 5 },
  ],
  en: [
    { key: "sat", label: "Sat", shortLabel: "S", jsDay: 6 },
    { key: "sun", label: "Sun", shortLabel: "S", jsDay: 0 },
    { key: "mon", label: "Mon", shortLabel: "M", jsDay: 1 },
    { key: "tue", label: "Tue", shortLabel: "T", jsDay: 2 },
    { key: "wed", label: "Wed", shortLabel: "W", jsDay: 3 },
    { key: "thu", label: "Thu", shortLabel: "T", jsDay: 4 },
    { key: "fri", label: "Fri", shortLabel: "F", jsDay: 5 },
  ],
};

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

export function bidiRtl(text: string): string {
  return `\u200F${text}\u200F`;
}

export function bidiIsolateLtr(text: string): string {
  return `\u2066${text}\u2069`;
}

export function resolveEffectiveTheme(
  themePref: AppTheme,
  appearance: "light" | "dark",
): ResolvedTheme {
  if (themePref === "classic") return "classic";
  if (themePref === "light") return "light";
  if (themePref === "dark") return "dark";
  return appearance === "dark" ? "dark" : "light";
}

export function getUiStrings(language: AppLanguage) {
  if (language === "fa") {
    return {
      today: "امروز",
      todayTitle: "تاریخ امروز",
      todaySearchPlaceholder: "برای کپی تاریخ عددی Enter بزنید...",
      openCalendar: "باز کردن تقویم ماهانه",
      copy: "کپی",
      copyAll: "کپی همه تقویم‌ها",
      copyNumeric: "کپی عددی",
      copyFull: "کپی کامل",
      copyMultiLine: "کپی چندخطی",
      quickPaste: "جایگذاری سریع",
      copied: "کپی شد!",
      configureWidget: "تنظیم چهره ویجت (۶ حالت)",
      extensionPrefs: "تنظیمات اکستنشن",
      viewAndPrefs: "نما و تنظیمات",
      viewAndPanel: "نما و پنل",
      switchToCards: "نمایش کارتی",
      switchToList: "نمایش لیستی",
      yearProgress: "پیشرفت سال",
      navigation: "جابجایی",
      goToToday: "برو به امروز",
      nextMonth: "ماه بعد",
      prevMonth: "ماه قبل",
      viewMonthly: "کارت ماهانه",
      viewQuarter: "فصل (۳ ماهه)",
      viewGrid: "جدول ۷ ستونه",
      viewSplit: "لیست با پنل جانبی",
      viewList: "فهرست روزها",
      showInfoPanel: "نمایش پنل اطلاعات",
      hideInfoPanel: "مخفی کردن پنل اطلاعات",
      settings: "تنظیمات",
      syncOnlineHolidays: "همگام‌سازی آنلاین تعطیلات",
      offlineHolidaysActive: "تعطیلات آفلاین فعال است",
      syncSuccess: "تعطیلات آنلاین ذخیره شد",
      syncFailed: "خطا در دریافت تعطیلات آنلاین",
      primaryCal: "تقویم اصلی",
      secondaryCal: "تقویم دوم",
      tertiaryCal: "تقویم سوم",
      daysLabel: "تعداد روز",
      holidaysLabel: "تعطیلات و مناسبت‌ها",
      seasonLabel: "فصل",
      statusLabel: "وضعیت",
      officialHoliday: "تعطیل رسمی",
      observance: "مناسبت",
      weekend: "پایان هفته",
      noHolidays: "مناسبت یا تعطیلی ثبت نشده است.",
    };
  }
  if (language === "ar") {
    return {
      today: "اليوم",
      todayTitle: "تاريخ اليوم",
      todaySearchPlaceholder: "اضغط Enter لنسخ التاريخ الرقمي...",
      openCalendar: "فتح التقويم الشهري",
      copy: "نسخ",
      copyAll: "نسخ جميع التواريخ",
      copyNumeric: "نسخ رقمي",
      copyFull: "نسخ كامل",
      copyMultiLine: "نسخ متعدد الأسطر",
      quickPaste: "لصق سريع",
      copied: "تم النسخ!",
      configureWidget: "تخصيص الأداة (6 أنماط)",
      extensionPrefs: "تفضيلات الإضافة",
      viewAndPrefs: "العرض والتفضيلات",
      viewAndPanel: "العرض واللوحة",
      switchToCards: "عرض البطاقات",
      switchToList: "عرض القائمة",
      yearProgress: "تقدم السنة",
      navigation: "التنقل",
      goToToday: "الانتقال إلى اليوم",
      nextMonth: "الشهر التالي",
      prevMonth: "الشهر السابق",
      viewMonthly: "بطاقة شهرية",
      viewQuarter: "ربع سنوي (3 أشهر)",
      viewGrid: "شبكة 7 أعمدة",
      viewSplit: "قائمة مع لوحة جانبية",
      viewList: "قائمة الأيام",
      showInfoPanel: "إظهار لوحة المعلومات",
      hideInfoPanel: "إخفاء لوحة المعلومات",
      settings: "الإعدادات",
      syncOnlineHolidays: "مزامنة العطلات عبر الإنترنت",
      offlineHolidaysActive: "العطلات المحلية نشطة",
      syncSuccess: "تم تحديث العطلات",
      syncFailed: "تعذرت المزامنة",
      primaryCal: "التقويم الأساسي",
      secondaryCal: "التقويم الثانوي",
      tertiaryCal: "التقويم الثالث",
      daysLabel: "عدد الأيام",
      holidaysLabel: "العطلات والمناسبات",
      seasonLabel: "الموسم",
      statusLabel: "الحالة",
      officialHoliday: "عطلة رسمية",
      observance: "مناسبة",
      weekend: "نهاية الأسبوع",
      noHolidays: "لا توجد عطلات مسجلة.",
    };
  }
  return {
    today: "Today",
    todayTitle: "Show Today's Date",
    todaySearchPlaceholder: "Press Enter to copy numeric date...",
    openCalendar: "Open Monthly Calendar",
    copy: "Copy",
    copyAll: "Copy All Calendars",
    copyNumeric: "Copy Numeric",
    copyFull: "Copy Full",
    copyMultiLine: "Copy Multi-Line",
    quickPaste: "Quick Paste",
    copied: "Copied!",
    configureWidget: "Configure Widget Face (6 Faces)",
    extensionPrefs: "Extension Preferences",
    viewAndPrefs: "View & Preferences",
    viewAndPanel: "View & Panel",
    switchToCards: "Switch to Cards View",
    switchToList: "Switch to List View",
    yearProgress: "Year Progress",
    navigation: "Navigation",
    goToToday: "Go to Today",
    nextMonth: "Next Month",
    prevMonth: "Previous Month",
    viewMonthly: "Monthly Card",
    viewQuarter: "Quarter / 3-Month",
    viewGrid: "7-Column Grid",
    viewSplit: "Split-Pane Day List",
    viewList: "Day List",
    showInfoPanel: "Show Info Panel",
    hideInfoPanel: "Hide Info Panel",
    settings: "Settings",
    syncOnlineHolidays: "Sync Holidays Online",
    offlineHolidaysActive: "Offline Holidays Active",
    syncSuccess: "Holidays Synced",
    syncFailed: "Holiday Sync Failed",
    primaryCal: "Primary Calendar",
    secondaryCal: "Secondary",
    tertiaryCal: "Tertiary",
    daysLabel: "Days",
    holidaysLabel: "Holidays & Observances",
    seasonLabel: "Season",
    statusLabel: "Status",
    officialHoliday: "Holiday",
    observance: "Observance",
    weekend: "Weekend",
    noHolidays: "No holidays or observances listed.",
  };
}

export function toPersianDigits(input: string | number): string {
  const digits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(input).replace(/[0-9]/g, (d) => digits[parseInt(d, 10)]);
}

export function toArabicDigits(input: string | number): string {
  const digits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return String(input).replace(/[0-9]/g, (d) => digits[parseInt(d, 10)]);
}

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632));
}

export function formatDigitsForLanguage(
  input: string | number,
  language: AppLanguage,
): string {
  if (language === "fa") return toPersianDigits(input);
  if (language === "ar") return toArabicDigits(input);
  return String(input);
}

export function formatDigitsWithStyle(
  input: string | number,
  numeralStyle: NumeralStyle,
  language: AppLanguage,
): string {
  if (numeralStyle === "persian") return toPersianDigits(input);
  if (numeralStyle === "arabic") return toArabicDigits(input);
  if (numeralStyle === "latin") return String(input);
  return formatDigitsForLanguage(input, language);
}

export function isWeekendJsDay(
  jsDay: number,
  weekendDays: WeekendPreset = "fri",
): boolean {
  if (weekendDays === "none") return false;
  if (weekendDays === "fri") return jsDay === 5;
  if (weekendDays === "thu-fri") return jsDay === 4 || jsDay === 5;
  if (weekendDays === "fri-sat") return jsDay === 5 || jsDay === 6;
  if (weekendDays === "sat-sun") return jsDay === 6 || jsDay === 0;
  if (weekendDays === "sun") return jsDay === 0;
  return jsDay === 5;
}

export function getSeasonKeyForDate(
  primaryCalendar: CalendarSystem,
  month: number,
  sampleDate?: Date,
): SeasonKey {
  if (primaryCalendar === "persian") {
    if (month <= 3) return "spring";
    if (month <= 6) return "summer";
    if (month <= 9) return "autumn";
    return "winter";
  }
  const refMonth = sampleDate ? sampleDate.getUTCMonth() + 1 : month;
  if (refMonth >= 3 && refMonth <= 5) return "spring";
  if (refMonth >= 6 && refMonth <= 8) return "summer";
  if (refMonth >= 9 && refMonth <= 11) return "autumn";
  return "winter";
}

export function getSeasonalPalette(
  primaryCalendar: CalendarSystem,
  month: number,
  sampleDate?: Date,
): SeasonalPalette {
  return SEASONAL_PALETTES[
    getSeasonKeyForDate(primaryCalendar, month, sampleDate)
  ];
}

export function isPersianLeapYear(year: number): boolean {
  const cycleRemainders = [1, 5, 9, 13, 17, 22, 26, 30];
  const mod33 = ((year % 33) + 33) % 33;
  return cycleRemainders.includes(mod33);
}

export function getDaysInPersianMonth(year: number, month: number): number {
  if (month >= 1 && month <= 6) return 31;
  if (month >= 7 && month <= 11) return 30;
  if (month === 12) return isPersianLeapYear(year) ? 30 : 29;
  return 30;
}

export function jalaliToGregorian(
  jy: number,
  jm: number,
  jd: number,
): { gy: number; gm: number; gd: number; date: Date } {
  const gy = jy <= 979 ? 621 : 1600;
  const jy2 = jy <= 979 ? jy : jy - 979;
  let days =
    365 * jy2 +
    Math.floor(jy2 / 33) * 8 +
    Math.floor(((jy2 % 33) + 3) / 4) +
    78 +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);

  let gyear = gy + 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gyear += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gyear += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gyear += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  const isLeapG = (gyear % 4 === 0 && gyear % 100 !== 0) || gyear % 400 === 0;
  const salA = [
    0,
    31,
    isLeapG ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  let gm = 0;
  while (gm < 12 && days >= salA[gm + 1]) {
    days -= salA[gm + 1];
    gm++;
  }
  const gmonth = gm + 1;
  const gday = days + 1;
  return {
    gy: gyear,
    gm: gmonth,
    gd: gday,
    date: new Date(Date.UTC(gyear, gmonth - 1, gday, 12, 0, 0)),
  };
}

export function getPersianDate(
  date: Date,
  usePersianDigits = true,
): PersianDateInfo {
  const formatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const parts = formatter.formatToParts(date);
  const weekday = parts.find((p) => p.type === "weekday")?.value || "";
  const monthName = parts.find((p) => p.type === "month")?.value || "";
  const dayNum =
    parseInt(
      toEnglishDigits(parts.find((p) => p.type === "day")?.value || "1"),
      10,
    ) || 1;
  const yearNum =
    parseInt(
      toEnglishDigits(parts.find((p) => p.type === "year")?.value || "1405"),
      10,
    ) || 1405;

  let monthIndex = PERSIAN_MONTHS.findIndex(
    (m) => m === monthName || monthName.includes(m),
  );
  if (monthIndex === -1) {
    const numVal = parseInt(
      toEnglishDigits(
        new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
          month: "numeric",
        }).format(date),
      ),
      10,
    );
    monthIndex = numVal >= 1 && numVal <= 12 ? numVal - 1 : 0;
  }
  const monthNum = monthIndex + 1;
  const cleanMonth = PERSIAN_MONTHS[monthIndex] || monthName;
  const dayOfYear =
    monthNum <= 6
      ? (monthNum - 1) * 31 + dayNum
      : 6 * 31 + (monthNum - 7) * 30 + dayNum;
  const isLeap = isPersianLeapYear(yearNum);
  const totalYearDays = isLeap ? 366 : 365;
  const season =
    monthNum <= 3
      ? "بهار"
      : monthNum <= 6
        ? "تابستان"
        : monthNum <= 9
          ? "پاییز"
          : "زمستان";

  const dayStr = usePersianDigits ? toPersianDigits(dayNum) : String(dayNum);
  const yearStr = usePersianDigits ? toPersianDigits(yearNum) : String(yearNum);
  const monthPad = String(monthNum).padStart(2, "0");
  const dayPad = String(dayNum).padStart(2, "0");
  const shortRaw = `${yearNum}/${monthPad}/${dayPad}`;

  return {
    fullFormatted: `${weekday}، ${dayStr} ${cleanMonth} ${yearStr}`,
    shortFormatted: usePersianDigits ? toPersianDigits(shortRaw) : shortRaw,
    weekday,
    day: dayStr,
    month: cleanMonth,
    monthNumber: monthNum,
    year: yearStr,
    yearNumber: yearNum,
    isLeapYear: isLeap,
    season,
    dayOfYear,
    daysRemainingInYear: Math.max(0, totalYearDays - dayOfYear),
  };
}

export function getIslamicDate(
  date: Date,
  offsetDays = 0,
  usePersianDigits = true,
): IslamicDateInfo {
  const adjustedDate = new Date(date.getTime() + offsetDays * 86400000);
  const formatter = new Intl.DateTimeFormat("fa-IR-u-ca-islamic-umalqura", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const parts = formatter.formatToParts(adjustedDate);
  const weekday = parts.find((p) => p.type === "weekday")?.value || "";
  const rawMonth = parts.find((p) => p.type === "month")?.value || "";
  const dayNum =
    parseInt(
      toEnglishDigits(parts.find((p) => p.type === "day")?.value || "1"),
      10,
    ) || 1;
  const yearNum =
    parseInt(
      toEnglishDigits(parts.find((p) => p.type === "year")?.value || "1448"),
      10,
    ) || 1448;

  let monthIndex = ISLAMIC_MONTHS.findIndex(
    (m) => rawMonth.includes(m.replace("‌", "")) || m.includes(rawMonth),
  );
  if (monthIndex === -1) {
    const numVal = parseInt(
      toEnglishDigits(
        new Intl.DateTimeFormat("fa-IR-u-ca-islamic-umalqura", {
          month: "numeric",
        }).format(adjustedDate),
      ),
      10,
    );
    monthIndex = numVal >= 1 && numVal <= 12 ? numVal - 1 : 0;
  }
  const cleanMonth = ISLAMIC_MONTHS[monthIndex] || rawMonth;
  const monthNum = monthIndex + 1;

  const dayStr = usePersianDigits ? toPersianDigits(dayNum) : String(dayNum);
  const yearStr = usePersianDigits ? toPersianDigits(yearNum) : String(yearNum);
  const monthPad = String(monthNum).padStart(2, "0");
  const dayPad = String(dayNum).padStart(2, "0");
  const shortRaw = `${yearNum}/${monthPad}/${dayPad}`;

  return {
    fullFormatted:
      "\u200F" + dayStr + " \u200F" + cleanMonth + " \u200F" + yearStr,
    shortFormatted: usePersianDigits ? toPersianDigits(shortRaw) : shortRaw,
    weekday,
    day: dayStr,
    month: cleanMonth,
    monthNumber: monthNum,
    year: yearStr,
    yearNumber: yearNum,
    hijriOffsetApplied: offsetDays,
  };
}

export function getGregorianDate(date: Date): GregorianDateInfo {
  const formatter = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const parts = formatter.formatToParts(date);
  const weekday = parts.find((p) => p.type === "weekday")?.value || "";
  const month = parts.find((p) => p.type === "month")?.value || "";
  const day = parts.find((p) => p.type === "day")?.value || "1";
  const year = parts.find((p) => p.type === "year")?.value || "2026";
  const dayNum = parseInt(day, 10) || 1;
  const yearNum = parseInt(year, 10) || 2026;
  const monthNum = date.getUTCMonth() + 1;
  const monthPad = String(monthNum).padStart(2, "0");
  const dayPad = String(dayNum).padStart(2, "0");
  const isLeap =
    (yearNum % 4 === 0 && yearNum % 100 !== 0) || yearNum % 400 === 0;

  return {
    fullFormatted: `${weekday}, ${dayNum} ${month} ${yearNum}`,
    isoFormatted: `${yearNum}-${monthPad}-${dayPad}`,
    shortFormatted: `${yearNum}/${monthPad}/${dayPad}`,
    weekday,
    day,
    month,
    monthNumber: monthNum,
    year,
    yearNumber: yearNum,
    isLeapYear: isLeap,
  };
}

const iranAnnualYears: Readonly<
  Record<
    string,
    {
      holidaysComplete: boolean;
      events: {
        date: string;
        title: string;
        isHoliday: boolean;
        isLunar: boolean;
      }[];
    }
  >
> = iranHolidayData.years;
const iranAnnualEvents = new Map<string, HolidayEvent[]>();
for (const year of Object.values(iranAnnualYears)) {
  for (const event of year.events) {
    const records = iranAnnualEvents.get(event.date) ?? [];
    records.push({
      title: event.title,
      isHoliday: event.isHoliday,
      country: "IR",
      calendar: event.isLunar ? "islamic" : "persian",
    });
    iranAnnualEvents.set(event.date, records);
  }
}

function persianDateKey(date: ReturnType<typeof getPersianDate>): string {
  return `${date.yearNumber}-${String(date.monthNumber).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

function sameIranianEvent(first: string, second: string): boolean {
  const normalize = (title: string) =>
    title
      .replace(/[\u200c\s]/g, "")
      .replace(/جشن|حضرت/g, "")
      .replace(/ي/g, "ی")
      .replace(/ك/g, "ک");
  const a = normalize(first);
  const b = normalize(second);
  return (
    a === b ||
    (Math.min(a.length, b.length) >= 5 && (a.includes(b) || b.includes(a)))
  );
}

export function getHolidaysForMultiDate(
  date: Date,
  country: CountryCode,
  hijriOffset = 0,
  extraGregorianMap: Record<string, HolidayEvent[]> = {},
): HolidayEvent[] {
  if (country === "NONE") return [];
  const p = getPersianDate(date, false);
  const i = getIslamicDate(date, hijriOffset, false);
  const gMonth = date.getUTCMonth() + 1;
  const gDay = date.getUTCDate();
  const gYear = date.getUTCFullYear();

  const events: HolidayEvent[] = [];
  const pKey = `${p.monthNumber}-${parseInt(p.day, 10) || 1}`;
  const iKey = `${i.monthNumber}-${parseInt(i.day, 10) || 1}`;
  if (country === "IR") {
    const shifted =
      hijriOffset === 0
        ? p
        : getPersianDate(
            new Date(date.getTime() + hijriOffset * 86400000),
            false,
          );
    const solarAnnual = iranAnnualEvents.get(persianDateKey(p)) ?? [];
    const lunarAnnual = iranAnnualEvents.get(persianDateKey(shifted)) ?? [];
    events.push(...solarAnnual.filter((event) => event.calendar !== "islamic"));
    events.push(...lunarAnnual.filter((event) => event.calendar === "islamic"));

    const solarFallback = IRAN_SOLAR_HOLIDAYS[pKey] ?? [];
    const lunarFallback = (ISLAMIC_HOLIDAYS[iKey] ?? []).filter(
      (event) => event.country === "IR",
    );
    const addFallback = (fallback: HolidayEvent[], officialYear: boolean) => {
      for (const event of fallback) {
        if (officialYear && event.isHoliday) continue;
        if (
          !events.some((existing) =>
            sameIranianEvent(existing.title, event.title),
          )
        )
          events.push(event);
      }
    };
    addFallback(
      solarFallback,
      Boolean(iranAnnualYears[p.yearNumber]?.holidaysComplete),
    );
    addFallback(
      lunarFallback,
      Boolean(iranAnnualYears[shifted.yearNumber]?.holidaysComplete),
    );
  } else {
    if (IRAN_SOLAR_HOLIDAYS[pKey]) events.push(...IRAN_SOLAR_HOLIDAYS[pKey]);
    if (ISLAMIC_HOLIDAYS[iKey]) events.push(...ISLAMIC_HOLIDAYS[iKey]);
  }
  const gKey = `${gMonth}-${gDay}`;
  if (GREGORIAN_HOLIDAYS[gKey]) events.push(...GREGORIAN_HOLIDAYS[gKey]);

  const isoKey = `${gYear}-${String(gMonth).padStart(2, "0")}-${String(gDay).padStart(2, "0")}`;
  if (extraGregorianMap[isoKey]) events.push(...extraGregorianMap[isoKey]);

  const filtered = events.filter((e) => e.country === country);
  const seen = new Set<string>();
  return filtered.filter((e) => {
    const k = `${e.title}-${e.isHoliday}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function getSeasonInfo(month: number, day = 1, year = 1405): SeasonInfo {
  const isLeap = isPersianLeapYear(year);
  if (month <= 3) {
    const dayInSeason = (month - 1) * 31 + day;
    return {
      name: "بهار",
      englishName: "Spring",
      months: ["فروردین", "اردیبهشت", "خرداد"],
      totalDays: 93,
      dayInSeason,
      progressPercent: Math.round((dayInSeason / 93) * 100),
    };
  }
  if (month <= 6) {
    const dayInSeason = (month - 4) * 31 + day;
    return {
      name: "تابستان",
      englishName: "Summer",
      months: ["تیر", "مرداد", "شهریور"],
      totalDays: 93,
      dayInSeason,
      progressPercent: Math.round((dayInSeason / 93) * 100),
    };
  }
  if (month <= 9) {
    const dayInSeason = (month - 7) * 30 + day;
    return {
      name: "پاییز",
      englishName: "Autumn",
      months: ["مهر", "آبان", "آذر"],
      totalDays: 90,
      dayInSeason,
      progressPercent: Math.round((dayInSeason / 90) * 100),
    };
  }
  const dayInSeason = (month - 10) * 30 + day;
  const totalDays = isLeap ? 90 : 89;
  return {
    name: "زمستان",
    englishName: "Winter",
    months: ["دی", "بهمن", "اسفند"],
    totalDays,
    dayInSeason,
    progressPercent: Math.round((dayInSeason / totalDays) * 100),
  };
}

export function getCalendarLabel(
  cal: CalendarSystem,
  language: AppLanguage,
): string {
  const map: Record<CalendarSystem, Record<AppLanguage, string>> = {
    persian: {
      fa: "هجری شمسی",
      ar: "الهجري الشمسي",
      en: "Persian (Solar Hijri)",
    },
    islamic: {
      fa: "هجری قمری",
      ar: "الهجري القمري",
      en: "Islamic (Lunar Hijri)",
    },
    gregorian: { fa: "میلادی", ar: "الميلادي", en: "Gregorian" },
  };
  return map[cal][language];
}

export function getMonthNameForCalendar(
  cal: CalendarSystem,
  monthNum: number,
  language: AppLanguage,
): string {
  const idx = Math.max(0, Math.min(11, monthNum - 1));
  if (cal === "persian") {
    return language === "en"
      ? PERSIAN_MONTHS_EN[idx]
      : language === "ar"
        ? PERSIAN_MONTHS_AR[idx]
        : PERSIAN_MONTHS[idx];
  }
  if (cal === "islamic") {
    return language === "en"
      ? ISLAMIC_MONTHS_EN[idx]
      : language === "ar"
        ? ISLAMIC_MONTHS_AR[idx]
        : ISLAMIC_MONTHS[idx];
  }
  return language === "fa"
    ? GREGORIAN_MONTHS_FA[idx]
    : language === "ar"
      ? GREGORIAN_MONTHS_AR[idx]
      : GREGORIAN_MONTHS_EN[idx];
}

export function getWeekdayNameForJsDay(
  jsDay: number,
  language: AppLanguage,
): string {
  if (language === "en") {
    return (
      [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ][jsDay] || "Monday"
    );
  }
  return (
    LOCALIZED_WEEKDAYS[language].find((w) => w.jsDay === jsDay)?.label || ""
  );
}

export function getLocalizedDateEntry(
  cal: CalendarSystem,
  date: Date,
  language: AppLanguage,
  hijriOffset = 0,
  numeralStyle: NumeralStyle = "auto",
): {
  calendar: CalendarSystem;
  label: string;
  day: number;
  dayFormatted: string;
  monthNumber: number;
  monthName: string;
  year: number;
  yearFormatted: string;
  weekday: string;
  fullFormatted: string;
  shortWeekdayAndDate: string;
  weekdayDayMonth: string;
  numericFormatted: string;
  dayOfYearFraction: number;
  monthProgressFraction: number;
} {
  const weekday = getWeekdayNameForJsDay(date.getUTCDay(), language);
  const fmt = (val: string | number) =>
    formatDigitsWithStyle(val, numeralStyle, language);

  if (cal === "persian") {
    const p = getPersianDate(date, false);
    const dayNum = parseInt(p.day, 10) || 1;
    const monthName = getMonthNameForCalendar(
      "persian",
      p.monthNumber,
      language,
    );
    const dayStr = fmt(dayNum);
    const yearStr = fmt(p.yearNumber);
    const rawNum = `${p.yearNumber}/${String(p.monthNumber).padStart(2, "0")}/${String(dayNum).padStart(2, "0")}`;
    const numericFormatted = fmt(rawNum);
    const totalYearDays = p.isLeapYear ? 366 : 365;
    const monthDays = getDaysInPersianMonth(p.yearNumber, p.monthNumber);
    return {
      calendar: "persian",
      label: getCalendarLabel("persian", language),
      day: dayNum,
      dayFormatted: dayStr,
      monthNumber: p.monthNumber,
      monthName,
      year: p.yearNumber,
      yearFormatted: yearStr,
      weekday,
      fullFormatted:
        language === "en"
          ? `${weekday}, ${dayStr} ${monthName} ${yearStr}`
          : `${weekday}، ${dayStr} ${monthName} ${yearStr}`,
      shortWeekdayAndDate: `${weekday} ${numericFormatted}`,
      weekdayDayMonth: `${weekday} ${dayStr} ${monthName}`,
      numericFormatted,
      dayOfYearFraction: Math.min(
        1,
        Math.max(0.02, p.dayOfYear / totalYearDays),
      ),
      monthProgressFraction: Math.min(1, Math.max(0.03, dayNum / monthDays)),
    };
  }

  if (cal === "islamic") {
    const i = getIslamicDate(date, hijriOffset, false);
    const dayNum = parseInt(i.day, 10) || 1;
    const monthName = getMonthNameForCalendar(
      "islamic",
      i.monthNumber,
      language,
    );
    const dayStr = fmt(dayNum);
    const yearStr = fmt(i.yearNumber);
    const rawNum = `${i.yearNumber}/${String(i.monthNumber).padStart(2, "0")}/${String(dayNum).padStart(2, "0")}`;
    const numericFormatted = fmt(rawNum);
    const dayOfYearApprox = (i.monthNumber - 1) * 29.5 + dayNum;
    return {
      calendar: "islamic",
      label: getCalendarLabel("islamic", language),
      day: dayNum,
      dayFormatted: dayStr,
      monthNumber: i.monthNumber,
      monthName,
      year: i.yearNumber,
      yearFormatted: yearStr,
      weekday,
      fullFormatted:
        language === "en"
          ? `${weekday}, ${dayStr} ${monthName} ${yearStr}`
          : `${weekday}، ${dayStr} ${monthName} ${yearStr}`,
      shortWeekdayAndDate: `${weekday} ${numericFormatted}`,
      weekdayDayMonth: `${weekday} ${dayStr} ${monthName}`,
      numericFormatted,
      dayOfYearFraction: Math.min(1, Math.max(0.02, dayOfYearApprox / 354)),
      monthProgressFraction: Math.min(1, Math.max(0.03, dayNum / 30)),
    };
  }

  const g = getGregorianDate(date);
  const dayNum = parseInt(g.day, 10) || 1;
  const monthName = getMonthNameForCalendar(
    "gregorian",
    g.monthNumber,
    language,
  );
  const gFmt = (val: string | number) =>
    formatDigitsWithStyle(val, numeralStyle, language);
  const dayStr = gFmt(dayNum);
  const yearStr = gFmt(g.yearNumber);
  const isoRaw = `${g.yearNumber}-${String(g.monthNumber).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
  const numericFormatted = gFmt(isoRaw);
  const startOfYear = new Date(Date.UTC(g.yearNumber, 0, 1, 12, 0, 0));
  const dayOfYear = Math.max(
    1,
    Math.round((date.getTime() - startOfYear.getTime()) / 86400000) + 1,
  );
  const daysInMonth = new Date(
    Date.UTC(g.yearNumber, g.monthNumber, 0),
  ).getUTCDate();
  return {
    calendar: "gregorian",
    label: getCalendarLabel("gregorian", language),
    day: dayNum,
    dayFormatted: dayStr,
    monthNumber: g.monthNumber,
    monthName,
    year: g.yearNumber,
    yearFormatted: yearStr,
    weekday,
    fullFormatted:
      language === "en"
        ? `${weekday}, ${dayStr} ${monthName} ${yearStr}`
        : `${weekday}، ${dayStr} ${monthName} ${yearStr}`,
    shortWeekdayAndDate: `${weekday} ${numericFormatted}`,
    weekdayDayMonth: `${weekday} ${dayStr} ${monthName}`,
    numericFormatted,
    dayOfYearFraction: Math.min(
      1,
      Math.max(0.02, dayOfYear / (g.isLeapYear ? 366 : 365)),
    ),
    monthProgressFraction: Math.min(1, Math.max(0.03, dayNum / daysInMonth)),
  };
}

export function resolvePrimaryYearMonth(
  primaryCalendar: CalendarSystem,
  date: Date = new Date(),
  hijriOffset = 0,
): { year: number; month: number } {
  if (primaryCalendar === "persian") {
    const p = getPersianDate(date, false);
    return { year: p.yearNumber, month: p.monthNumber };
  }
  if (primaryCalendar === "islamic") {
    const i = getIslamicDate(date, hijriOffset, false);
    return { year: i.yearNumber, month: i.monthNumber };
  }
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

function getIslamicMonthStartAndLength(
  iYear: number,
  iMonth: number,
  hijriOffset: number,
): { startDate: Date; totalDays: number } {
  const jdApprox =
    Math.floor((11 * iYear + 3) / 30) +
    354 * iYear +
    30 * iMonth -
    Math.floor((iMonth - 1) / 2) +
    1948440 -
    385;
  const approxUnixMs = (jdApprox - 2440587.5 - hijriOffset) * 86400000;
  let probe = new Date(approxUnixMs);
  probe = new Date(
    Date.UTC(
      probe.getUTCFullYear(),
      probe.getUTCMonth(),
      probe.getUTCDate(),
      12,
      0,
      0,
    ),
  );

  const targetYm = iYear * 12 + iMonth;
  for (let iter = 0; iter < 45; iter++) {
    const info = getIslamicDate(probe, hijriOffset, false);
    const curYm = info.yearNumber * 12 + info.monthNumber;
    const dNum = parseInt(info.day, 10) || 1;
    if (curYm === targetYm && dNum === 1) break;
    if (curYm < targetYm) {
      probe = new Date(probe.getTime() + Math.max(1, 30 - dNum) * 86400000);
    } else if (curYm > targetYm) {
      probe = new Date(probe.getTime() - (dNum + 1) * 86400000);
    } else {
      probe = new Date(probe.getTime() - (dNum - 1) * 86400000);
    }
  }

  let totalDays = 29;
  const check29 = new Date(probe.getTime() + 29 * 86400000);
  const info29 = getIslamicDate(check29, hijriOffset, false);
  if (info29.yearNumber === iYear && info29.monthNumber === iMonth) {
    totalDays = 30;
  }
  return { startDate: probe, totalDays };
}

export function getCalendarMonthBounds(
  cal: CalendarSystem,
  year: number,
  month: number,
  hijriOffset: number,
): { startDate: Date; totalDays: number } {
  if (cal === "persian") {
    return {
      startDate: jalaliToGregorian(year, month, 1).date,
      totalDays: getDaysInPersianMonth(year, month),
    };
  }
  if (cal === "gregorian") {
    return {
      startDate: new Date(Date.UTC(year, month - 1, 1, 12, 0, 0)),
      totalDays: new Date(Date.UTC(year, month, 0)).getUTCDate(),
    };
  }
  return getIslamicMonthStartAndLength(year, month, hijriOffset);
}

function buildMultiCell(
  dayDate: Date,
  primaryCalendar: CalendarSystem,
  secondaryCalendar: CalendarSlot,
  tertiaryCalendar: CalendarSlot,
  language: AppLanguage,
  numeralStyle: NumeralStyle,
  hijriOffset: number,
  weekendDays: WeekendPreset,
  holidayCountry: CountryCode,
  isCurrentMonth: boolean,
  todayKey: string,
  extraGregorianMap: Record<string, HolidayEvent[]>,
): MultiCalendarCell {
  const p = getLocalizedDateEntry(
    "persian",
    dayDate,
    language,
    hijriOffset,
    primaryCalendar === "persian" ? numeralStyle : "auto",
  );
  const i = getLocalizedDateEntry(
    "islamic",
    dayDate,
    language,
    hijriOffset,
    primaryCalendar === "islamic" ? numeralStyle : "auto",
  );
  const g = getLocalizedDateEntry(
    "gregorian",
    dayDate,
    language,
    hijriOffset,
    primaryCalendar === "gregorian" ? numeralStyle : "auto",
  );

  const byCal = { persian: p, islamic: i, gregorian: g };
  const primaryEntry = byCal[primaryCalendar];
  const secondaryEntry =
    secondaryCalendar !== "none" && secondaryCalendar !== primaryCalendar
      ? byCal[secondaryCalendar]
      : null;
  const tertiaryEntry =
    tertiaryCalendar !== "none" &&
    tertiaryCalendar !== primaryCalendar &&
    tertiaryCalendar !== secondaryCalendar
      ? byCal[tertiaryCalendar]
      : null;

  const dateKey = `${dayDate.getUTCFullYear()}-${dayDate.getUTCMonth()}-${dayDate.getUTCDate()}`;
  const jsDay = dayDate.getUTCDay();
  const isFriday = jsDay === 5;
  const isWeekend = isWeekendJsDay(jsDay, weekendDays);
  const holidays = getHolidaysForMultiDate(
    dayDate,
    holidayCountry,
    hijriOffset,
    extraGregorianMap,
  );
  const isHoliday = holidays.some((h) => h.isHoliday);

  return {
    primaryDay: primaryEntry.day,
    primaryDayFormatted: primaryEntry.dayFormatted,
    secondaryDayFormatted: secondaryEntry ? secondaryEntry.dayFormatted : "",
    tertiaryDayFormatted: tertiaryEntry ? tertiaryEntry.dayFormatted : "",
    isCurrentMonth,
    isToday: isCurrentMonth && dateKey === todayKey,
    isFriday,
    isWeekend,
    isHoliday,
    holidays,
    holidaySummary: holidays.map((h) => h.title).join(" · "),
    weekdayLabel: primaryEntry.weekday,
    weekdayIndex: (jsDay + 1) % 7,
    jsDay,
    fullDate: dayDate,
    persianFormatted: p.fullFormatted,
    islamicFormatted: i.fullFormatted,
    gregorianFormatted: g.fullFormatted,
    persianNumeric: p.numericFormatted,
    islamicNumeric: i.numericFormatted,
    gregorianNumeric: g.numericFormatted,
  };
}

function formatCalendarSpan(
  cal: CalendarSlot,
  primaryCalendar: CalendarSystem,
  excludeOther: CalendarSlot | null,
  startDate: Date,
  endDate: Date,
  language: AppLanguage,
  hijriOffset: number,
): string {
  if (cal === "none" || cal === primaryCalendar || cal === excludeOther)
    return "";
  const start = getLocalizedDateEntry(
    cal,
    startDate,
    language,
    hijriOffset,
    "auto",
  );
  const end = getLocalizedDateEntry(
    cal,
    endDate,
    language,
    hijriOffset,
    "auto",
  );
  if (start.monthNumber === end.monthNumber && start.year === end.year) {
    return `${start.monthName} ${end.yearFormatted}`;
  }
  if (start.year === end.year) {
    return `${start.monthName} - ${end.monthName} ${end.yearFormatted}`;
  }
  return `${start.monthName} ${start.yearFormatted} - ${end.monthName} ${end.yearFormatted}`;
}

export function generateMultiCalendarMonth(
  primaryCalendar: CalendarSystem,
  year: number,
  month: number,
  options: {
    secondaryCalendar?: CalendarSlot;
    tertiaryCalendar?: CalendarSlot;
    language?: AppLanguage;
    numeralStyle?: NumeralStyle;
    firstDayOfWeek?: FirstDayOfWeek;
    weekendDays?: WeekendPreset;
    hijriOffset?: number;
    holidayCountry?: CountryCode;
    extraGregorianMap?: Record<string, HolidayEvent[]>;
  } = {},
): MultiCalendarMonthData {
  const secondaryCalendar = options.secondaryCalendar ?? "gregorian";
  const tertiaryCalendar = options.tertiaryCalendar ?? "islamic";
  const language = options.language ?? "en";
  const numeralStyle = options.numeralStyle ?? "auto";
  const firstDayOfWeek = options.firstDayOfWeek ?? "saturday";
  const weekendDays = options.weekendDays ?? "fri";
  const hijriOffset = options.hijriOffset ?? 0;
  const holidayCountry = options.holidayCountry ?? "IR";
  const extraGregorianMap = options.extraGregorianMap ?? {};

  const { startDate, totalDays } = getCalendarMonthBounds(
    primaryCalendar,
    year,
    month,
    hijriOffset,
  );
  const endDate = new Date(startDate.getTime() + (totalDays - 1) * 86400000);
  const seasonKey = getSeasonKeyForDate(primaryCalendar, month, startDate);
  const seasonPalette = SEASONAL_PALETTES[seasonKey];

  const baseWeekdays = LOCALIZED_WEEKDAYS[language];
  let shiftCount = 0;
  if (firstDayOfWeek === "sunday") shiftCount = 1;
  else if (firstDayOfWeek === "monday") shiftCount = 2;
  else if (firstDayOfWeek === "friday") shiftCount = 6;
  const weekdayHeaders = [
    ...baseWeekdays.slice(shiftCount),
    ...baseWeekdays.slice(0, shiftCount),
  ];

  const firstDayJs = startDate.getUTCDay();
  const headerIdx = weekdayHeaders.findIndex((h) => h.jsDay === firstDayJs);
  const startOffset = headerIdx >= 0 ? headerIdx : 0;

  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0),
  );
  const todayKey = `${todayUtc.getUTCFullYear()}-${todayUtc.getUTCMonth()}-${todayUtc.getUTCDate()}`;

  const days: MultiCalendarCell[] = [];
  let monthHolidaysCount = 0;
  const holidayBriefs: string[] = [];

  for (let d = 0; d < totalDays; d++) {
    const cellDate = new Date(startDate.getTime() + d * 86400000);
    const cell = buildMultiCell(
      cellDate,
      primaryCalendar,
      secondaryCalendar,
      tertiaryCalendar,
      language,
      numeralStyle,
      hijriOffset,
      weekendDays,
      holidayCountry,
      true,
      todayKey,
      extraGregorianMap,
    );
    if (cell.isHoliday) monthHolidaysCount++;
    if (cell.holidays.length > 0) {
      holidayBriefs.push(
        `${cell.primaryDayFormatted} ${cell.holidays[0].title}`,
      );
    }
    days.push(cell);
  }

  const gridCells: MultiCalendarCell[] = [];
  for (let i = startOffset; i > 0; i--) {
    const prevDate = new Date(startDate.getTime() - i * 86400000);
    gridCells.push(
      buildMultiCell(
        prevDate,
        primaryCalendar,
        secondaryCalendar,
        tertiaryCalendar,
        language,
        numeralStyle,
        hijriOffset,
        weekendDays,
        holidayCountry,
        false,
        todayKey,
        extraGregorianMap,
      ),
    );
  }
  gridCells.push(...days);

  const totalSlots = gridCells.length <= 35 ? 35 : 42;
  const trailingCount = totalSlots - gridCells.length;
  for (let i = 1; i <= trailingCount; i++) {
    const nextDate = new Date(endDate.getTime() + i * 86400000);
    gridCells.push(
      buildMultiCell(
        nextDate,
        primaryCalendar,
        secondaryCalendar,
        tertiaryCalendar,
        language,
        numeralStyle,
        hijriOffset,
        weekendDays,
        holidayCountry,
        false,
        todayKey,
        extraGregorianMap,
      ),
    );
  }

  const isRtl = language !== "en";
  return {
    primaryCalendar,
    secondaryCalendar,
    tertiaryCalendar,
    language,
    numeralStyle,
    year,
    yearFormatted:
      primaryCalendar === "gregorian" && numeralStyle === "auto"
        ? String(year)
        : formatDigitsWithStyle(year, numeralStyle, language),
    month,
    monthName: getMonthNameForCalendar(primaryCalendar, month, language),
    totalDays,
    secondarySpan: formatCalendarSpan(
      secondaryCalendar,
      primaryCalendar,
      null,
      startDate,
      endDate,
      language,
      hijriOffset,
    ),
    tertiarySpan: formatCalendarSpan(
      tertiaryCalendar,
      primaryCalendar,
      secondaryCalendar,
      startDate,
      endDate,
      language,
      hijriOffset,
    ),
    seasonKey,
    seasonPalette,
    weekdayHeaders,
    days,
    gridCells,
    monthHolidaysCount,
    monthHolidaySummary: holidayBriefs.slice(0, 3).join(" · "),
    isRtl,
  };
}
