export interface CalendarDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export type AgeGroupId =
  | "infant"
  | "toddler"
  | "young-child"
  | "school-age-child"
  | "teenager"
  | "adult"
  | "older-adult";

export interface AgeGroupInfo {
  id: AgeGroupId;
  label: string;
  rangeLabel: string;
}

export interface AgeCalculationResult {
  years: number;
  months: number;
  days: number;
  isBirthdayToday: boolean;
  ageGroup: AgeGroupInfo;
  formatted: string;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

export function parseCalendarDate(input: string): CalendarDate | null {
  const trimmed = input.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1900 ||
    month < 1 ||
    month > 12
  ) {
    return null;
  }

  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    return null;
  }

  return { year, month, day };
}

export function getLocalToday(): CalendarDate {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function compareCalendarDates(a: CalendarDate, b: CalendarDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function getAgeGroup(years: number): AgeGroupInfo {
  if (years < 1) {
    return { id: "infant", label: "Infant", rangeLabel: "Under 1 year" };
  }
  if (years <= 2) {
    return { id: "toddler", label: "Toddler", rangeLabel: "1–2 years" };
  }
  if (years <= 5) {
    return { id: "young-child", label: "Young child", rangeLabel: "3–5 years" };
  }
  if (years <= 12) {
    return {
      id: "school-age-child",
      label: "School-age child",
      rangeLabel: "6–12 years",
    };
  }
  if (years <= 17) {
    return { id: "teenager", label: "Teenager", rangeLabel: "13–17 years" };
  }
  if (years <= 64) {
    return { id: "adult", label: "Adult", rangeLabel: "18–64 years" };
  }
  return { id: "older-adult", label: "Older adult", rangeLabel: "65+ years" };
}

function pluralize(value: number, unit: string): string {
  return `${value} ${unit}${value === 1 ? "" : "s"}`;
}

/**
 * Calculates exact calendar years, months, and days between `dob` and `today`.
 *
 * Month-end & Feb 29 rule:
 * - For any month `M` whose length is shorter than `dob.day` (such as Feb 28 in
 *   non-leap years for a Feb 29 birthday, or Feb 28/29 for a Jan 31 birth date),
 *   the monthly anniversary is clamped to the last day of `M`.
 * - This keeps age progression strictly monotonic across Feb 28, Feb 29, and Mar 1.
 */
export function calculateCalendarAge(
  dob: CalendarDate,
  today: CalendarDate,
): { ok: true; result: AgeCalculationResult } | { ok: false; error: string } {
  if (compareCalendarDates(dob, today) > 0) {
    return {
      ok: false,
      error: "Date of birth cannot be in the future.",
    };
  }

  let years = today.year - dob.year;
  let months = today.month - dob.month;

  const effectiveTodayAnniversaryDay = Math.min(
    dob.day,
    daysInMonth(today.year, today.month),
  );
  let days = today.day - effectiveTodayAnniversaryDay;

  if (days < 0) {
    months -= 1;
    const prevMonth = today.month === 1 ? 12 : today.month - 1;
    const prevYear = today.month === 1 ? today.year - 1 : today.year;
    const prevMonthDays = daysInMonth(prevYear, prevMonth);
    const effectivePrevAnniversaryDay = Math.min(dob.day, prevMonthDays);
    days = today.day + (prevMonthDays - effectivePrevAnniversaryDay);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const isBirthdayToday =
    today.month === dob.month && today.day === effectiveTodayAnniversaryDay;
  const ageGroup = getAgeGroup(years);
  const formatted = `${pluralize(years, "year")}, ${pluralize(months, "month")}, ${pluralize(days, "day")}`;

  return {
    ok: true,
    result: {
      years,
      months,
      days,
      isBirthdayToday,
      ageGroup,
      formatted,
    },
  };
}
