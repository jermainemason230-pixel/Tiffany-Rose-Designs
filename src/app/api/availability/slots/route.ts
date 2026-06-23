import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateSlots } from "@/lib/availability";

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date");
  const duration = Number(req.nextUrl.searchParams.get("duration"));

  if (!date || !duration) {
    return NextResponse.json({ error: "Missing date or duration" }, { status: 400 });
  }

  try {
    const supabase = await createClient();

    const [templateRes, overridesRes, bookingsRes, settingsRes] = await Promise.all([
      supabase.from("availability_template").select("*").eq("active", true),
      supabase.from("availability_overrides").select("*").eq("date", date),
      supabase
        .from("bookings")
        .select("start_at, end_at, status")
        .gte("start_at", `${date}T00:00:00`)
        .lte("start_at", `${date}T23:59:59`)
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
      bookingWindowDays: settings.booking_window_days ?? 7,
    });

    return NextResponse.json({ slots });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ slots: [] });
  }
}
