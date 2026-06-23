import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { Award, Heart, Leaf } from "lucide-react";

const HEADSHOT_URL =
  "https://tuejashfwwwqjebpbrbe.supabase.co/storage/v1/object/public/gallery/portfolio/1781928137027-image62.jpg";

export const metadata: Metadata = {
  title: "My Story",
  description:
    "Meet Tiffany — 13+ years of Portland beauty expertise. Hair, makeup, and a whole lot of heart.",
};

const highlights = [
  { icon: Award, label: "13+ Years", desc: "Licensed expertise since 2013" },
  { icon: Heart, label: "Portland Roots", desc: "Raised in, giving back to this community" },
  { icon: Leaf, label: "Always Growing", desc: "Continuous education & latest techniques" },
];

export default function StoryPage() {
  return (
    <div className="pt-20">
      {/* Hero section */}
      <section className="gradient-hero section-padding">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Text */}
            <div>
              <p className="text-tiffany-dark font-medium tracking-widest uppercase text-xs mb-4">
                Meet Tiffany
              </p>
              <h1 className="font-heading text-4xl sm:text-6xl font-bold leading-tight mb-6">
                Passion, Craft &{" "}
                <em style={{ fontStyle: "italic" }} className="text-tiffany-dark">
                  13 Years
                </em>{" "}
                of Portland Beauty
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Hi, I&apos;m Tiffany! My journey in the beauty industry officially
                began right here in the heart of the Pacific Northwest when I
                stepped through the doors of the Portland Beauty School back in
                2013.
              </p>
            </div>

            {/* Headshot */}
            <div className="relative">
              <div className="aspect-[3/4] rounded-3xl border border-tiffany/20 shadow-xl overflow-hidden relative">
                <Image
                  src={HEADSHOT_URL}
                  alt="Tiffany, owner of Tiffany Rose Designs"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              {/* Decorative element */}
              <div className="absolute -bottom-4 -right-4 w-32 h-32 rounded-2xl bg-rose-blush/40 -z-10" />
              <div className="absolute -top-4 -left-4 w-20 h-20 rounded-xl bg-tiffany/20 -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="bg-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {highlights.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="flex items-center gap-4 p-6 rounded-2xl bg-background border border-border"
              >
                <div className="w-12 h-12 rounded-xl bg-tiffany-light flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-tiffany-dark" />
                </div>
                <div>
                  <p className="font-heading font-bold text-lg">{label}</p>
                  <p className="text-muted-foreground text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full bio */}
      <section className="section-padding">
        <div className="max-w-3xl mx-auto">
          <div className="prose prose-lg prose-stone mx-auto">
            <p>
              Over the last 13 years, I have poured my heart into mastering the
              art of precision hair cutting, custom color, and flawless makeup
              service.
            </p>
            <p>
              Before opening the doors to my own creative sanctuary, Tiffany
              Rose Designs, I spent seven valuable years in the cosmetic industry
              thriving as a Studio Coordinator and Head Artist. That pivotal
              chapter gave me a deep understanding of high-end guest experiences
              and fine-tuned my artistic eye. From there, I expanded my horizons
              by working in a diverse range of multiple salon settings all over
              the Portland area, adapting to every hair texture and style
              preference imaginable.
            </p>
            <p>
              I&apos;ve always believed that beauty should be shared with the
              community. Some of my absolute favorite career highlights include
              channeling my high-energy creativity backstage at Portland Fashion
              Week, as well as volunteering my skills for local women&apos;s charity
              events to give back to the community that raised me.
            </p>
            <p>
              Because trends are constantly evolving, I am fiercely dedicated to
              continuing education classes throughout my career. Whether I&apos;m
              mastering advanced balayage hand-painting or exploring the latest
              editorial makeup techniques, I am always growing to ensure you
              receive the highest level of licensed, modern expertise.
            </p>
            <p>
              At the end of the day, my business is built on pure passion. I
              absolutely love what I do, and nothing brings me more joy than
              making people feel beautiful, confident, and radiant from the
              inside out. When you step into my studio, you aren&apos;t just getting
              a service — you are getting a luxury beauty escape tailored
              entirely to you.
            </p>
          </div>

          <div className="mt-12 text-center">
            <p className="font-heading text-2xl italic text-tiffany-dark mb-6">
              &ldquo;When you step into my studio, you aren&apos;t just getting a
              service — you are getting a luxury beauty escape tailored entirely
              to you.&rdquo;
            </p>
            <Button
              asChild
              className="bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full px-8"
            >
              <Link href="/booking">Book With Tiffany</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
