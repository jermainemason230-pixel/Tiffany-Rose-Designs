import { createClient } from "@/lib/supabase/server";
import { format, parseISO } from "date-fns";

export default async function AdminGiftCardsPage() {
  const supabase = await createClient();
  const { data: cards } = await supabase
    .from("gift_cards")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold">Gift Cards</h1>
        <p className="text-muted-foreground mt-1">All issued gift cards and balances</p>
      </div>

      <div className="bg-white rounded-2xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Code</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Recipient</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Balance</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Issued</th>
              </tr>
            </thead>
            <tbody>
              {(cards ?? []).map((gc) => (
                <tr key={gc.code} className="border-b border-border last:border-0 hover:bg-muted/20">
                  <td className="px-4 py-3 font-mono font-semibold text-tiffany-dark">{gc.code}</td>
                  <td className="px-4 py-3">
                    <p>{gc.recipient_name ?? "—"}</p>
                    <p className="text-xs text-muted-foreground">{gc.recipient_email ?? gc.purchaser_email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold">${gc.current_balance?.toFixed(2)}</span>
                    <span className="text-muted-foreground text-xs"> / ${gc.initial_balance?.toFixed(2)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      !gc.active
                        ? "bg-gray-100 text-gray-500"
                        : gc.current_balance <= 0
                        ? "bg-red-100 text-red-600"
                        : "bg-green-100 text-green-700"
                    }`}>
                      {!gc.active ? "Pending" : gc.current_balance <= 0 ? "Depleted" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground text-xs">
                    {format(parseISO(gc.created_at), "MMM d, yyyy")}
                  </td>
                </tr>
              ))}
              {!cards?.length && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                    No gift cards issued yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
