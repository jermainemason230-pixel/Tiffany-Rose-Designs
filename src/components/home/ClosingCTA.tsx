import Link from "next/link";

export function ClosingCTA() {
  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0E2B29",
        padding: "clamp(72px,9vw,128px) clamp(20px,5vw,56px)",
      }}
    >
      {/* Cheetah top stripe */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 10,
          backgroundColor: "#d7c4a0",
          backgroundImage:
            "radial-gradient(6px 5px at 4% 40%,#463524 60%,transparent 62%),radial-gradient(7px 5px at 12% 64%,#463524 60%,transparent 62%),radial-gradient(5px 6px at 20% 32%,#463524 60%,transparent 62%),radial-gradient(6px 5px at 28% 68%,#463524 60%,transparent 62%),radial-gradient(7px 5px at 36% 36%,#463524 60%,transparent 62%),radial-gradient(5px 5px at 44% 64%,#463524 60%,transparent 62%),radial-gradient(6px 6px at 52% 32%,#463524 60%,transparent 62%),radial-gradient(7px 5px at 60% 66%,#463524 60%,transparent 62%),radial-gradient(5px 6px at 68% 34%,#463524 60%,transparent 62%),radial-gradient(6px 5px at 76% 68%,#463524 60%,transparent 62%),radial-gradient(7px 5px at 84% 32%,#463524 60%,transparent 62%),radial-gradient(5px 5px at 92% 64%,#463524 60%,transparent 62%)",
          backgroundSize: "120px 100%",
        }}
      />
      <div
        className="text-center"
        style={{ maxWidth: 1180, margin: "0 auto" }}
      >
        <h2
          className="font-heading font-medium text-[#EAF6F4] text-balance leading-[1.06]"
          style={{ fontSize: "clamp(30px,4vw,50px)" }}
        >
          Ready when you are.
        </h2>
        <p
          className="mt-5 max-w-md mx-auto leading-[1.65] text-[rgba(234,246,244,0.65)]"
          style={{ fontSize: 15 }}
        >
          Appointments are limited and tend to book out. Reach out and we&apos;ll
          find your date.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
          {/* Primary */}
          <Link
            href="/booking"
            className="inline-block px-8 py-3.5 rounded-[2px] uppercase tracking-[0.20em] font-semibold bg-[#C2E4DF] text-[#0E2B29] hover:bg-[#9FE0D9] transition-colors duration-[250ms]"
            style={{ fontSize: 11.5 }}
          >
            Book now
          </Link>

          {/* Outline phone */}
          <a
            href="tel:+19717779944"
            className="inline-block px-8 py-3.5 rounded-[2px] uppercase tracking-[0.20em] font-semibold text-[#EAF6F4] border border-[rgba(234,246,244,0.35)] hover:bg-white/10 transition-colors duration-[250ms]"
            style={{ fontSize: 11.5 }}
          >
            (971) 777-9944
          </a>
        </div>
      </div>
    </section>
  );
}
