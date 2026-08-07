import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAvailableDates } from "@/lib/availability";
import { studioDateString } from "@/lib/timezone";

export async function GET() {
  try {
    const supabase = await createClient();

    const [templateRes, overridesRes, settingsRes] = await Promise.all([
      supabase.from("availability_template").select("*").eq("active", true),
      supabase
        .from("availability_overrides")
        .select("*")
        .gte("date", studioDateString()),
      supabase
        .from("settings")
        .select("key, value")
        .in("key", ["booking_window_days", "min_notice_hours"]),
    ]);

    const settings = Object.fromEntries(
      (settingsRes.data ?? []).map((s) => [s.key, Number(s.value)])
    );
    const bookingWindowDays = settings.booking_window_days ?? 21;
    const minNoticeHours = settings.min_notice_hours ?? 24;

    const dates = getAvailableDates(
      templateRes.data ?? [],
      overridesRes.data ?? [],
      bookingWindowDays,
      minNoticeHours
    );

    return NextResponse.json({ dates });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ dates: [] });
  }
}
