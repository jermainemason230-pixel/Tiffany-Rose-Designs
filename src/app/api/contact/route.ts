import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail, FROM_EMAIL, OWNER_EMAIL, brandedEmailWrapper } from "@/lib/email";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(2),
  message: z.string().min(10),
});

export async function POST(req: NextRequest) {
  try {
    const data = schema.parse(await req.json());

    const delivered = await sendEmail({
      from: FROM_EMAIL,
      to: OWNER_EMAIL,
      replyTo: data.email,
      subject: `Contact Form: ${data.subject} — from ${data.name}`,
      html: brandedEmailWrapper(`
        <h2 style="font-family:Georgia,serif;font-size:20px;margin:0 0 16px;color:#1c1c1e;">New Contact Form Message</h2>
        <table style="width:100%;background:#f0fbfa;border-radius:10px;padding:20px;margin:0 0 20px;border-collapse:collapse;">
          <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Name</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;font-weight:600;text-align:right;">${data.name}</td></tr>
          <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Email</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;text-align:right;"><a href="mailto:${data.email}" style="color:#81D8D0;">${data.email}</a></td></tr>
          ${data.phone ? `<tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Phone</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;text-align:right;">${data.phone}</td></tr>` : ""}
          <tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;color:#666;">Subject</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;font-weight:600;text-align:right;">${data.subject}</td></tr>
        </table>
        <div style="background:#fff;border:1px solid #d1f0ee;border-radius:10px;padding:20px;">
          <p style="font-family:Arial,sans-serif;font-size:14px;color:#1c1c1e;line-height:1.7;margin:0;white-space:pre-wrap;">${data.message}</p>
        </div>
      `),
    }, "contact-form");

    // Don't tell the sender their message went through when it didn't.
    if (!delivered) {
      return NextResponse.json(
        { error: "We couldn't send your message right now. Please call (971) 777-9944." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact error:", err);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
