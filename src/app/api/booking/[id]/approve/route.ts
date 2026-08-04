import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";
import { sendEmail, FROM_EMAIL, brandedEmailWrapper } from "@/lib/email";
import { formatStudioDateTime, formatStudioDateShort } from "@/lib/timezone";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const supabase = await createServiceClient();

    // Verify admin session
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

    if (booking.status !== "pending") {
      return NextResponse.json({ error: "Booking is not pending" }, { status: 400 });
    }

    // Capture the deposit PaymentIntent
    if (booking.stripe_payment_intent_id && !booking.deposit_captured) {
      await stripe.paymentIntents.capture(booking.stripe_payment_intent_id);
    }

    // Update status
    await supabase
      .from("bookings")
      .update({ status: "approved", deposit_captured: true })
      .eq("id", id);

    // Push to Google Calendar (if configured)
    await pushToGoogleCalendar(booking);

    // Send confirmation email
    const confirmHtml = brandedEmailWrapper(`
      <h2 style="font-family:Georgia,serif;font-size:22px;margin:0 0 16px;color:#1c1c1e;">
        Your Appointment is Confirmed! ✨
      </h2>
      <p style="font-family:Arial,sans-serif;font-size:15px;color:#444;line-height:1.6;margin:0 0 16px;">
        Hi ${booking.client_name},<br/><br/>
        Exciting news — your appointment with Tiffany Rose Designs has been <strong>confirmed</strong>. We can't wait to see you!
      </p>
      <table style="width:100%;background:#f0fbfa;border-radius:10px;padding:20px;margin:20px 0;border-collapse:collapse;">
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Service</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">${booking.services?.name ?? "Service"}</td></tr>
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Date & Time</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">${formatStudioDateTime(booking.start_at as string)}</td></tr>
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Location</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;text-align:right;">7935 E Burnside St, Portland, OR</td></tr>
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Deposit Charged</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">$${booking.deposit_amount?.toFixed(2)}</td></tr>
      </table>
      <p style="font-family:Arial,sans-serif;font-size:14px;color:#666;line-height:1.6;">
        Please remember our <strong>48-hour cancellation policy</strong>. If you need to reschedule, please contact us as early as possible.
      </p>
      <p style="font-family:Arial,sans-serif;font-size:14px;color:#666;margin-top:16px;">
        Questions? Call or text <a href="tel:+19717779944" style="color:#81D8D0;">(971) 777-9944</a>
      </p>
    `);

    // Approval + capture already succeeded; report the email outcome so the
    // admin knows whether to follow up by phone.
    const clientNotified = await sendEmail(
      {
        from: FROM_EMAIL,
        to: booking.client_email,
        subject: `Appointment Confirmed — ${formatStudioDateShort(booking.start_at as string)} · Tiffany Rose Designs`,
        html: confirmHtml,
      },
      "booking-approved"
    );

    return NextResponse.json({ success: true, clientNotified });
  } catch (err) {
    console.error("Approve error:", err);
    return NextResponse.json({ error: "Failed to approve booking" }, { status: 500 });
  }
}

async function pushToGoogleCalendar(booking: Record<string, unknown>) {
  if (
    !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
    !process.env.GOOGLE_PRIVATE_KEY ||
    !process.env.GOOGLE_CALENDAR_ID
  ) {
    return; // Calendar not configured
  }

  try {
    const { google } = await import("googleapis");
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: (process.env.GOOGLE_PRIVATE_KEY as string).replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/calendar"],
    });
    const calendar = google.calendar({ version: "v3", auth });

    await calendar.events.insert({
      calendarId: process.env.GOOGLE_CALENDAR_ID,
      requestBody: {
        summary: `${booking.client_name} — ${(booking as { services?: { name?: string } }).services?.name ?? "Appointment"}`,
        description: `Phone: ${booking.client_phone}\nEmail: ${booking.client_email}${booking.notes ? `\nNotes: ${booking.notes}` : ""}`,
        start: {
          dateTime: booking.start_at as string,
          timeZone: "America/Los_Angeles",
        },
        end: {
          dateTime: booking.end_at as string,
          timeZone: "America/Los_Angeles",
        },
        location: "7935 E Burnside St, Portland, OR 97215",
      },
    });
  } catch (err) {
    console.error("Google Calendar push failed:", err);
    // Non-fatal — don't fail the approval
  }
}
