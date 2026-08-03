"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import type { Service } from "@/lib/types";
import { StepService } from "./StepService";
import { StepDateTime } from "./StepDateTime";
import { StepContact } from "./StepContact";
import { StepPayment } from "./StepPayment";
import { BookingConfirmation } from "./BookingConfirmation";

export type BookingStep = "service" | "datetime" | "contact" | "payment" | "confirm";

export interface BookingData {
  serviceId: string;
  service: Service;
  addonIds: string[];
  addons: Service[];
  date: string;
  timeSlot: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes: string;
  payInFull: boolean;
  giftCardCode: string;
  giftCardAmount: number;
  bookingId?: string;
}

const STEPS: { key: BookingStep; label: string }[] = [
  { key: "service", label: "Service" },
  { key: "datetime", label: "Date & Time" },
  { key: "contact", label: "Your Info" },
  { key: "payment", label: "Payment" },
];

interface BookingFlowProps {
  services: Service[];
}

function BookingFlowInner({ services }: BookingFlowProps) {
  const searchParams = useSearchParams();
  const [step, setStep] = useState<BookingStep>("service");
  const [data, setData] = useState<Partial<BookingData>>({
    addonIds: [],
    addons: [],
    giftCardCode: "",
    giftCardAmount: 0,
    payInFull: false,
  });

  // Pre-select service from URL param
  useEffect(() => {
    const serviceName = searchParams.get("service");
    if (serviceName && step === "service") {
      // ServicePicker will handle the pre-selection via its own effect
    }
  }, [searchParams, step]);

  function update(updates: Partial<BookingData>) {
    setData((prev) => ({ ...prev, ...updates }));
  }

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  if (step === "confirm") {
    return <BookingConfirmation data={data as BookingData} />;
  }

  return (
    <div>
      {/* Step indicator */}
      <div className="flex items-center justify-between mb-10">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all",
                  i < stepIndex
                    ? "bg-tiffany text-foreground"
                    : i === stepIndex
                    ? "bg-foreground text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {i < stepIndex ? "✓" : i + 1}
              </div>
              <span
                className={cn(
                  "text-xs mt-1.5 font-medium hidden sm:block",
                  i === stepIndex
                    ? "text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "flex-1 h-px mx-2 transition-colors",
                  i < stepIndex ? "bg-tiffany" : "bg-border"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      {step === "service" && (
        <StepService
          services={services}
          data={data}
          onNext={(updates) => {
            update(updates);
            setStep("datetime");
          }}
        />
      )}
      {step === "datetime" && (
        <StepDateTime
          data={data}
          onNext={(updates) => {
            update(updates);
            setStep("contact");
          }}
          onBack={() => setStep("service")}
        />
      )}
      {step === "contact" && (
        <StepContact
          data={data}
          onNext={(updates) => {
            update(updates);
            setStep("payment");
          }}
          onBack={() => setStep("datetime")}
        />
      )}
      {step === "payment" && (
        <StepPayment
          data={data as BookingData}
          onNext={(updates) => {
            update(updates);
            setStep("confirm");
          }}
          onBack={() => setStep("contact")}
        />
      )}
    </div>
  );
}

export function BookingFlow({ services }: BookingFlowProps) {
  return (
    <Suspense fallback={<div className="py-16 text-center text-muted-foreground">Loading booking…</div>}>
      <BookingFlowInner services={services} />
    </Suspense>
  );
}
