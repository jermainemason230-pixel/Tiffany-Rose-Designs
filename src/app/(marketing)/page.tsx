import { Hero } from "@/components/home/Hero";
import { FeaturedServices } from "@/components/home/FeaturedServices";
import { GalleryTeaser } from "@/components/home/GalleryTeaser";
import { Testimonials } from "@/components/home/Testimonials";
import { InstagramFeed } from "@/components/home/InstagramFeed";
import { ClosingCTA } from "@/components/home/ClosingCTA";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: images } = await supabase
    .from("gallery_images")
    .select("*")
    .eq("active", true)
    .order("sort_order")
    .limit(4);

  return (
    <>
      <Hero />
      <FeaturedServices />
      <GalleryTeaser images={images ?? []} />
      <Testimonials />
      <InstagramFeed />
      <ClosingCTA />
    </>
  );
}
