"use client";

import Link from "next/link";
import { CheckCircle, Calendar, Mail, Clock } from "lucide-react";
import { formatCalendarDate, formatStudioTime } from "@/lib/timezone";
import { Button } from "@/components/ui/button";
import type { BookingData } from "./BookingFlow";

interface Props {
  data: BookingData;
}

export function BookingConfirmation({ data }: Props) {
  return (
    <div className="text-center py-8">
      <div className="w-16 h-16 rounded-full bg-tiffany/20 flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-9 h-9 text-tiffany" />
      </div>

      <h2 className="font-heading text-3xl font-bold mb-3">
        Request Received!
      </h2>
      <p className="text-muted-foreground mb-8 max-w-md mx-auto">
        Your appointment request is pending confirmation. Tiffany will review
        your booking and send you an email confirmation within 24 hours.
      </p>

      <div className="bg-tiffany-light/30 border border-tiffany/30 rounded-2xl p-6 text-left max-w-sm mx-auto space-y-3 mb-8">
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-tiffany shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">Date & Time</p>
            <p className="font-medium text-sm">
              {data.date
                ? formatCalendarDate(data.date, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                : "—"}{" "}
              at {data.timeSlot ? formatStudioTime(data.timeSlot) : "—"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Clock className="w-4 h-4 text-tiffany shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">Service</p>
            <p className="font-medium text-sm">{data.service?.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Mail className="w-4 h-4 text-tiffany shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">Confirmation to</p>
            <p className="font-medium text-sm">{data.clientEmail}</p>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 mb-8 max-w-sm mx-auto">
        <p>
          <strong>Status: Pending Review</strong>
          <br />
          Your card has been authorized but not charged. The deposit will be
          captured when Tiffany approves your request.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          asChild
          className="bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full px-8"
        >
          <Link href="/">Return Home</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full px-8">
          <Link href="/policies">View Booking Policy</Link>
        </Button>
      </div>
    </div>
  );
}
