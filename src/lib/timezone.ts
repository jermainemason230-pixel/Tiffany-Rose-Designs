// ============================================================
// Studio timezone helpers
// ============================================================
// Every appointment is stored in the database as an absolute UTC instant
// (timestamptz), but the studio thinks in Portland wall-clock time and the
// availability template ("10:00" – "17:00") is Portland wall-clock time too.
//
// Servers run in UTC and clients run in whatever timezone their browser is
// set to, so neither side may use the ambient local timezone to build or
// display appointment times — doing that turns a 10:00 AM booking into a
// 3:00 AM booking. Always go through these helpers.

export const STUDIO_TIME_ZONE =
  process.env.NEXT_PUBLIC_STUDIO_TIME_ZONE || "America/Los_Angeles";

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: STUDIO_TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export interface StudioParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number;
  second: number;
}

/** Wall-clock fields of an instant, as seen in the studio timezone. */
export function studioParts(instant: Date): StudioParts {
  const parts = partsFormatter.formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? "0");
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

/** Studio UTC offset at a given instant, in milliseconds (e.g. -7h in PDT). */
function studioOffsetMs(instant: Date): number {
  const p = studioParts(instant);
  const asIfUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  // Drop sub-second precision so the subtraction yields a whole-minute offset.
  return asIfUtc - (instant.getTime() - instant.getMilliseconds());
}

/**
 * Convert a studio wall-clock date + time into the absolute instant it names.
 * `date` is "YYYY-MM-DD"; minutes may exceed 59 / hours may exceed 23 and are
 * normalised (handy for "open time + N minutes" arithmetic).
 */
export function studioWallTimeToUtc(
  date: string,
  hour: number,
  minute = 0
): Date {
  const [year, month, day] = date.split("-").map(Number);
  const asIfUtc = Date.UTC(year, month - 1, day, hour, minute);
  // Resolve the offset twice: once with a first guess, then again at the
  // resulting instant so DST changeover days land on the correct side.
  const firstPass = asIfUtc - studioOffsetMs(new Date(asIfUtc));
  return new Date(asIfUtc - studioOffsetMs(new Date(firstPass)));
}

/** Same as above but taking an "HH:mm" string from the availability template. */
export function studioTimeStringToUtc(date: string, time: string): Date {
  const [hour, minute] = time.split(":").map(Number);
  return studioWallTimeToUtc(date, hour, minute || 0);
}

/** Minutes since midnight for an "HH:mm" template string. */
export function timeStringToMinutes(time: string): number {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + (minute || 0);
}

/** "2:30 PM" for a minutes-since-midnight wall-clock value. */
export function minutesToLabel(minutes: number): string {
  const hour24 = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;
  const suffix = hour24 < 12 ? "AM" : "PM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

/** Calendar date ("YYYY-MM-DD") of an instant in the studio timezone. */
export function studioDateString(instant: Date = new Date()): string {
  const p = studioParts(instant);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** Shift a "YYYY-MM-DD" calendar date by whole days. */
export function addCalendarDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return shifted.toISOString().slice(0, 10);
}

/** Day of week for a "YYYY-MM-DD" calendar date (0 = Sunday). */
export function calendarDayOfWeek(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** UTC instants bounding a studio calendar day: [start, end of day). */
export function studioDayBoundsUtc(date: string): { start: Date; end: Date } {
  return {
    start: studioWallTimeToUtc(date, 0, 0),
    end: studioWallTimeToUtc(addCalendarDays(date, 1), 0, 0),
  };
}

function toDate(instant: Date | string): Date {
  return typeof instant === "string" ? new Date(instant) : instant;
}

/** Format an instant in the studio timezone. */
export function formatStudio(
  instant: Date | string,
  options: Intl.DateTimeFormatOptions
): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: STUDIO_TIME_ZONE,
    ...options,
  }).format(toDate(instant));
}

/** "10:00 AM" */
export function formatStudioTime(instant: Date | string): string {
  return formatStudio(instant, { hour: "numeric", minute: "2-digit" });
}

/** "Monday, August 3, 2026" */
export function formatStudioDateLong(instant: Date | string): string {
  return formatStudio(instant, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** "Aug 3" */
export function formatStudioDateShort(instant: Date | string): string {
  return formatStudio(instant, { month: "short", day: "numeric" });
}

/** "Monday, August 3, 2026 at 10:00 AM" */
export function formatStudioDateTime(instant: Date | string): string {
  return `${formatStudioDateLong(instant)} at ${formatStudioTime(instant)}`;
}

/** Short studio timezone name for the given instant, e.g. "PDT". */
export function studioTimeZoneAbbrev(instant: Date = new Date()): string {
  return (
    new Intl.DateTimeFormat("en-US", {
      timeZone: STUDIO_TIME_ZONE,
      timeZoneName: "short",
    })
      .formatToParts(instant)
      .find((p) => p.type === "timeZoneName")?.value ?? ""
  );
}

/**
 * Format a plain "YYYY-MM-DD" calendar date without letting the viewer's
 * timezone shift it a day (`new Date("2026-08-03")` is UTC midnight, which is
 * Aug 2 in Portland).
 */
export function formatCalendarDate(
  date: string,
  options: Intl.DateTimeFormatOptions
): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(
    new Date(Date.UTC(year, month - 1, day))
  );
}
