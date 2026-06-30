import { createClient } from "@/lib/supabase/server";
import { AdminGalleryClient } from "@/components/admin/AdminGalleryClient";

export default async function AdminGalleryPage() {
  const supabase = await createClient();
  const { data: images } = await supabase
    .from("gallery_images")
    .select("*")
    .order("sort_order")
    .order("created_at", { ascending: false });

  return (
    <div className="pt-14 md:pt-0">
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold">Gallery</h1>
        <p className="text-muted-foreground mt-1">
          Add, remove, and categorize portfolio images
        </p>
      </div>
      <AdminGalleryClient initialImages={images ?? []} />
    </div>
  );
}
