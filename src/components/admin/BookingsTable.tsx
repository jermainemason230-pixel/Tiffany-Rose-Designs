"use client";

import { useState } from "react";
import { formatStudio, formatStudioTime } from "@/lib/timezone";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Search,
  Phone,
  Mail,
  DollarSign,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Booking } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  approved: "bg-green-100 text-green-700 border-green-200",
  declined: "bg-red-100 text-red-700 border-red-200",
  completed: "bg-blue-100 text-blue-700 border-blue-200",
  cancelled: "bg-gray-100 text-gray-600 border-gray-200",
  no_show: "bg-red-100 text-red-700 border-red-200",
};

interface Props {
  initialBookings: (Booking & { services?: { name: string; category: string } })[];
}

export function BookingsTable({ initialBookings }: Props) {
  const [bookings, setBookings] = useState(initialBookings);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = bookings.filter((b) => {
    const matchSearch =
      !search ||
      b.client_name.toLowerCase().includes(search.toLowerCase()) ||
      b.client_email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || b.status === filter;
    return matchSearch && matchFilter;
  });

  async function approve(id: string) {
    setLoading((l) => ({ ...l, [id]: true }));
    try {
      const res = await fetch(`/api/booking/${id}/approve`, { method: "POST" });
      if (!res.ok) throw new Error();
      setBookings((bs) =>
        bs.map((b) => (b.id === id ? { ...b, status: "approved" as const } : b))
      );
      toast.success("Booking approved and deposit captured!");
    } catch {
      toast.error("Failed to approve booking");
    } finally {
      setLoading((l) => ({ ...l, [id]: false }));
    }
  }

  async function decline(id: string) {
    setLoading((l) => ({ ...l, [id]: true }));
    try {
      const res = await fetch(`/api/booking/${id}/decline`, { method: "POST" });
      if (!res.ok) throw new Error();
      setBookings((bs) =>
        bs.map((b) => (b.id === id ? { ...b, status: "declined" as const } : b))
      );
      toast.success("Booking declined and hold released");
    } catch {
      toast.error("Failed to decline booking");
    } finally {
      setLoading((l) => ({ ...l, [id]: false }));
    }
  }

  async function chargeNoShow(b: Booking) {
    if (
      !confirm(
        `Charge ${b.client_name} $${b.total_amount.toFixed(2)} for no-show? This cannot be undone.`
      )
    )
      return;
    setLoading((l) => ({ ...l, [b.id]: true }));
    try {
      const res = await fetch(`/api/booking/${b.id}/charge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: b.total_amount, reason: "no_show" }),
      });
      if (!res.ok) throw new Error();
      setBookings((bs) =>
        bs.map((bk) => (bk.id === b.id ? { ...bk, status: "no_show" as const } : bk))
      );
      toast.success("No-show fee charged");
    } catch {
      toast.error("Charge failed");
    } finally {
      setLoading((l) => ({ ...l, [b.id]: false }));
    }
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["all", "pending", "approved", "declined", "completed", "no_show"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium transition-all capitalize",
                filter === f
                  ? "bg-foreground text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {f === "all" ? "All" : f.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Client</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Service</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Date & Time</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden md:table-cell">$</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <>
                  <tr
                    key={b.id}
                    className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors cursor-pointer"
                    onClick={() => setExpanded(expanded === b.id ? null : b.id)}
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">{b.client_name}</p>
                      <p className="text-xs text-muted-foreground">{b.client_email}</p>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <p>{(b as any).services?.name ?? "—"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {formatStudio(b.start_at, { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatStudioTime(b.start_at)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "text-xs font-semibold px-2.5 py-1 rounded-full border capitalize",
                          STATUS_COLORS[b.status] ?? "bg-muted text-muted-foreground"
                        )}
                      >
                        {b.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="font-medium">${b.total_amount?.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        dep: ${b.deposit_amount?.toFixed(2)}
                      </p>
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-2 justify-end">
                        {b.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              className="bg-tiffany hover:bg-tiffany-dark text-foreground rounded-full text-xs"
                              onClick={() => approve(b.id)}
                              disabled={loading[b.id]}
                            >
                              {loading[b.id] ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <CheckCircle className="w-3 h-3 mr-1" />
                              )}
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-full text-xs text-destructive border-destructive/30"
                              onClick={() => decline(b.id)}
                              disabled={loading[b.id]}
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Decline
                            </Button>
                          </>
                        )}
                        {b.status === "approved" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="rounded-full text-xs text-destructive border-destructive/30"
                            onClick={() => chargeNoShow(b)}
                            disabled={loading[b.id]}
                          >
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            No-Show
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expanded === b.id && (
                    <tr className="bg-muted/20">
                      <td colSpan={6} className="px-6 py-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="w-3.5 h-3.5" />
                            {b.client_phone}
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="w-3.5 h-3.5" />
                            {b.client_email}
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <DollarSign className="w-3.5 h-3.5" />
                            {b.paid_in_full ? "Paid in full" : `Deposit ${b.deposit_captured ? "captured" : "authorized"}`}
                          </div>
                          {b.notes && (
                            <div className="sm:col-span-3 text-foreground/80 bg-white rounded-lg p-3 border border-border">
                              <span className="font-medium text-xs text-muted-foreground block mb-1">Notes</span>
                              {b.notes}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                    No bookings found.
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
