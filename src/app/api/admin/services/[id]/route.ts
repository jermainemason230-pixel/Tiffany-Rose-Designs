import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { SERVICE_CATEGORIES } from "@/lib/types";

const schema = z.object({
  category: z.enum(SERVICE_CATEGORIES),
  name: z.string().trim().min(2, "Give the service a name"),
  description: z.string().trim().default(""),
  duration_min: z.number().int().positive("Duration must be at least 1 minute"),
  price_base: z.number().min(0, "Price can't be negative"),
  price_is_starting: z.boolean(),
  deposit_pct: z.number().int().min(0).max(100),
  is_addon: z.boolean(),
  active: z.boolean(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid service" },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("services")
    .update(parsed.data)
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

/**
 * Removing a service only truly deletes it when nothing references it.
 * A service attached to a past or upcoming booking is hidden instead
 * (active = false), so booking history keeps its service name and price.
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [bookingsRes, addonsRes] = await Promise.all([
    supabase.from("bookings").select("id").eq("service_id", id).limit(1),
    supabase.from("booking_addons").select("id").eq("addon_service_id", id).limit(1),
  ]);

  if (bookingsRes.error || addonsRes.error) {
    return NextResponse.json(
      { error: (bookingsRes.error ?? addonsRes.error)!.message },
      { status: 500 }
    );
  }

  const inUse = Boolean(bookingsRes.data?.length || addonsRes.data?.length);

  if (inUse) {
    const { error } = await supabase
      .from("services")
      .update({ active: false })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, deactivated: true });
  }

  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, deactivated: false });
}
