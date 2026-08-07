import { createClient } from "@/lib/supabase/server";
import { AvailabilityEditor } from "@/components/admin/AvailabilityEditor";
import { studioDateString } from "@/lib/timezone";

export default async function AdminAvailabilityPage() {
  const supabase = await createClient();
  const [templateRes, overridesRes, settingsRes] = await Promise.all([
    supabase.from("availability_template").select("*").order("day_of_week"),
    supabase
      .from("availability_overrides")
      .select("*")
      .gte("date", studioDateString())
      .order("date"),
    supabase
      .from("settings")
      .select("key, value")
      .in("key", ["booking_window_days", "min_notice_hours"]),
  ]);

  const settings = Object.fromEntries(
    (settingsRes.data ?? []).map((s) => [s.key, Number(s.value)])
  );

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold">Availability</h1>
        <p className="text-muted-foreground mt-1">
          Manage how far ahead clients can book, weekly hours, and per-day overrides
        </p>
      </div>
      <AvailabilityEditor
        initialTemplate={templateRes.data ?? []}
        initialOverrides={overridesRes.data ?? []}
        initialBookingWindowDays={settings.booking_window_days ?? 21}
        initialMinNoticeHours={settings.min_notice_hours ?? 24}
      />
    </div>
  );
}
