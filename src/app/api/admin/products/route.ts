import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = await createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { data: product, error } = await supabase
    .from("products")
    .insert({
      name: body.name,
      description: body.description,
      price: body.price,
      stock: body.stock,
      kind: body.kind ?? "haircare",
      shipping_eligible: body.shipping_eligible ?? true,
      active: true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ product });
}
