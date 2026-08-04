import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { stripe, toCents } from "@/lib/stripe";
import { sendEmail, FROM_EMAIL, OWNER_EMAIL, STUDIO_NAME, brandedEmailWrapper } from "@/lib/email";
import { addMinutes, parseISO } from "date-fns";
import { formatStudioDateLong, formatStudioTime, studioDateString } from "@/lib/timezone";

const schema = z.object({
  serviceId: z.uuid("Please select a service"),
  addonIds: z.array(z.uuid()).optional().default([]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeSlot: z.iso.datetime(),
  clientName: z.string().min(2),
  clientEmail: z.string().email(),
  clientPhone: z.string().min(6),
  notes: z.string().optional().default(""),
  payInFull: z.boolean().optional().default(false),
  giftCardCode: z.string().nullable().optional(),
  giftCardAmount: z.number().min(0).optional().default(0),
  cardholderName: z.string().min(2),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);
    const supabase = await createServiceClient();

    // Fetch service & addons
    const { data: services, error: svcErr } = await supabase
      .from("services")
      .select("*")
      .in("id", [data.serviceId, ...data.addonIds]);

    if (svcErr) {
      console.error("Service lookup failed:", svcErr);
      return NextResponse.json(
        { error: "We couldn't load that service. Please refresh and try again." },
        { status: 500 }
      );
    }

    if (!services?.length) {
      return NextResponse.json({ error: "Service not found" }, { status: 400 });
    }

    const service = services.find((s) => s.id === data.serviceId);
    const addons = services.filter((s) => data.addonIds.includes(s.id));

    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 400 });
    }

    // Calculate times
    const totalDuration =
      service.duration_min +
      addons.reduce((s: number, a: { duration_min: number }) => s + a.duration_min, 0);

    const startAt = parseISO(data.timeSlot);
    const endAt = addMinutes(startAt, totalDuration);
    // Derive the calendar date from the chosen instant in studio time rather
    // than trusting the client's copy of it.
    const appointmentDate = studioDateString(startAt);

    // Check for slot conflicts. Strict inequalities so a booking that ends
    // exactly when this one starts isn't treated as an overlap.
    const { data: conflicts } = await supabase
      .from("bookings")
      .select("id")
      .in("status", ["pending", "approved"])
      .lt("start_at", endAt.toISOString())
      .gt("end_at", startAt.toISOString())
      .limit(1);

    if (conflicts && conflicts.length > 0) {
      return NextResponse.json(
        { error: "This time slot is no longer available. Please select another." },
        { status: 409 }
      );
    }

    // Calculate amounts
    const serviceTotal =
      service.price_base + addons.reduce((s: number, a: { price_base: number }) => s + a.price_base, 0);
    const depositAmt = data.payInFull
      ? serviceTotal
      : Math.round(serviceTotal * (service.deposit_pct / 100));
    const amountAfterGC = Math.max(0, depositAmt - (data.giftCardAmount ?? 0));

    // Create Stripe customer
    const customer = await stripe.customers.create({
      name: data.clientName,
      email: data.clientEmail,
      phone: data.clientPhone,
      metadata: { source: "tiffany_rose_booking" },
    });

    // Create PaymentIntent with manual capture
    let paymentIntent = null;
    if (amountAfterGC > 0) {
      paymentIntent = await stripe.paymentIntents.create({
        amount: toCents(amountAfterGC),
        currency: "usd",
        customer: customer.id,
        capture_method: "manual",
        setup_future_usage: "off_session",
        description: `${service.name} deposit — ${data.clientName}`,
        metadata: {
          service_name: service.name,
          client_email: data.clientEmail,
          appointment_date: appointmentDate,
        },
      });
    }

    // Deduct gift card balance if applied
    if (data.giftCardCode && data.giftCardAmount && data.giftCardAmount > 0) {
      await supabase.rpc("deduct_gift_card", {
        p_code: data.giftCardCode,
        p_amount: data.giftCardAmount,
      });
    }

    // Create booking record
    const { data: booking, error: bookingErr } = await supabase
      .from("bookings")
      .insert({
        service_id: data.serviceId,
        client_name: data.clientName,
        client_email: data.clientEmail,
        client_phone: data.clientPhone,
        start_at: startAt.toISOString(),
        end_at: endAt.toISOString(),
        status: "pending",
        stripe_customer_id: customer.id,
        stripe_payment_intent_id: paymentIntent?.id ?? null,
        deposit_amount: depositAmt,
        deposit_captured: false,
        paid_in_full: data.payInFull,
        total_amount: serviceTotal,
        gift_card_code: data.giftCardCode ?? null,
        gift_card_amount: data.giftCardAmount ?? 0,
        notes: data.notes,
        policy_acknowledged: true,
      })
      .select("id")
      .single();

    if (bookingErr || !booking) {
      throw new Error("Failed to create booking");
    }

    // Insert addons
    if (addons.length > 0) {
      await supabase.from("booking_addons").insert(
        addons.map((a: { id: string }) => ({
          booking_id: booking.id,
          addon_service_id: a.id,
        }))
      );
    }

    // Send emails — always render the appointment in studio (Portland) time,
    // never in the server's UTC clock.
    const appointmentLabel = `${formatStudioDateLong(startAt)} at ${formatStudioTime(startAt)}`;

    const clientEmailHtml = brandedEmailWrapper(`
      <h2 style="font-family:Georgia,serif;font-size:22px;margin:0 0 16px;color:#1c1c1e;">
        Booking Request Received! 🌸
      </h2>
      <p style="font-family:Arial,sans-serif;font-size:15px;color:#444;line-height:1.6;margin:0 0 16px;">
        Hi ${data.clientName},<br/><br/>
        Thank you for booking with Tiffany Rose Designs! Your appointment request has been received and is <strong>pending confirmation</strong> — you'll hear back within 24 hours.
      </p>
      <table style="width:100%;background:#f0fbfa;border-radius:10px;padding:20px;margin:20px 0;border-collapse:collapse;">
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Service</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">${service.name}</td></tr>
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Date & Time</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">${appointmentLabel}</td></tr>
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Deposit</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">$${depositAmt.toFixed(2)} (authorized)</td></tr>
      </table>
      <p style="font-family:Arial,sans-serif;font-size:14px;color:#666;line-height:1.6;">
        Your card has been <strong>authorized but not charged</strong>. The deposit will only be captured once Tiffany confirms your appointment.
      </p>
      <p style="font-family:Arial,sans-serif;font-size:14px;color:#666;line-height:1.6;margin-top:20px;">
        Questions? Reply to this email or call <a href="tel:+19717779944" style="color:#81D8D0;">(971) 777-9944</a>.
      </p>
    `);

    const ownerEmailHtml = brandedEmailWrapper(`
      <h2 style="font-family:Georgia,serif;font-size:22px;margin:0 0 16px;color:#1c1c1e;">
        New Booking Request
      </h2>
      <table style="width:100%;background:#f0fbfa;border-radius:10px;padding:20px;margin:0 0 20px;border-collapse:collapse;">
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Client</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">${data.clientName}</td></tr>
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Email</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;text-align:right;">${data.clientEmail}</td></tr>
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Phone</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;text-align:right;">${data.clientPhone}</td></tr>
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Service</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">${service.name}</td></tr>
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Date & Time</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">${appointmentLabel}</td></tr>
        <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Total</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">$${serviceTotal.toFixed(2)}</td></tr>
        ${data.notes ? `<tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;vertical-align:top;">Notes</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;text-align:right;">${data.notes}</td></tr>` : ""}
      </table>
      <p style="font-family:Arial,sans-serif;font-size:14px;color:#444;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/admin/bookings/${booking.id}" style="background:#81D8D0;color:#1c1c1e;padding:10px 20px;border-radius:20px;text-decoration:none;font-weight:600;display:inline-block;">
          Review in Admin →
        </a>
      </p>
    `);

    // The booking row and card authorization already exist, so a failed
    // notification must not fail the request — but it must never pass silently.
    const [clientNotified, ownerNotified] = await Promise.all([
      sendEmail(
        {
          from: FROM_EMAIL,
          to: data.clientEmail,
          subject: `Booking Request Received — ${service.name} · ${STUDIO_NAME}`,
          html: clientEmailHtml,
        },
        "booking-client-confirmation"
      ),
      sendEmail(
        {
          from: FROM_EMAIL,
          to: OWNER_EMAIL,
          replyTo: data.clientEmail,
          subject: `New Booking Request: ${data.clientName} — ${service.name} (${appointmentDate})`,
          html: ownerEmailHtml,
        },
        "booking-owner-alert"
      ),
    ]);

    if (!ownerNotified) {
      // Loud on purpose: nobody at the studio knows this booking exists.
      console.error(
        `[booking:${booking.id}] OWNER WAS NOT NOTIFIED of a new booking from ` +
          `${data.clientName} <${data.clientEmail}> (${data.clientPhone}) for ` +
          `${appointmentLabel}. Check Gmail SMTP delivery to ${OWNER_EMAIL}.`
      );
    }

    return NextResponse.json({
      bookingId: booking.id,
      clientSecret: paymentIntent?.client_secret ?? null,
      clientNotified,
      ownerNotified,
    });
  } catch (err) {
    console.error("Booking error:", err);
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? "Validation error" }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Failed to create booking. Please try again." },
      { status: 500 }
    );
  }
}
