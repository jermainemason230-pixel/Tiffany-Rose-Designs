import { addMinutes, isAfter, parseISO } from "date-fns";
import {
  addCalendarDays,
  calendarDayOfWeek,
  minutesToLabel,
  studioDateString,
  studioTimeStringToUtc,
  studioWallTimeToUtc,
  timeStringToMinutes,
} from "./timezone";
import type {
  AvailabilityTemplate,
  AvailabilityOverride,
  Booking,
  TimeSlot,
} from "./types";

interface GenerateSlotsOptions {
  date: string; // YYYY-MM-DD
  serviceDurationMin: number;
  template: AvailabilityTemplate[];
  overrides: AvailabilityOverride[];
  existingBookings: Booking[];
  bufferMin: number;
  minNoticeHours: number;
  bookingWindowDays: number;
}

/**
 * Resolve the open/close wall-clock times for a studio calendar date.
 * An override wins over the weekly template; an open override that doesn't
 * specify custom hours falls back to the template hours for that weekday.
 */
function resolveHours(
  date: string,
  template: AvailabilityTemplate[],
  overrides: AvailabilityOverride[]
): { openTime: string; closeTime: string } | null {
  const templateDay = template.find(
    (t) => t.day_of_week === calendarDayOfWeek(date) && t.active
  );
  const override = overrides.find((o) => o.date === date);

  if (override) {
    if (!override.is_open) return null; // explicitly closed
    const openTime = override.custom_open_time ?? templateDay?.open_time ?? null;
    const closeTime = override.custom_close_time ?? templateDay?.close_time ?? null;
    if (!openTime || !closeTime) return null;
    return { openTime, closeTime };
  }

  if (!templateDay) return null; // no template for this day
  return { openTime: templateDay.open_time, closeTime: templateDay.close_time };
}

export function generateSlots(options: GenerateSlotsOptions): TimeSlot[] {
  const {
    date,
    serviceDurationMin,
    template,
    overrides,
    existingBookings,
    bufferMin,
    minNoticeHours,
    bookingWindowDays,
  } = options;

  const now = new Date();

  // Check booking window (compared as studio calendar days, not raw instants)
  const today = studioDateString(now);
  if (date < today) return [];
  if (date > addCalendarDays(today, bookingWindowDays)) return [];

  const hours = resolveHours(date, template, overrides);
  if (!hours) return [];

  const openMin = timeStringToMinutes(hours.openTime);
  const closeMin = timeStringToMinutes(hours.closeTime);

  // Minimum notice cutoff
  const noticeCutoff = addMinutes(now, minNoticeHours * 60);

  const slots: TimeSlot[] = [];

  // Step through the day in studio wall-clock minutes and convert each
  // candidate to an absolute instant, so slots stay pinned to the studio's
  // clock (and stay correct across a DST changeover).
  for (let minute = openMin; ; minute += 30) {
    // The service itself must finish by closing time. The post-appointment
    // buffer only needs to fit before the *next* booking, not before
    // closing — otherwise the last bookable slot of the day is pushed back
    // unnecessarily (e.g. a 60-min buffer would block a 4pm slot for a
    // 1-hour service on a 5pm close).
    if (minute + serviceDurationMin > closeMin) break;

    const start = studioWallTimeToUtc(date, 0, minute);
    const end = addMinutes(start, serviceDurationMin);

    // Slot must be at or after the notice cutoff
    if (start < noticeCutoff) continue;

    // Check for conflicts with existing bookings
    const hasConflict = existingBookings.some((b) => {
      if (!["pending", "approved"].includes(b.status)) return false;
      const bStart = parseISO(b.start_at);
      const bEnd = addMinutes(parseISO(b.end_at), bufferMin);
      return start < bEnd && end > bStart;
    });

    if (!hasConflict) {
      slots.push({
        start: start.toISOString(),
        end: end.toISOString(),
        label: minutesToLabel(minute),
      });
    }
  }

  return slots;
}

export function getAvailableDates(
  template: AvailabilityTemplate[],
  overrides: AvailabilityOverride[],
  bookingWindowDays: number,
  minNoticeHours: number
): string[] {
  const dates: string[] = [];
  const now = new Date();
  const noticeCutoff = addMinutes(now, minNoticeHours * 60);
  const today = studioDateString(now);

  for (let i = 0; i <= bookingWindowDays; i++) {
    const dateStr = addCalendarDays(today, i);

    const hours = resolveHours(dateStr, template, overrides);
    if (!hours) continue;

    // Keep the day only if it still has time left after the notice cutoff
    const close = studioTimeStringToUtc(dateStr, hours.closeTime);
    if (isAfter(close, noticeCutoff)) {
      dates.push(dateStr);
    }
  }

  return dates;
}
