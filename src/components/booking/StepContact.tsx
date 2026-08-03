"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ChevronRight, ChevronLeft } from "lucide-react";
import type { BookingData } from "./BookingFlow";
import { formatCalendarDate, formatStudioTime } from "@/lib/timezone";

const schema = z.object({
  clientName: z.string().min(2, "Please enter your full name"),
  clientEmail: z.string().email("Please enter a valid email address"),
  clientPhone: z.string().min(10, "Please enter a valid phone number"),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  data: Partial<BookingData>;
  onNext: (updates: Partial<BookingData>) => void;
  onBack: () => void;
}

export function StepContact({ data, onNext, onBack }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      clientName: data.clientName ?? "",
      clientEmail: data.clientEmail ?? "",
      clientPhone: data.clientPhone ?? "",
      notes: data.notes ?? "",
    },
  });

  function onSubmit(values: FormValues) {
    onNext(values);
  }

  return (
    <div>
      <h2 className="font-heading text-2xl font-bold mb-2">Your Information</h2>
      <p className="text-muted-foreground text-sm mb-6">
        We&apos;ll use this to confirm your appointment and send reminders.
      </p>

      {/* Booking summary */}
      {data.service && data.date && data.timeSlot && (
        <div className="mb-6 p-4 bg-tiffany-light/30 border border-tiffany/30 rounded-xl space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Service</span>
            <span className="font-medium">{data.service.name}</span>
          </div>
          {data.addons && data.addons.length > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Add-on</span>
              <span>{data.addons[0].name}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Date & Time</span>
            <span className="font-medium">
              {formatCalendarDate(data.date!, { weekday: "short", month: "short", day: "numeric" })} at{" "}
              {formatStudioTime(data.timeSlot!)}
            </span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <Label htmlFor="clientName">Full Name *</Label>
          <Input
            id="clientName"
            {...register("clientName")}
            placeholder="Jane Smith"
            className="mt-1"
          />
          {errors.clientName && (
            <p className="text-destructive text-xs mt-1">{errors.clientName.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="clientEmail">Email Address *</Label>
          <Input
            id="clientEmail"
            type="email"
            {...register("clientEmail")}
            placeholder="jane@email.com"
            className="mt-1"
          />
          {errors.clientEmail && (
            <p className="text-destructive text-xs mt-1">{errors.clientEmail.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="clientPhone">Phone Number *</Label>
          <Input
            id="clientPhone"
            type="tel"
            {...register("clientPhone")}
            placeholder="(503) 555-0100"
            className="mt-1"
          />
          {errors.clientPhone && (
            <p className="text-destructive text-xs mt-1">{errors.clientPhone.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="notes">Notes for Tiffany (optional)</Label>
          <Textarea
            id="notes"
            {...register("notes")}
            placeholder="Inspiration, hair history, special requests…"
            className="mt-1 min-h-[100px]"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="rounded-full flex-1"
          >
            <ChevronLeft className="mr-1 w-4 h-4" />
            Back
          </Button>
          <Button
            type="submit"
            className="flex-1 bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full"
            size="lg"
          >
            Continue to Payment
            <ChevronRight className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
