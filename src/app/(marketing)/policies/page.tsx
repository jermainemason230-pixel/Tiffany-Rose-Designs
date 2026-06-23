import type { Metadata } from "next";
import { AlertTriangle, Clock, CreditCard, Calendar } from "lucide-react";

export const metadata: Metadata = {
  title: "Booking Policy",
  description: "Cancellation, no-show, and booking policies for Tiffany Rose Designs.",
};

export default function PoliciesPage() {
  return (
    <div className="pt-20">
      <section className="gradient-hero section-padding">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-tiffany-dark font-medium tracking-widest uppercase text-xs mb-4">
            Policies
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold mb-6">
            Booking &amp; Cancellation Policy
          </h1>
          <p className="text-muted-foreground text-lg">
            Please read before booking. Acknowledging this policy is required to
            complete your reservation.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="bg-tiffany-light/30 border border-tiffany/30 rounded-2xl p-6">
            <p className="text-foreground/80 leading-relaxed">
              Your appointments are incredibly important to me, and that
              dedicated time is reserved exclusively for you. I understand that
              life happens and schedules change; however, when an appointment is
              missed or canceled without enough notice, it deeply impacts my
              business and prevents waiting clients from getting into the chair.
            </p>
          </div>

          {[
            {
              icon: Calendar,
              title: "48-Hour Cancellation & Rescheduling",
              body: (
                <>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    I kindly request at least <strong>48 hours&apos; notice</strong>{" "}
                    for any cancellations or rescheduling.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2 text-sm">
                      <span className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                      <span>
                        <strong>24–48 hours before:</strong> fee equal to{" "}
                        <strong>50% of the scheduled service cost</strong>
                      </span>
                    </li>
                    <li className="flex items-start gap-2 text-sm">
                      <span className="w-2 h-2 rounded-full bg-destructive mt-1.5 shrink-0" />
                      <span>
                        <strong>Less than 24 hours before:</strong> fee equal to{" "}
                        <strong>100% of the scheduled service cost</strong>
                      </span>
                    </li>
                  </ul>
                </>
              ),
            },
            {
              icon: AlertTriangle,
              title: "No-Call, No-Show",
              body: (
                <p className="text-muted-foreground leading-relaxed">
                  Missing an appointment without any prior text, call, or email
                  is a &ldquo;No-Show&rdquo; and is charged{" "}
                  <strong>100% of the scheduled service cost</strong> to the card
                  on file. Repeated no-shows or late cancellations require a
                  non-refundable deposit or full prepayment before booking future
                  appointments.
                </p>
              ),
            },
            {
              icon: Clock,
              title: "Late Arrival Grace Period",
              body: (
                <p className="text-muted-foreground leading-relaxed">
                  A <strong>15-minute grace period</strong> is offered; please
                  text if you&apos;re running behind. More than 15 minutes late may
                  mean a shortened service or reschedule. A reschedule due to
                  tardiness is treated as a late cancellation subject to the
                  100% fee.
                </p>
              ),
            },
            {
              icon: CreditCard,
              title: "Credit Card Required",
              body: (
                <p className="text-muted-foreground leading-relaxed">
                  A valid credit card must be securely saved on file at booking
                  to reserve your appointment window. Your card is{" "}
                  <strong>not charged upfront</strong> beyond the deposit and is
                  only used in the event of a policy violation.
                </p>
              ),
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="bg-card border border-border rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-tiffany-light flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-tiffany-dark" />
                </div>
                <h2 className="font-heading font-bold text-lg">{title}</h2>
              </div>
              {body}
            </div>
          ))}

          <div className="text-center pt-4">
            <p className="text-foreground/60 italic font-heading text-lg">
              &ldquo;Thank you so much for respecting my time, my 13-year craft, and
              the stability of my studio space!&rdquo;
            </p>
            <p className="text-muted-foreground text-sm mt-2">— Tiffany</p>
          </div>
        </div>
      </section>
    </div>
  );
}
