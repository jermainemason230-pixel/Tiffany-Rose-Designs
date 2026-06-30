import { createClient } from "@/lib/supabase/server";
import { AvailabilityEditor } from "@/components/admin/AvailabilityEditor";

export default async function AdminAvailabilityPage() {
  const supabase = await createClient();
  const [templateRes, overridesRes] = await Promise.all([
    supabase.from("availability_template").select("*").order("day_of_week"),
    supabase
      .from("availability_overrides")
      .select("*")
      .gte("date", new Date().toISOString().slice(0, 10))
      .order("date"),
  ]);

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold">Availability</h1>
        <p className="text-muted-foreground mt-1">
          Manage weekly hours and per-day overrides
        </p>
      </div>
      <AvailabilityEditor
        initialTemplate={templateRes.data ?? []}
        initialOverrides={overridesRes.data ?? []}
      />
    </div>
  );
}
