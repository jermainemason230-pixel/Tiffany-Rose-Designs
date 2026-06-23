import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function PUT(req: NextRequest) {
  const supabase = await createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { template } = await req.json();
  const updates = template.map((t: Record<string, unknown>) => ({
    day_of_week: t.day_of_week,
    open_time: t.open_time,
    close_time: t.close_time,
    active: t.active,
  }));

  for (const update of updates) {
    await supabase
      .from("availability_template")
      .update({ open_time: update.open_time, close_time: update.close_time, active: update.active })
      .eq("day_of_week", update.day_of_week);
  }

  return NextResponse.json({ success: true });
}
