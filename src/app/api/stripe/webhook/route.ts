import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/server";
import { sendEmail, FROM_EMAIL, brandedEmailWrapper } from "@/lib/email";
import Stripe from "stripe";

// Raw body needed for Stripe signature verification
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = await createServiceClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.order_id;

    if (orderId) {
      // Mark order as processing
      await supabase
        .from("orders")
        .update({ status: "processing" })
        .eq("id", orderId);

      // Activate any gift cards in this order
      const { data: order } = await supabase
        .from("orders")
        .select("*, gift_cards(*)")
        .eq("id", orderId)
        .single();

      if (order?.email) {
        // Check for gift card items in the order
        const items = order.items as { name: string; price: number }[];
        const hasGiftCard = items.some((i) => i.name.includes("Gift Card"));

        if (hasGiftCard) {
          // Find the gift card linked to purchaser email (most recently created)
          const { data: gc } = await supabase
            .from("gift_cards")
            .select("*")
            .eq("purchaser_email", order.email)
            .eq("active", false)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

          if (gc) {
            await supabase
              .from("gift_cards")
              .update({ active: true })
              .eq("code", gc.code);

            // Email gift card to recipient
            await sendEmail({
              from: FROM_EMAIL,
              to: gc.recipient_email,
              subject: `You received a $${gc.initial_balance} Gift Card — Tiffany Rose Designs 🌸`,
              html: brandedEmailWrapper(`
                <h2 style="font-family:Georgia,serif;font-size:22px;margin:0 0 16px;color:#1c1c1e;">
                  You've Been Gifted a Luxury Beauty Experience! ✨
                </h2>
                ${gc.message ? `<p style="font-family:Arial,sans-serif;font-size:15px;color:#444;font-style:italic;margin:0 0 20px;">&ldquo;${gc.message}&rdquo;</p>` : ""}
                <div style="text-align:center;background:#f0fbfa;border-radius:16px;padding:32px;margin:20px 0;border:2px solid #81D8D0;">
                  <p style="font-family:Georgia,serif;font-size:14px;color:#4a7a77;margin:0 0 8px;">Gift Card Value</p>
                  <p style="font-family:Georgia,serif;font-size:48px;font-weight:700;color:#1c1c1e;margin:0 0 16px;">$${gc.initial_balance}</p>
                  <p style="font-family:'Courier New',monospace;font-size:22px;font-weight:700;color:#81D8D0;letter-spacing:2px;margin:0;">${gc.code}</p>
                </div>
                <p style="font-family:Arial,sans-serif;font-size:14px;color:#444;line-height:1.6;">
                  Redeem this code when booking your appointment or at checkout in the shop. Valid for any service or product at Tiffany Rose Designs.
                </p>
                <p style="margin:24px 0;">
                  <a href="${process.env.NEXT_PUBLIC_SITE_URL}/booking" style="background:#81D8D0;color:#1c1c1e;padding:12px 24px;border-radius:24px;text-decoration:none;font-weight:600;font-family:Arial,sans-serif;display:inline-block;">
                    Book Your Appointment →
                  </a>
                </p>
              `),
            }, "gift-card-delivery");
          }
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
