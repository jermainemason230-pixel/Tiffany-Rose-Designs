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
  price_is_starting: z.boolean().default(false),
  deposit_pct: z.number().int().min(0).max(100).default(10),
  is_addon: z.boolean().default(false),
  active: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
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

  const { data: service, error } = await supabase
    .from("services")
    .insert(parsed.data)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ service });
}
