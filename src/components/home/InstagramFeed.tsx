import Image from "next/image";

const BASE =
  "https://tuejashfwwwqjebpbrbe.supabase.co/storage/v1/object/public/";

const FEED_IMGS = [
  BASE + "gallery/portfolio/1781988382776-image01.jpeg",
  BASE + "gallery/portfolio/1781988384276-image1.jpeg",
  BASE + "gallery/portfolio/1781988384613-image2.jpeg",
  BASE + "gallery/portfolio/1781988384881-image3.jpeg",
  BASE + "gallery/portfolio/1781988385213-image31.jpeg",
  BASE + "gallery/portfolio/1781988385727-image4.jpeg",
];

export function InstagramFeed() {
  return (
    <section
      style={{
        backgroundColor: "#F5F0E6",
        padding: "clamp(64px,9vw,120px) clamp(20px,5vw,56px)",
      }}
    >
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        {/* Header */}
        <div className="text-center mb-10">
          <p
            className="uppercase tracking-[0.30em] text-[#0A6A63] font-semibold mb-4"
            style={{ fontSize: 11 }}
          >
            Follow along
          </p>
          <h2
            className="font-heading font-medium text-[#14211F] leading-[1.05]"
            style={{ fontSize: "clamp(30px,4vw,50px)" }}
          >
            <a
              href="https://www.instagram.com/t_rose_designs"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0A6A63] transition-colors duration-[250ms]"
            >
              @t_rose_designs
            </a>
          </h2>
        </div>

        {/* 6-up grid */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {FEED_IMGS.map((src, i) => (
            <a
              key={i}
              href="https://www.instagram.com/t_rose_designs"
              target="_blank"
              rel="noopener noreferrer"
              className="relative block overflow-hidden group"
              style={{
                aspectRatio: "1/1",
                backgroundColor: "#C9E7E2",
                borderRadius: 2,
              }}
              aria-label={`View on Instagram (post ${i + 1})`}
            >
              <Image
                src={src}
                alt={`Tiffany Rose Designs on Instagram — post ${i + 1}`}
                fill
                className="object-cover transition-opacity duration-[250ms] group-hover:opacity-80"
                sizes="(max-width: 640px) 33vw, 17vw"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
