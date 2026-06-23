import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = await createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { data, error } = await supabase
    .from("availability_overrides")
    .upsert({
      date: body.date,
      is_open: body.is_open,
      custom_open_time: body.is_open ? body.custom_open_time : null,
      custom_close_time: body.is_open ? body.custom_close_time : null,
      note: body.note || null,
    }, { onConflict: "date" })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
