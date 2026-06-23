import { createClient } from "@/lib/supabase/server";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";

export default async function GalleryPage() {
  const supabase = await createClient();
  const { data: images } = await supabase
    .from("gallery_images")
    .select("*")
    .eq("active", true)
    .order("category")
    .order("sort_order")
    .order("created_at", { ascending: false });

  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="gradient-hero section-padding">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-tiffany-dark font-medium tracking-widest uppercase text-xs mb-4">
            Portfolio
          </p>
          <h1 className="font-heading text-4xl sm:text-6xl font-bold leading-tight mb-6">
            Gallery
          </h1>
          <p className="text-muted-foreground text-lg">
            Hair, color, makeup, and glam — each look crafted with intention.
          </p>
        </div>
      </section>

      <GalleryGrid images={images ?? []} />
    </div>
  );
}
