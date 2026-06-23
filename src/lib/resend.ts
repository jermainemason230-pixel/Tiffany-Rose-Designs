import { Resend } from "resend";

let _resend: Resend | null = null;
export function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY ?? "placeholder");
  return _resend;
}
export const resend = { emails: { send: (...args: Parameters<Resend["emails"]["send"]>) => getResend().emails.send(...args) } };
export const FROM_EMAIL = "bookings@tiffanyrosedesigns.com";
export const OWNER_EMAIL = "Tifacop@hotmail.com";
export const STUDIO_NAME = "Tiffany Rose Designs";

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
