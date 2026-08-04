import nodemailer, { type Transporter } from "nodemailer";

/**
 * Outgoing mail over Gmail SMTP.
 *
 * Gmail needs no verified sending domain, so notifications work without owning
 * or configuring DNS. Auth is a Google account with 2-Step Verification plus a
 * generated App Password — a normal account password will be rejected.
 *
 * Limit is ~500 recipients/day, well clear of this studio's volume.
 */

export const STUDIO_NAME = "Tiffany Rose Designs";

// Where Tiffany receives booking + contact notifications.
export const OWNER_EMAIL = process.env.OWNER_EMAIL ?? "Tifacop@hotmail.com";

// Clients reply to the inbox Tiffany actually reads, not the Gmail account used
// to authenticate with SMTP. Individual sends can still override this.
export const REPLY_TO_EMAIL = process.env.REPLY_TO_EMAIL ?? OWNER_EMAIL;

// Gmail rewrites the envelope sender to the authenticated account, so the
// display name is the only part we control here.
export const FROM_EMAIL = process.env.GMAIL_USER
  ? `"${STUDIO_NAME}" <${process.env.GMAIL_USER}>`
  : STUDIO_NAME;

// Lazy so a missing credential can't break builds or unrelated routes.
let _transport: Transporter | null = null;

function getTransport(): Transporter | null {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;

  if (!_transport) {
    _transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
    });
  }
  return _transport;
}

export function isEmailConfigured(): boolean {
  return getTransport() !== null;
}

type SendArgs = {
  from?: string;
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
};

/**
 * Send an email and actually surface the outcome.
 *
 * Returns true only when the SMTP server accepted the message. Never throws —
 * callers treat a failed notification as non-fatal but must be able to log it.
 */
export async function sendEmail(args: SendArgs, context: string): Promise<boolean> {
  const transport = getTransport();
  if (!transport) {
    console.error(
      `[email:${context}] Gmail SMTP is not configured (GMAIL_USER / GMAIL_APP_PASSWORD) ` +
        `— email NOT sent to ${args.to}`
    );
    return false;
  }

  try {
    const info = await transport.sendMail({
      from: args.from ?? FROM_EMAIL,
      to: args.to,
      subject: args.subject,
      html: args.html,
      replyTo: args.replyTo ?? REPLY_TO_EMAIL,
    });

    // A recipient can be accepted by the server yet still be rejected per-address.
    if (info.rejected?.length) {
      console.error(`[email:${context}] SMTP rejected recipient(s): ${info.rejected.join(", ")}`);
      return false;
    }

    console.log(`[email:${context}] sent to ${args.to} (id: ${info.messageId})`);
    return true;
  } catch (err) {
    console.error(`[email:${context}] send failed for ${args.to}:`, err);
    return false;
  }
}

export function brandedEmailWrapper(content: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${STUDIO_NAME}</title>
</head>
<body style="margin:0;padding:0;background-color:#f7fafa;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f7fafa;padding:24px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.06);">
          <!-- Header -->
          <tr>
            <td style="background-color:#81D8D0;padding:32px 40px;text-align:center;">
              <h1 style="margin:0;font-family:Georgia,serif;font-size:28px;font-weight:700;color:#1c1c1e;letter-spacing:0.5px;">
                Tiffany Rose Designs
              </h1>
              <p style="margin:8px 0 0;font-family:Georgia,serif;font-size:13px;color:#2d5a57;font-style:italic;">
                Luxury Hair · Makeup · Photography · Portland, OR
              </p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#f0fbfa;padding:24px 40px;text-align:center;border-top:1px solid #d1f0ee;">
              <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:13px;color:#4a7a77;">
                7935 E Burnside St, Portland, OR 97215
              </p>
              <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:13px;color:#4a7a77;">
                (971) 777-9944 · <a href="mailto:Tifacop@hotmail.com" style="color:#81D8D0;">Tifacop@hotmail.com</a>
              </p>
              <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;color:#8aa8a6;">
                © ${new Date().getFullYear()} Tiffany Rose Designs. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}
