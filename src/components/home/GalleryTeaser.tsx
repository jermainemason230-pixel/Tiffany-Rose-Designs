import Link from "next/link";
import Image from "next/image";
import type { GalleryImage } from "@/lib/types";

// Derive the caption from each image's own category so labels can never
// drift out of sync with the images when the gallery is reordered.
const CATEGORY_LABELS: Record<GalleryImage["category"], string> = {
  hair: "Cut & style",
  color: "Highlights",
  makeup: "Makeup",
  glam: "Full glam",
  photography: "Photography",
};

function captionFor(img: GalleryImage | undefined) {
  if (!img) return "";
  return CATEGORY_LABELS[img.category] ?? "Selected work";
}

interface Props {
  images: GalleryImage[];
}

export function GalleryTeaser({ images }: Props) {
  const picks = images.slice(0, 4);

  const left = [picks[0], picks[2]];
  const right = [picks[1], picks[3]];

  return (
    <section
      style={{
        backgroundColor: "#F5F0E6",
        padding: "clamp(64px,9vw,120px) clamp(20px,5vw,56px)",
      }}
    >
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        {/* Header */}
        <div className="text-center mb-12">
          <p
            className="uppercase tracking-[0.30em] text-[#0A6A63] font-semibold mb-4"
            style={{ fontSize: 11 }}
          >
            Selected work
          </p>
          <h2
            className="font-heading font-medium text-[#14211F] text-balance leading-[1.06]"
            style={{ fontSize: "clamp(30px,4vw,50px)" }}
          >
            A few looks from the chair.
          </h2>
        </div>

        {/* 2-col staggered grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Left column */}
          <div className="flex flex-col gap-6">
            {left.map((img, i) =>
              img ? (
                <figure key={img.id} className="m-0">
                  <div
                    className="relative w-full overflow-hidden"
                    style={{
                      aspectRatio: i === 0 ? "4/5" : "3/4",
                      backgroundColor: "#C9E7E2",
                      borderRadius: 2,
                    }}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 50vw"
                    />
                  </div>
                  <figcaption
                    className="mt-3 font-heading italic text-[#3F5B57]"
                    style={{ fontSize: 15 }}
                  >
                    {captionFor(img)}
                  </figcaption>
                </figure>
              ) : null,
            )}
          </div>

          {/* Right column — offset downward */}
          <div
            className="flex flex-col gap-6"
            style={{ marginTop: "clamp(28px,5vw,72px)" }}
          >
            {right.map((img, i) =>
              img ? (
                <figure key={img.id} className="m-0">
                  <div
                    className="relative w-full overflow-hidden"
                    style={{
                      aspectRatio: i === 0 ? "3/4" : "4/5",
                      backgroundColor: "#C9E7E2",
                      borderRadius: 2,
                    }}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 50vw"
                    />
                  </div>
                  <figcaption
                    className="mt-3 font-heading italic text-[#3F5B57]"
                    style={{ fontSize: 15 }}
                  >
                    {captionFor(img)}
                  </figcaption>
                </figure>
              ) : null,
            )}
          </div>
        </div>

        {/* Link */}
        <div className="text-center mt-14">
          <Link
            href="/gallery"
            className="inline-block text-[#14211F] underline underline-offset-4 decoration-[rgba(20,33,31,0.35)] uppercase tracking-[0.20em] font-semibold hover:text-[#0A6A63] hover:decoration-[#0A6A63] transition-colors duration-[250ms]"
            style={{ fontSize: 11.5 }}
          >
            View the full gallery →
          </Link>
        </div>
      </div>
    </section>
  );
}
