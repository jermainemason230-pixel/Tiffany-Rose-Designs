import Link from "next/link";
import Image from "next/image";

const HERO_IMG =
  "https://tuejashfwwwqjebpbrbe.supabase.co/storage/v1/object/public/gallery/portfolio/1781928115345-image11.jpg";

export function Hero() {
  return (
    <section
      className="pt-[128px]"
      style={{ backgroundColor: "#C2E4DF" }}
    >
      {/* ── Text block ── */}
      <div
        className="mx-auto text-center"
        style={{
          maxWidth: 1180,
          padding: "clamp(64px,9vw,120px) clamp(20px,5vw,56px) clamp(48px,6vw,80px)",
        }}
      >
        {/* Eyebrow */}
        <p
          className="uppercase tracking-[0.30em] text-[#0A6A63] font-semibold mb-6"
          style={{ fontSize: 11 }}
        >
          Luxury hair &middot; makeup &middot; photography
        </p>

        {/* H1 */}
        <h1
          className="font-heading font-medium text-[#14211F] text-balance leading-[1.02] tracking-[-0.005em] mb-8"
          style={{ fontSize: "clamp(40px,6vw,84px)" }}
        >
          Transforming how{" "}
          <em className="italic">you look</em>,<br />
          elevating how{" "}
          <em className="italic">you feel.</em>
        </h1>

        {/* Sub */}
        <p
          className="text-[#3F5B57] leading-[1.65] max-w-2xl mx-auto mb-10"
          style={{ fontSize: "clamp(15px,1.3vw,17px)" }}
        >
          Hair, color, makeup, and on-camera photography — all in one quiet East
          Portland studio, by Tiffany. Thirteen years behind the chair, and only
          ever one client at a time.
        </p>

        {/* Cheetah accent divider */}
        <div
          aria-hidden
          className="mx-auto mb-8"
          style={{
            width: 72,
            height: 11,
            borderRadius: 1,
            backgroundColor: "#d7c4a0",
            backgroundImage:
              "radial-gradient(5px 4px at 14% 32%,#463524 60%,transparent 62%),radial-gradient(6px 5px at 40% 66%,#463524 60%,transparent 62%),radial-gradient(5px 5px at 64% 30%,#463524 60%,transparent 62%),radial-gradient(6px 4px at 88% 64%,#463524 60%,transparent 62%)",
          }}
        />

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href="/booking"
            className="inline-block px-8 py-3.5 bg-[#14211F] text-[#EAF6F4] rounded-[2px] uppercase tracking-[0.20em] font-semibold hover:bg-[#0A6A63] transition-colors duration-[250ms]"
            style={{ fontSize: 11.5 }}
          >
            Book an appointment
          </Link>
          <Link
            href="/services"
            className="inline-block text-[#14211F] underline underline-offset-4 decoration-[rgba(20,33,31,0.35)] uppercase tracking-[0.20em] font-semibold hover:text-[#0A6A63] hover:decoration-[#0A6A63] transition-colors duration-[250ms]"
            style={{ fontSize: 11.5 }}
          >
            View services
          </Link>
        </div>
      </div>

      {/* ── Hero image ── */}
      <div
        className="relative w-full overflow-hidden"
        style={{ height: "clamp(380px,52vh,580px)" }}
      >
        <Image
          src={HERO_IMG}
          alt="Tiffany Rose Designs studio — luxury hair and makeup in Portland, OR"
          fill
          priority
          quality={100}
          className="object-cover"
          style={{ objectPosition: "center 30%" }}
          sizes="100vw"
        />
      </div>
    </section>
  );
}
