import { createClient } from "@/lib/supabase/server";
import { AdminShopClient } from "@/components/admin/AdminShopClient";

export default async function AdminShopPage() {
  const supabase = await createClient();
  const [productsRes, settingsRes] = await Promise.all([
    supabase.from("products").select("*").order("kind").order("name"),
    supabase.from("settings").select("key, value").eq("key", "shipping_fee").single(),
  ]);

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold">Shop / Products</h1>
        <p className="text-muted-foreground mt-1">Manage products and shipping fee</p>
      </div>
      <AdminShopClient
        initialProducts={productsRes.data ?? []}
        shippingFee={Number(settingsRes.data?.value ?? 8)}
      />
    </div>
  );
}
