import Link from "next/link";
import Image from "next/image";

const BASE =
  "https://tuejashfwwwqjebpbrbe.supabase.co/storage/v1/object/public/";

const services: { num: string; title: string; description: string; href: string; img: string; imgPosition?: string }[] = [
  {
    num: "01",
    title: "Precision Cuts",
    description:
      "Customized cuts tailored to your face shape, texture, and lifestyle. Every strand placed with intention.",
    href: "/services#haircuts",
    img: BASE + "gallery/portfolio/1781928126020-image38.jpg",
  },
  {
    num: "02",
    title: "Master Color",
    description:
      "From rich root touch-ups to hand-painted balayage — color that moves, breathes, and feels effortlessly yours.",
    href: "/services#color",
    img: BASE + "gallery/portfolio/1781928130372-image46.jpg",
  },
  {
    num: "03",
    title: "Special Occasion",
    description:
      "Flawless updos, braids, and full glam styling for weddings, proms, photoshoots, and every milestone in between.",
    href: "/services#styling",
    img: BASE + "gallery/portfolio/1781988385213-image31.jpeg",
  },
  {
    num: "04",
    title: "Full Glam Photo",
    description:
      "Makeup + a private 30-minute in-studio photography session. Look stunning inside and out.",
    href: "/services#makeup",
    img: BASE + "gallery/portfolio/1781928115002-image10.jpg",
  },
];

export function FeaturedServices() {
  return (
    <section
      style={{
        backgroundColor: "#C2E4DF",
        padding: "clamp(64px,9vw,120px) clamp(20px,5vw,56px)",
      }}
    >
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        {/* Section header */}
        <div className="text-center mb-12">
          <p
            className="uppercase tracking-[0.30em] text-[#0A6A63] font-semibold mb-4"
            style={{ fontSize: 11 }}
          >
            The services
          </p>
          <h2
            className="font-heading font-medium text-[#14211F] text-balance leading-[1.06]"
            style={{ fontSize: "clamp(30px,4vw,50px)" }}
          >
            Every appointment is private —<br className="hidden sm:block" />
            just you and me.
          </h2>
          <p
            className="text-[#3F5B57] mt-4 max-w-xl mx-auto leading-[1.65]"
            style={{ fontSize: 15 }}
          >
            Start to finish, the studio is yours. Four ways to book the chair.
          </p>
        </div>

        {/* 2 × 2 grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {services.map((s) => (
            <div
              key={s.num}
              className="flex flex-col"
              style={{
                backgroundColor: "#FBF7EF",
                border: "1px solid rgba(20,33,31,0.10)",
                borderRadius: 2,
              }}
            >
              {/* Image */}
              <div
                className="relative w-full overflow-hidden"
                style={{ aspectRatio: "16/10", backgroundColor: "#C9E7E2" }}
              >
                <Image
                  src={s.img}
                  alt={s.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 50vw"
                  style={s.imgPosition ? { objectPosition: s.imgPosition } : undefined}
                />
              </div>

              {/* Content */}
              <div className="flex flex-col flex-1 p-8">
                {/* Numeral + title row */}
                <div className="flex items-baseline gap-3 mb-3">
                  <span
                    className="font-heading font-medium text-[#0A6A63] leading-none"
                    style={{ fontSize: 24 }}
                  >
                    {s.num}
                  </span>
                  <h3
                    className="font-heading font-medium text-[#14211F] leading-[1.1]"
                    style={{ fontSize: 27 }}
                  >
                    {s.title}
                  </h3>
                </div>

                <p
                  className="text-[#3F5B57] leading-[1.65] flex-1"
                  style={{ fontSize: 14.5 }}
                >
                  {s.description}
                </p>

                <Link
                  href={s.href}
                  className="mt-5 inline-block text-[#0A6A63] font-semibold uppercase tracking-[0.20em] hover:text-[#14211F] transition-colors duration-[250ms]"
                  style={{ fontSize: 11 }}
                >
                  Explore →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
