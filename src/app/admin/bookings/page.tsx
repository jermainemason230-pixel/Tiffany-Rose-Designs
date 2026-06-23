import { createClient } from "@/lib/supabase/server";
import { BookingsTable } from "@/components/admin/BookingsTable";

export default async function AdminBookingsPage() {
  const supabase = await createClient();
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, services(name, category)")
    .order("start_at", { ascending: false })
    .limit(100);

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold">Bookings</h1>
          <p className="text-muted-foreground mt-1">
            Manage all client appointments
          </p>
        </div>
      </div>
      <BookingsTable initialBookings={bookings ?? []} />
    </div>
  );
}
