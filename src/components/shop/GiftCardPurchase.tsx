"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Gift, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";

const schema = z.object({
  purchaserName: z.string().min(2),
  purchaserEmail: z.string().email(),
  recipientName: z.string().min(2),
  recipientEmail: z.string().email(),
  message: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  product: Product;
  onClose: () => void;
}

export function GiftCardPurchase({ product, onClose }: Props) {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: values.purchaserName,
          email: values.purchaserEmail,
          items: [
            {
              product_id: product.id,
              name: product.name,
              price: product.price,
              quantity: 1,
            },
          ],
          shippingMethod: "pickup",
          shippingFee: 0,
          giftCard: {
            recipientName: values.recipientName,
            recipientEmail: values.recipientEmail,
            message: values.message ?? "",
            amount: product.price,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      if (json.url) {
        window.location.href = json.url;
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Purchase failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading flex items-center gap-2">
            <Gift className="w-5 h-5 text-tiffany" />
            Gift Card — ${product.price}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="p-4 bg-tiffany-light/30 rounded-xl text-center">
            <p className="font-heading font-bold text-3xl text-tiffany-dark">
              ${product.price}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Redeemable for any service or product
            </p>
          </div>

          <div className="space-y-3">
            <p className="font-semibold text-sm">From</p>
            <div>
              <Label htmlFor="purchaserName">Your Name</Label>
              <Input {...register("purchaserName")} className="mt-1" placeholder="Jane Smith" />
              {errors.purchaserName && <p className="text-destructive text-xs mt-1">{errors.purchaserName.message}</p>}
            </div>
            <div>
              <Label htmlFor="purchaserEmail">Your Email (for receipt)</Label>
              <Input {...register("purchaserEmail")} type="email" className="mt-1" placeholder="jane@email.com" />
              {errors.purchaserEmail && <p className="text-destructive text-xs mt-1">{errors.purchaserEmail.message}</p>}
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-semibold text-sm">To</p>
            <div>
              <Label>Recipient Name</Label>
              <Input {...register("recipientName")} className="mt-1" placeholder="Alex Johnson" />
              {errors.recipientName && <p className="text-destructive text-xs mt-1">{errors.recipientName.message}</p>}
            </div>
            <div>
              <Label>Recipient Email</Label>
              <Input {...register("recipientEmail")} type="email" className="mt-1" placeholder="alex@email.com" />
              {errors.recipientEmail && <p className="text-destructive text-xs mt-1">{errors.recipientEmail.message}</p>}
            </div>
            <div>
              <Label>Personal Message (optional)</Label>
              <Textarea {...register("message")} className="mt-1" placeholder="You deserve a luxury experience…" rows={3} />
            </div>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full"
            size="lg"
          >
            {submitting ? (
              <><Loader2 className="mr-2 w-4 h-4 animate-spin" />Processing…</>
            ) : (
              `Purchase $${product.price} Gift Card`
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
