import type { Metadata } from "next";
import { BookingFlow } from "@/components/booking/BookingFlow";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description:
    "Book your hair, makeup, or glam appointment at Tiffany Rose Designs in Portland, OR. Secure online booking with 10% deposit.",
};

export default function BookingPage() {
  return (
    <div className="pt-20">
      <section className="gradient-hero section-padding pb-8">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-tiffany-dark font-medium tracking-widest uppercase text-xs mb-4">
            Reserve Your Spot
          </p>
          <h1 className="font-heading text-3xl sm:text-5xl font-bold mb-4">
            Book Your Appointment
          </h1>
          <p className="text-muted-foreground">
            A 10% deposit is collected to secure your time. All bookings are
            manually confirmed by Tiffany — you&apos;ll receive a confirmation email
            within 24 hours.
          </p>
        </div>
      </section>

      <section className="section-padding pt-8">
        <div className="max-w-2xl mx-auto">
          <BookingFlow />
        </div>
      </section>
    </div>
  );
}
