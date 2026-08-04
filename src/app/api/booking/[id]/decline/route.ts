import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";
import { sendEmail, FROM_EMAIL, brandedEmailWrapper } from "@/lib/email";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const supabase = await createServiceClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: booking, error } = await supabase
      .from("bookings")
      .select("*, services(*)")
      .eq("id", id)
      .single();

    if (error || !booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Cancel/void the PaymentIntent (releases the hold)
    if (booking.stripe_payment_intent_id && !booking.deposit_captured) {
      await stripe.paymentIntents.cancel(booking.stripe_payment_intent_id);
    }

    await supabase
      .from("bookings")
      .update({ status: "declined" })
      .eq("id", id);

    // Email the client
    const declineHtml = brandedEmailWrapper(`
      <h2 style="font-family:Georgia,serif;font-size:22px;margin:0 0 16px;color:#1c1c1e;">
        Booking Update
      </h2>
      <p style="font-family:Arial,sans-serif;font-size:15px;color:#444;line-height:1.6;margin:0 0 16px;">
        Hi ${booking.client_name},<br/><br/>
        Unfortunately, Tiffany is unable to accommodate your requested appointment at this time. Your authorization hold has been fully released — <strong>no charge was made to your card.</strong>
      </p>
      <p style="font-family:Arial,sans-serif;font-size:14px;color:#444;line-height:1.6;">
        We'd love to find another time that works! Please visit the booking page to choose a new date, or give us a call:
      </p>
      <p style="margin:20px 0;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/booking" style="background:#81D8D0;color:#1c1c1e;padding:12px 24px;border-radius:24px;text-decoration:none;font-weight:600;font-family:Arial,sans-serif;display:inline-block;">
          Book a New Time
        </a>
      </p>
      <p style="font-family:Arial,sans-serif;font-size:14px;color:#666;">
        Call: <a href="tel:+19717779944" style="color:#81D8D0;">(971) 777-9944</a>
      </p>
    `);

    const clientNotified = await sendEmail(
      {
        from: FROM_EMAIL,
        to: booking.client_email,
        subject: `Booking Update — Tiffany Rose Designs`,
        html: declineHtml,
      },
      "booking-declined"
    );

    return NextResponse.json({ success: true, clientNotified });
  } catch (err) {
    console.error("Decline error:", err);
    return NextResponse.json({ error: "Failed to decline booking" }, { status: 500 });
  }
}
