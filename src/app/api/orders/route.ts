import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { stripe, toCents } from "@/lib/stripe";
import { nanoid } from "nanoid";

const itemSchema = z.object({
  product_id: z.string(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().int().positive(),
});

const schema = z.object({
  customerName: z.string().min(2),
  email: z.string().email(),
  items: z.array(itemSchema).min(1),
  shippingMethod: z.enum(["ship", "pickup"]),
  shippingFee: z.number().min(0),
  giftCard: z
    .object({
      recipientName: z.string(),
      recipientEmail: z.string().email(),
      message: z.string().optional(),
      amount: z.number().positive(),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  try {
    const data = schema.parse(await req.json());
    const supabase = await createServiceClient();

    const subtotal = data.items.reduce((s, i) => s + i.price * i.quantity, 0);
    const orderTotal = subtotal + data.shippingFee;

    // Build Stripe line items
    const lineItems = data.items.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: { name: item.name },
        unit_amount: toCents(item.price),
      },
      quantity: item.quantity,
    }));

    if (data.shippingFee > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: { name: "Shipping" },
          unit_amount: toCents(data.shippingFee),
        },
        quantity: 1,
      });
    }

    // Create order record first
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        customer_name: data.customerName,
        email: data.email,
        items: data.items,
        subtotal,
        shipping_method: data.shippingMethod,
        shipping_fee: data.shippingFee,
        total: orderTotal,
        status: "pending",
      })
      .select("id")
      .single();

    if (orderErr || !order) throw new Error("Failed to create order");

    // If gift card, generate code
    if (data.giftCard) {
      const code = `TRD-${nanoid(4).toUpperCase()}-${nanoid(4).toUpperCase()}`;
      await supabase.from("gift_cards").insert({
        code,
        initial_balance: data.giftCard.amount,
        current_balance: data.giftCard.amount,
        purchaser_email: data.email,
        recipient_email: data.giftCard.recipientEmail,
        recipient_name: data.giftCard.recipientName,
        message: data.giftCard.message ?? null,
        active: false, // activated after payment
      });
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      customer_email: data.email,
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/shop/success?order=${order.id}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/shop`,
      metadata: { order_id: order.id },
    });

    await supabase
      .from("orders")
      .update({ stripe_payment_intent_id: session.payment_intent as string })
      .eq("id", order.id);

    return NextResponse.json({ url: session.url, orderId: order.id });
  } catch (err) {
    console.error("Order error:", err);
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? "Validation error" }, { status: 400 });
    }
    return NextResponse.json({ error: "Order creation failed" }, { status: 500 });
  }
}
