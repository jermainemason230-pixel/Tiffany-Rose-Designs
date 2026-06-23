"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ShoppingBag, Gift, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/hooks/useCart";
import type { Product } from "@/lib/types";
import { CartDrawer } from "./CartDrawer";
import { GiftCardPurchase } from "./GiftCardPurchase";
import { cn } from "@/lib/utils";

type Filter = "all" | "haircare" | "gift_card";

interface Props {
  initialProducts: Product[];
}

export function ShopClient({ initialProducts }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [gcProduct, setGcProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const { addItem, count } = useCart();

  const filtered =
    filter === "all"
      ? initialProducts
      : initialProducts.filter((p) => p.kind === filter);

  const haircare = filtered.filter((p) => p.kind === "haircare");
  const giftCards = filtered.filter((p) => p.kind === "gift_card");

  function handleAdd(product: Product) {
    if (product.kind === "gift_card") {
      setGcProduct(product);
      return;
    }
    addItem(product);
    toast.success(`${product.name} added to cart`, {
      action: {
        label: "View Cart",
        onClick: () => setCartOpen(true),
      },
    });
  }

  return (
    <>
      <section className="section-padding pt-8">
        <div className="max-w-7xl mx-auto">
          {/* Filter + cart button */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex gap-2">
              {[
                { label: "All", value: "all" },
                { label: "Haircare", value: "haircare" },
                { label: "Gift Cards", value: "gift_card" },
              ].map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value as Filter)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium transition-all",
                    filter === f.value
                      ? "bg-tiffany text-foreground"
                      : "bg-muted text-muted-foreground hover:bg-tiffany/20"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              onClick={() => setCartOpen(true)}
              className="relative rounded-full gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              Cart
              {count() > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-tiffany text-foreground text-xs flex items-center justify-center font-bold">
                  {count()}
                </span>
              )}
            </Button>
          </div>

          {/* Haircare products */}
          {haircare.length > 0 && (
            <div className="mb-12">
              <h2 className="font-heading text-2xl font-bold mb-6 flex items-center gap-2">
                <Package className="w-5 h-5 text-tiffany" />
                Professional Haircare
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {haircare.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAdd={handleAdd}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Gift cards */}
          {giftCards.length > 0 && (
            <div>
              <h2 className="font-heading text-2xl font-bold mb-6 flex items-center gap-2">
                <Gift className="w-5 h-5 text-tiffany" />
                Gift Cards
              </h2>
              <p className="text-muted-foreground text-sm mb-6 max-w-lg">
                Give the gift of a luxury beauty experience. Gift cards are
                delivered digitally to the recipient and redeemable for any
                service or product.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {giftCards.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => handleAdd(product)}
                    className="group p-6 rounded-2xl border-2 border-dashed border-tiffany/40 hover:border-tiffany hover:bg-tiffany/5 transition-all text-center"
                  >
                    <Gift className="w-10 h-10 text-tiffany/60 group-hover:text-tiffany transition-colors mx-auto mb-3" />
                    <p className="font-heading font-bold text-2xl mb-1">
                      ${product.price}
                    </p>
                    <p className="text-sm text-muted-foreground">Gift Card</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>No products found in this category.</p>
            </div>
          )}
        </div>
      </section>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      {gcProduct && (
        <GiftCardPurchase
          product={gcProduct}
          onClose={() => setGcProduct(null)}
        />
      )}
    </>
  );
}

function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (p: Product) => void;
}) {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-md hover:border-tiffany/30 transition-all group">
      {/* Image / placeholder */}
      <div className="aspect-square bg-tiffany-light/40 flex items-center justify-center">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Package className="w-12 h-12 text-tiffany/30" />
        )}
      </div>

      <div className="p-4">
        <h3 className="font-heading font-semibold text-base leading-snug mb-1 group-hover:text-tiffany-dark transition-colors">
          {product.name}
        </h3>
        <p className="text-muted-foreground text-xs leading-relaxed mb-3 line-clamp-2">
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-bold text-lg">${product.price.toFixed(2)}</span>
          <Button
            size="sm"
            onClick={() => onAdd(product)}
            disabled={product.stock === 0}
            className="bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full text-xs"
          >
            {product.stock === 0 ? "Sold Out" : "Add to Cart"}
          </Button>
        </div>
      </div>
    </div>
  );
}
