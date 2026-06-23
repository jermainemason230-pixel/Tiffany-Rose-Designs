import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const { code } = await req.json();
    if (!code) return NextResponse.json({ valid: false, message: "No code provided" }, { status: 400 });

    const supabase = await createClient();
    const { data: gc, error } = await supabase
      .from("gift_cards")
      .select("code, current_balance, active")
      .eq("code", code.toUpperCase())
      .single();

    if (error || !gc) {
      return NextResponse.json({ valid: false, message: "Gift card not found" }, { status: 404 });
    }

    if (!gc.active) {
      return NextResponse.json({ valid: false, message: "This gift card has been deactivated" });
    }

    if (gc.current_balance <= 0) {
      return NextResponse.json({ valid: false, message: "This gift card has no remaining balance" });
    }

    return NextResponse.json({ valid: true, balance: gc.current_balance });
  } catch {
    return NextResponse.json({ valid: false, message: "Validation failed" }, { status: 500 });
  }
}
