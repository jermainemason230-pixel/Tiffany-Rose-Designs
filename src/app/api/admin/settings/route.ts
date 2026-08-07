import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

// Every setting the admin UI can write, with the range it has to stay in.
// Anything outside this list is rejected rather than silently stored.
const NUMERIC_SETTINGS: Record<string, { min: number; max: number; label: string }> = {
  booking_window_days: { min: 1, max: 120, label: "Booking window" },
  min_notice_hours: { min: 0, max: 336, label: "Minimum notice" },
  buffer_min: { min: 0, max: 240, label: "Buffer time" },
  shipping_fee: { min: 0, max: 1000, label: "Shipping fee" },
};

export async function PUT(req: NextRequest) {
  const supabase = await createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { key, value } = await req.json();
  const rule = NUMERIC_SETTINGS[key];
  if (!rule) {
    return NextResponse.json({ error: `Unknown setting "${key}"` }, { status: 400 });
  }

  const num = Number(value);
  if (!Number.isFinite(num) || num < rule.min || num > rule.max) {
    return NextResponse.json(
      { error: `${rule.label} must be between ${rule.min} and ${rule.max}` },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("settings")
    .upsert({ key, value: String(num) }, { onConflict: "key" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
