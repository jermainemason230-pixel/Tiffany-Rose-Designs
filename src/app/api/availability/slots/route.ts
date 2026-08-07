import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateSlots } from "@/lib/availability";
import { studioDayBoundsUtc } from "@/lib/timezone";

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date");
  const duration = Number(req.nextUrl.searchParams.get("duration"));

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !duration) {
    return NextResponse.json({ error: "Missing date or duration" }, { status: 400 });
  }

  try {
    const supabase = await createClient();

    // Day boundaries as absolute instants in the studio timezone — a Portland
    // day is 07:00Z–07:00Z, not 00:00Z–00:00Z.
    const { start: dayStart, end: dayEnd } = studioDayBoundsUtc(date);

    const [templateRes, overridesRes, bookingsRes, settingsRes] = await Promise.all([
      supabase.from("availability_template").select("*").eq("active", true),
      supabase.from("availability_overrides").select("*").eq("date", date),
      // Any booking that *overlaps* the day, including one that started the
      // day before and runs into it.
      supabase
        .from("bookings")
        .select("start_at, end_at, status")
        .lt("start_at", dayEnd.toISOString())
        .gt("end_at", dayStart.toISOString())
        .in("status", ["pending", "approved"]),
      supabase
        .from("settings")
        .select("key, value")
        .in("key", ["buffer_min", "min_notice_hours", "booking_window_days"]),
    ]);

    const settings = Object.fromEntries(
      (settingsRes.data ?? []).map((s) => [s.key, Number(s.value)])
    );

    const slots = generateSlots({
      date,
      serviceDurationMin: duration,
      template: templateRes.data ?? [],
      overrides: overridesRes.data ?? [],
      existingBookings: (bookingsRes.data ?? []) as any[],
      bufferMin: settings.buffer_min ?? 60,
      minNoticeHours: settings.min_notice_hours ?? 24,
      bookingWindowDays: settings.booking_window_days ?? 21,
    });

    return NextResponse.json({ slots });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ slots: [] });
  }
}
