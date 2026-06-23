import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { stripe, toCents } from "@/lib/stripe";
import { z } from "zod";

const schema = z.object({
  amount: z.number().positive(),
  reason: z.enum(["late_cancel_50", "late_cancel_100", "no_show"]),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const supabase = await createServiceClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = schema.parse(await req.json());

    const { data: booking } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", id)
      .single();

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (!booking.stripe_customer_id || !booking.stripe_payment_method_id) {
      return NextResponse.json(
        { error: "No payment method on file" },
        { status: 400 }
      );
    }

    // Off-session charge to card on file
    const pi = await stripe.paymentIntents.create({
      amount: toCents(body.amount),
      currency: "usd",
      customer: booking.stripe_customer_id,
      payment_method: booking.stripe_payment_method_id,
      confirm: true,
      off_session: true,
      description: `Policy fee: ${body.reason} — Booking ${id}`,
    });

    await supabase.from("bookings").update({ status: "no_show" }).eq("id", id);

    return NextResponse.json({ success: true, paymentIntentId: pi.id });
  } catch (err) {
    console.error("Charge error:", err);
    return NextResponse.json({ error: "Charge failed" }, { status: 500 });
  }
}
