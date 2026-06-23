"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronLeft, Loader2, CreditCard, Gift, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import type { BookingData } from "./BookingFlow";
import { CANCELLATION_POLICY_SHORT } from "@/lib/policy-text";

interface Props {
  data: BookingData;
  onNext: (updates: Partial<BookingData>) => void;
  onBack: () => void;
}

const schema = z.object({
  cardholderName: z.string().min(2, "Please enter the name on your card"),
  policyAcknowledged: z.boolean().refine((v) => v, {
    message: "You must acknowledge the cancellation policy to book",
  }),
});

type FormValues = z.infer<typeof schema>;

export function StepPayment({ data, onNext, onBack }: Props) {
  const [payInFull, setPayInFull] = useState(data.payInFull ?? false);
  const [giftCardCode, setGiftCardCode] = useState(data.giftCardCode ?? "");
  const [giftCardAmount, setGiftCardAmount] = useState(data.giftCardAmount ?? 0);
  const [checkingGC, setCheckingGC] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      cardholderName: "",
      policyAcknowledged: false,
    },
  });

  const policyAck = watch("policyAcknowledged");

  const serviceTotal =
    (data.service?.price_base ?? 0) +
    (data.addons?.reduce((s, a) => s + a.price_base, 0) ?? 0);

  const depositAmt = Math.round(serviceTotal * ((data.service?.deposit_pct ?? 10) / 100));
  const amountDue = payInFull ? serviceTotal : depositAmt;
  const afterGC = Math.max(0, amountDue - giftCardAmount);

  async function applyGiftCard() {
    if (!giftCardCode) return;
    setCheckingGC(true);
    try {
      const res = await fetch("/api/gift-cards/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: giftCardCode }),
      });
      const json = await res.json();
      if (!res.ok || !json.valid) {
        toast.error(json.message ?? "Invalid gift card code");
        setGiftCardAmount(0);
      } else {
        setGiftCardAmount(Math.min(json.balance, amountDue));
        toast.success(`Gift card applied! $${Math.min(json.balance, amountDue).toFixed(2)} off`);
      }
    } catch {
      toast.error("Failed to validate gift card");
    } finally {
      setCheckingGC(false);
    }
  }

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      // 1. Create booking + Stripe PaymentIntent
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: data.serviceId,
          addonIds: data.addonIds,
          date: data.date,
          timeSlot: data.timeSlot,
          clientName: data.clientName,
          clientEmail: data.clientEmail,
          clientPhone: data.clientPhone,
          notes: data.notes,
          payInFull,
          giftCardCode: giftCardAmount > 0 ? giftCardCode : null,
          giftCardAmount,
          cardholderName: values.cardholderName,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error ?? "Booking failed. Please try again.");
      }

      // 2. If there's a client secret for Stripe (afterGC > 0), we'd handle
      //    card confirmation here via Stripe.js. For now, we advance to confirm.
      //    In a real deploy, integrate @stripe/stripe-js confirmCardPayment here.

      onNext({
        bookingId: json.bookingId,
        payInFull,
        giftCardCode,
        giftCardAmount,
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="font-heading text-2xl font-bold mb-2">Payment &amp; Policy</h2>
      <p className="text-muted-foreground text-sm mb-6">
        A valid card is required to reserve your appointment. Your card is
        securely saved — you&apos;re only charged the deposit today.
      </p>

      {/* Summary */}
      <div className="mb-6 p-4 bg-muted/50 rounded-xl border border-border space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">{data.service?.name}</span>
          <span>${data.service?.price_base}</span>
        </div>
        {data.addons?.map((a) => (
          <div key={a.id ?? a.name} className="flex justify-between text-muted-foreground">
            <span>{a.name}</span>
            <span>+${a.price_base}</span>
          </div>
        ))}
        {data.date && data.timeSlot && (
          <div className="flex justify-between text-muted-foreground pt-2 border-t border-border">
            <span>Appointment</span>
            <span>
              {format(parseISO(data.date), "MMM d")} at{" "}
              {format(parseISO(data.timeSlot), "h:mm a")}
            </span>
          </div>
        )}
        <div className="flex justify-between font-semibold pt-2 border-t border-border">
          <span>Service Total</span>
          <span>${serviceTotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-tiffany-dark">
          <span>{payInFull ? "Pay in Full" : "Deposit (10%)"}</span>
          <span>${amountDue.toFixed(2)}</span>
        </div>
        {giftCardAmount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Gift Card</span>
            <span>−${giftCardAmount.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-base pt-2 border-t border-border">
          <span>Due Today</span>
          <span>${afterGC.toFixed(2)}</span>
        </div>
        {!payInFull && (
          <p className="text-xs text-muted-foreground">
            Remaining balance (${(serviceTotal - depositAmt).toFixed(2)}) paid in studio.
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Pay in full toggle */}
        <div className="flex items-start gap-3 p-4 border border-border rounded-xl hover:border-tiffany/40 transition-colors">
          <Checkbox
            id="payInFull"
            checked={payInFull}
            onCheckedChange={(v) => setPayInFull(!!v)}
          />
          <Label htmlFor="payInFull" className="cursor-pointer">
            <span className="font-medium">Pay in full today</span>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pay ${serviceTotal.toFixed(2)} now instead of just the ${depositAmt.toFixed(2)}{" "}
              deposit. You won&apos;t owe anything at the studio.
            </p>
          </Label>
        </div>

        {/* Gift card */}
        <div>
          <Label className="flex items-center gap-1.5 mb-1.5">
            <Gift className="w-4 h-4 text-tiffany" />
            Gift Card Code (optional)
          </Label>
          <div className="flex gap-2">
            <Input
              value={giftCardCode}
              onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
              placeholder="TRD-XXXX-XXXX"
              className="font-mono"
            />
            <Button
              type="button"
              variant="outline"
              onClick={applyGiftCard}
              disabled={!giftCardCode || checkingGC}
              className="rounded-lg whitespace-nowrap"
            >
              {checkingGC ? <Loader2 className="w-4 h-4 animate-spin" /> : "Apply"}
            </Button>
          </div>
        </div>

        {/* Card details (placeholder — Stripe Elements goes here) */}
        <div>
          <Label htmlFor="cardholderName" className="flex items-center gap-1.5 mb-1.5">
            <CreditCard className="w-4 h-4 text-tiffany" />
            Cardholder Name *
          </Label>
          <Input
            id="cardholderName"
            {...register("cardholderName")}
            placeholder="Jane Smith"
          />
          {errors.cardholderName && (
            <p className="text-destructive text-xs mt-1">{errors.cardholderName.message}</p>
          )}
        </div>

        {/* Stripe Elements mount point */}
        <div
          id="stripe-card-element"
          className="p-3 border border-border rounded-lg min-h-[42px] bg-white text-sm text-muted-foreground flex items-center"
        >
          <span className="text-xs">
            Card field — Stripe Elements will mount here in production
          </span>
        </div>

        {/* Policy */}
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <div className="flex items-start gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
            <h3 className="font-semibold text-sm">Cancellation Policy</h3>
          </div>
          <p className="text-xs text-foreground/70 leading-relaxed mb-4">
            {CANCELLATION_POLICY_SHORT}
          </p>
          <div className="flex items-start gap-3">
            <Checkbox
              id="policyAck"
              checked={policyAck}
              onCheckedChange={(v) => setValue("policyAcknowledged", !!v)}
            />
            <Label htmlFor="policyAck" className="cursor-pointer text-sm leading-snug">
              I have read and agree to the{" "}
              <a href="/policies" target="_blank" className="text-tiffany-dark underline underline-offset-2">
                cancellation &amp; booking policy
              </a>
              . I understand my card may be charged per this policy in the event of a
              late cancellation or no-show.
            </Label>
          </div>
          {errors.policyAcknowledged && (
            <p className="text-destructive text-xs mt-2">{errors.policyAcknowledged.message}</p>
          )}
        </div>

        <div className="flex gap-3">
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
            disabled={submitting}
            className="flex-1 bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full"
            size="lg"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                Reserving…
              </>
            ) : (
              `Reserve for $${afterGC.toFixed(2)}`
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
