"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Minus, Plus, Trash2, ShoppingBag, Loader2 } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: Props) {
  const { items, removeItem, updateQty, total, clearCart } = useCart();
  const [shipping, setShipping] = useState<"ship" | "pickup">("pickup");
  const [shippingFee] = useState(8);
  const [checkingOut, setCheckingOut] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    email: "",
  });

  const orderTotal = total() + (shipping === "ship" ? shippingFee : 0);

  async function handleCheckout() {
    if (!customerInfo.name || !customerInfo.email) {
      toast.error("Please enter your name and email");
      return;
    }
    setCheckingOut(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerInfo.name,
          email: customerInfo.email,
          items: items.map((i) => ({
            product_id: i.product.id,
            name: i.product.name,
            price: i.product.price,
            quantity: i.quantity,
          })),
          shippingMethod: shipping,
          shippingFee: shipping === "ship" ? shippingFee : 0,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error);

      // Redirect to Stripe checkout
      if (json.url) {
        window.location.href = json.url;
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle className="font-heading flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Your Cart
            {items.length > 0 && (
              <span className="text-muted-foreground font-normal text-sm">
                ({items.length} {items.length === 1 ? "item" : "items"})
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-center text-muted-foreground">
            <div>
              <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Your cart is empty.</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-4 overflow-y-auto mt-4">
            {/* Items */}
            <div className="space-y-3 flex-1">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl"
                >
                  <div className="w-12 h-12 rounded-lg bg-tiffany-light/50 flex items-center justify-center shrink-0 text-xs text-center text-muted-foreground">
                    {product.name.slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm leading-snug truncate">
                      {product.name}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      ${product.price.toFixed(2)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQty(product.id, quantity - 1)}
                      className="w-7 h-7 rounded-full border flex items-center justify-center hover:bg-muted transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">{quantity}</span>
                    <button
                      onClick={() => updateQty(product.id, quantity + 1)}
                      className="w-7 h-7 rounded-full border flex items-center justify-center hover:bg-muted transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => removeItem(product.id)}
                      className="w-7 h-7 ml-1 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors flex items-center justify-center"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Fulfillment */}
            <div className="border border-border rounded-xl p-4">
              <p className="font-medium text-sm mb-3">Fulfillment</p>
              <div className="grid grid-cols-2 gap-2">
                {(["pickup", "ship"] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setShipping(opt)}
                    className={cn(
                      "p-3 rounded-lg border text-sm font-medium transition-all",
                      shipping === opt
                        ? "border-tiffany bg-tiffany/10"
                        : "border-border hover:border-tiffany/40"
                    )}
                  >
                    {opt === "pickup" ? "Local Pickup" : `Ship (+$${shippingFee})`}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer info */}
            <div className="space-y-3">
              <div>
                <Label htmlFor="cartName">Name</Label>
                <Input
                  id="cartName"
                  value={customerInfo.name}
                  onChange={(e) =>
                    setCustomerInfo((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Your name"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="cartEmail">Email</Label>
                <Input
                  id="cartEmail"
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) =>
                    setCustomerInfo((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="your@email.com"
                  className="mt-1"
                />
              </div>
            </div>

            {/* Total */}
            <div className="border-t border-border pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>${total().toFixed(2)}</span>
              </div>
              {shipping === "ship" && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>${shippingFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground text-xs">
                <span>Sales Tax</span>
                <span>$0.00 (Oregon)</span>
              </div>
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span>${orderTotal.toFixed(2)}</span>
              </div>
            </div>

            <Button
              onClick={handleCheckout}
              disabled={checkingOut || items.length === 0}
              className="w-full bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full"
              size="lg"
            >
              {checkingOut ? (
                <>
                  <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                  Redirecting to checkout…
                </>
              ) : (
                `Checkout — $${orderTotal.toFixed(2)}`
              )}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
