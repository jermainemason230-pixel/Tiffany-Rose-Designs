import Link from "next/link";
import Image from "next/image";
import type { GalleryImage } from "@/lib/types";

const BASE =
  "https://tuejashfwwwqjebpbrbe.supabase.co/storage/v1/object/public/";

const FALLBACK_IMGS = [
  BASE + "gallery/portfolio/1781988384276-image1.jpeg",
  BASE + "gallery/portfolio/1781988384613-image2.jpeg",
  BASE + "gallery/portfolio/1781988384881-image3.jpeg",
  BASE + "gallery/portfolio/1781988385213-image31.jpeg",
];

const CAPTIONS = [
  "Hand-painted color",
  "Cut & style",
  "Full glam",
  "Balayage",
];

interface Props {
  images: GalleryImage[];
}

export function GalleryTeaser({ images }: Props) {
  const picks =
    images.length >= 4
      ? images.slice(0, 4).map((img) => img.url)
      : FALLBACK_IMGS;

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
            A few looks from recent months.
          </h2>
        </div>

        {/* 2-col staggered grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Left column */}
          <div className="flex flex-col gap-6">
            {left.map((src, i) => (
              <figure key={i} className="m-0">
                <div
                  className="relative w-full overflow-hidden"
                  style={{
                    aspectRatio: i === 0 ? "4/5" : "3/4",
                    backgroundColor: "#C9E7E2",
                    borderRadius: 2,
                  }}
                >
                  <Image
                    src={src}
                    alt={CAPTIONS[i * 2]}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 50vw"
                  />
                </div>
                <figcaption
                  className="mt-3 font-heading italic text-[#3F5B57]"
                  style={{ fontSize: 15 }}
                >
                  {CAPTIONS[i * 2]}
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Right column — offset downward */}
          <div
            className="flex flex-col gap-6"
            style={{ marginTop: "clamp(28px,5vw,72px)" }}
          >
            {right.map((src, i) => (
              <figure key={i} className="m-0">
                <div
                  className="relative w-full overflow-hidden"
                  style={{
                    aspectRatio: i === 0 ? "3/4" : "4/5",
                    backgroundColor: "#C9E7E2",
                    borderRadius: 2,
                  }}
                >
                  <Image
                    src={src}
                    alt={CAPTIONS[i * 2 + 1]}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 50vw"
                  />
                </div>
                <figcaption
                  className="mt-3 font-heading italic text-[#3F5B57]"
                  style={{ fontSize: 15 }}
                >
                  {CAPTIONS[i * 2 + 1]}
                </figcaption>
              </figure>
            ))}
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
