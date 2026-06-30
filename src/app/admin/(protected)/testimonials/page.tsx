import { createClient } from "@/lib/supabase/server";
import { TestimonialsEditor } from "@/components/admin/TestimonialsEditor";

export default async function AdminTestimonialsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("testimonials")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold">Testimonials</h1>
        <p className="text-muted-foreground mt-1">Manage client reviews shown on the site</p>
      </div>
      <TestimonialsEditor initialTestimonials={data ?? []} />
    </div>
  );
}
