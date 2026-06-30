import { createClient } from "@/lib/supabase/server";
import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  const STATUS_COLORS: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    processing: "bg-blue-100 text-blue-700",
    shipped: "bg-purple-100 text-purple-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold">Orders</h1>
        <p className="text-muted-foreground mt-1">Retail orders and fulfillment</p>
      </div>

      <div className="bg-white rounded-2xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Customer</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Date</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Total</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Fulfillment</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).map((order) => (
              <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                <td className="px-4 py-3">
                  <p className="font-medium">{order.customer_name}</p>
                  <p className="text-xs text-muted-foreground">{order.email}</p>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">
                  {format(parseISO(order.created_at), "MMM d, yyyy")}
                </td>
                <td className="px-4 py-3 font-medium">${order.total?.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    order.shipping_method === "ship"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-tiffany-light/50 text-tiffany-dark"
                  }`}>
                    {order.shipping_method === "ship" ? "Ship" : "Pickup"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_COLORS[order.status] ?? ""}`}>
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
            {!orders?.length && (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
