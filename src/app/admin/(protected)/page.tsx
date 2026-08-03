import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Calendar, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatStudio,
  formatStudioTime,
  studioDateString,
  studioDayBoundsUtc,
  addCalendarDays,
} from "@/lib/timezone";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  // "Today" means today in the studio's timezone, not the server's UTC day.
  const todayStr = studioDateString();
  const todayBounds = studioDayBoundsUtc(todayStr);

  const [pendingRes, todayRes, upcomingRes] = await Promise.all([
    supabase
      .from("bookings")
      .select("id, client_name, start_at, services(name)")
      .eq("status", "pending")
      .order("start_at")
      .limit(5),
    supabase
      .from("bookings")
      .select("id, client_name, start_at, status, services(name)")
      .gte("start_at", todayBounds.start.toISOString())
      .lt("start_at", todayBounds.end.toISOString())
      .in("status", ["approved", "pending"])
      .order("start_at"),
    supabase
      .from("bookings")
      .select("id, client_name, start_at, status, services(name)")
      .gt("start_at", new Date().toISOString())
      .in("status", ["approved"])
      .order("start_at")
      .limit(5),
  ]);

  const pending = pendingRes.data ?? [];
  const today = todayRes.data ?? [];
  const upcoming = upcomingRes.data ?? [];

  function dateLabel(dateStr: string) {
    const day = studioDateString(new Date(dateStr));
    if (day === todayStr) return "Today";
    if (day === addCalendarDays(todayStr, 1)) return "Tomorrow";
    return formatStudio(dateStr, { weekday: "short", month: "short", day: "numeric" });
  }

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, Tiffany. Here&apos;s what&apos;s happening.
        </p>
      </div>

      {/* Pending requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Pending Requests
              {pending.length > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full font-bold">
                  {pending.length}
                </span>
              )}
            </h2>
            <Button asChild variant="ghost" size="sm" className="text-tiffany-dark">
              <Link href="/admin/bookings?filter=pending">View all</Link>
            </Button>
          </div>

          {pending.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4 text-center">
              No pending requests 🎉
            </p>
          ) : (
            <div className="space-y-3">
              {pending.map((b: any) => (
                <Link
                  key={b.id}
                  href={`/admin/bookings/${b.id}`}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors border border-transparent hover:border-border"
                >
                  <div>
                    <p className="font-medium text-sm">{b.client_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {b.services?.name ?? "Service"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{dateLabel(b.start_at)}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatStudioTime(b.start_at)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Today's schedule */}
        <div className="bg-white rounded-2xl border border-border p-6">
          <h2 className="font-heading font-semibold text-lg flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-tiffany" />
            Today&apos;s Schedule
          </h2>

          {today.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4 text-center">
              No appointments today.
            </p>
          ) : (
            <div className="space-y-3">
              {today.map((b: any) => (
                <div
                  key={b.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-muted/30"
                >
                  <div
                    className={`w-2 h-8 rounded-full ${
                      b.status === "approved" ? "bg-tiffany" : "bg-amber-400"
                    }`}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{b.client_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {b.services?.name ?? "Service"}
                    </p>
                  </div>
                  <p className="text-sm font-medium">
                    {formatStudioTime(b.start_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming approved */}
        <div className="bg-white rounded-2xl border border-border p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Upcoming Confirmed
            </h2>
            <Button asChild variant="ghost" size="sm" className="text-tiffany-dark">
              <Link href="/admin/bookings">View calendar</Link>
            </Button>
          </div>

          {upcoming.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4 text-center">
              No upcoming confirmed appointments.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {upcoming.map((b: any) => (
                <Link
                  key={b.id}
                  href={`/admin/bookings/${b.id}`}
                  className="p-3 rounded-xl border border-border hover:border-tiffany/40 transition-colors"
                >
                  <p className="font-medium text-sm">{b.client_name}</p>
                  <p className="text-xs text-muted-foreground">{b.services?.name}</p>
                  <p className="text-xs font-medium text-tiffany-dark mt-1">
                    {dateLabel(b.start_at)} · {formatStudioTime(b.start_at)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
