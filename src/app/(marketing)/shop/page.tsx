import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/ShopClient";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop professional haircare products and gift cards at Tiffany Rose Designs.",
};

// Placeholder products for when Supabase is not connected
const PLACEHOLDER_PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Olaplex No. 3 Hair Perfector",
    description: "At-home treatment that reduces breakage and strengthens hair from within.",
    price: 30,
    stock: 10,
    image_url: null,
    kind: "haircare",
    shipping_eligible: true,
    active: true,
  },
  {
    id: "p2",
    name: "Kenra Platinum Silkening Mist",
    description: "Lightweight, multi-benefit spray for frizz control and shine.",
    price: 28,
    stock: 8,
    image_url: null,
    kind: "haircare",
    shipping_eligible: true,
    active: true,
  },
  {
    id: "p3",
    name: "Moroccanoil Treatment",
    description: "The iconic argan oil treatment for all hair types — smooths and shines.",
    price: 44,
    stock: 5,
    image_url: null,
    kind: "haircare",
    shipping_eligible: true,
    active: true,
  },
  {
    id: "gc25",
    name: "Gift Card — $25",
    description: "Give the gift of a luxury beauty experience. Redeemable for any service or product.",
    price: 25,
    stock: 999,
    image_url: null,
    kind: "gift_card",
    shipping_eligible: false,
    active: true,
  },
  {
    id: "gc50",
    name: "Gift Card — $50",
    description: "Give the gift of a luxury beauty experience. Redeemable for any service or product.",
    price: 50,
    stock: 999,
    image_url: null,
    kind: "gift_card",
    shipping_eligible: false,
    active: true,
  },
  {
    id: "gc100",
    name: "Gift Card — $100",
    description: "Give the gift of a luxury beauty experience. Redeemable for any service or product.",
    price: 100,
    stock: 999,
    image_url: null,
    kind: "gift_card",
    shipping_eligible: false,
    active: true,
  },
];

async function getProducts(): Promise<Product[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("active", true)
      .order("kind")
      .order("price");
    return data ?? PLACEHOLDER_PRODUCTS;
  } catch {
    return PLACEHOLDER_PRODUCTS;
  }
}

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <div className="pt-20">
      <section className="gradient-hero section-padding pb-8">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-tiffany-dark font-medium tracking-widest uppercase text-xs mb-4">
            Studio Store
          </p>
          <h1 className="font-heading text-4xl sm:text-6xl font-bold mb-4">
            Shop
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Professional haircare products curated by Tiffany, plus gift cards
            for the luxury experience.
          </p>
        </div>
      </section>
      <ShopClient initialProducts={products} />
    </div>
  );
}
