import { createClient } from "@/lib/supabase/server";
import { ServiceEditor } from "@/components/admin/ServiceEditor";

export default async function AdminServicesPage() {
  const supabase = await createClient();
  const { data: services } = await supabase
    .from("services")
    .select("*")
    .order("category")
    .order("name");

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold">Services</h1>
        <p className="text-muted-foreground mt-1">Edit service menu, prices, and durations</p>
      </div>
      <ServiceEditor initialServices={services ?? []} />
    </div>
  );
}
