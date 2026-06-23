import {
  addMinutes,
  format,
  parseISO,
  isAfter,
  isBefore,
  startOfDay,
  setHours,
  setMinutes,
  getDay,
  addDays,
} from "date-fns";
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

function parseTime(timeStr: string, baseDate: Date): Date {
  const [hours, minutes] = timeStr.split(":").map(Number);
  let d = new Date(baseDate);
  d = setHours(d, hours);
  d = setMinutes(d, minutes);
  d.setSeconds(0, 0);
  return d;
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

  const baseDate = startOfDay(parseISO(date));
  const dayOfWeek = getDay(baseDate); // 0=Sun, 6=Sat

  // Check booking window
  const now = new Date();
  const windowEnd = addDays(now, bookingWindowDays);
  if (isAfter(baseDate, windowEnd)) return [];

  // Check for override first
  const override = overrides.find((o) => o.date === date);

  let openTime: string | null = null;
  let closeTime: string | null = null;

  if (override) {
    if (!override.is_open) return []; // explicitly closed
    openTime = override.custom_open_time ?? null;
    closeTime = override.custom_close_time ?? null;
  } else {
    const templateDay = template.find(
      (t) => t.day_of_week === dayOfWeek && t.active
    );
    if (!templateDay) return []; // no template for this day
    openTime = templateDay.open_time;
    closeTime = templateDay.close_time;
  }

  if (!openTime || !closeTime) return [];

  const open = parseTime(openTime, baseDate);
  const close = parseTime(closeTime, baseDate);

  // Minimum notice cutoff
  const noticeCutoff = addMinutes(now, minNoticeHours * 60);

  const slots: TimeSlot[] = [];
  let cursor = new Date(open);

  while (true) {
    const slotEnd = addMinutes(cursor, serviceDurationMin);

    // The service itself must finish by closing time. The post-appointment
    // buffer only needs to fit before the *next* booking, not before
    // closing — otherwise the last bookable slot of the day is pushed back
    // unnecessarily (e.g. a 60-min buffer would block a 4pm slot for a
    // 1-hour service on a 5pm close).
    if (isAfter(slotEnd, close)) break;

    // Slot must be after the notice cutoff
    if (isAfter(cursor, noticeCutoff) || isSameMinute(cursor, noticeCutoff)) {
      // Check for conflicts with existing bookings
      const hasConflict = existingBookings.some((b) => {
        if (!["pending", "approved"].includes(b.status)) return false;
        const bStart = parseISO(b.start_at);
        const bEnd = addMinutes(parseISO(b.end_at), bufferMin);
        return cursor < bEnd && slotEnd > bStart;
      });

      if (!hasConflict) {
        slots.push({
          start: cursor.toISOString(),
          end: slotEnd.toISOString(),
          label: format(cursor, "h:mm a"),
        });
      }
    }

    cursor = addMinutes(cursor, 30); // Step by 30 minutes
  }

  return slots;
}

function isSameMinute(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate() &&
    a.getHours() === b.getHours() &&
    a.getMinutes() === b.getMinutes()
  );
}

export function getAvailableDates(
  template: AvailabilityTemplate[],
  overrides: AvailabilityOverride[],
  bookingWindowDays: number,
  minNoticeHours: number
): string[] {
  const dates: string[] = [];
  const now = new Date();
  const noticeCutoff = addDays(now, minNoticeHours / 24);

  for (let i = 0; i <= bookingWindowDays; i++) {
    const d = addDays(now, i);
    const dateStr = format(d, "yyyy-MM-dd");
    const dayOfWeek = getDay(d);

    const override = overrides.find((o) => o.date === dateStr);

    if (override) {
      if (override.is_open) dates.push(dateStr);
      continue;
    }

    const templateDay = template.find(
      (t) => t.day_of_week === dayOfWeek && t.active
    );
    if (!templateDay) continue;

    // Check if the day has any slots after notice cutoff
    const close = parseTime(templateDay.close_time, startOfDay(d));
    if (isAfter(close, noticeCutoff)) {
      dates.push(dateStr);
    }
  }

  return dates;
}
