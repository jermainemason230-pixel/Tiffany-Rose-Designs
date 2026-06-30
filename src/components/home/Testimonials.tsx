const testimonials = [
  {
    id: 1,
    author: "Mara G. Hutchins",
    body: "I have been a professional make up artist for many years. I have updated my education continuously. I have done high fashion shows, weddings, and countless clients. Tiffany is one of the best I've ever seen! If I was to hire anyone to do my make up, she would be my number one choice!",
  },
];

export function Testimonials() {
  return (
    <section
      style={{
        backgroundColor: "#C2E4DF",
        padding: "clamp(64px,9vw,120px) clamp(20px,5vw,56px)",
      }}
    >
      <div style={{ maxWidth: 760, margin: "0 auto", textAlign: "center" }}>
        {/* Eyebrow */}
        <p
          className="uppercase tracking-[0.30em] text-[#0A6A63] font-semibold mb-14"
          style={{ fontSize: 11 }}
        >
          Kind words
        </p>

        {/* Quotes */}
        {testimonials.map((t, i) => (
          <div
            key={t.id}
            className={i > 0 ? "mt-12 pt-12" : ""}
            style={
              i > 0
                ? { borderTop: "1px solid rgba(20,33,31,0.12)" }
                : undefined
            }
          >
            <blockquote
              className="font-heading font-medium italic text-[#14211F] text-balance leading-[1.45] m-0"
              style={{ fontSize: "clamp(22px,2.6vw,29px)" }}
            >
              &ldquo;{t.body}&rdquo;
            </blockquote>
            <cite className="not-italic mt-5 flex items-center justify-center gap-2">
              <span
                className="text-[#0A6A63] font-semibold uppercase tracking-[0.14em]"
                style={{ fontSize: 11.5 }}
              >
                {t.author}
              </span>
              <span className="text-[#4A6763]" style={{ fontSize: 11.5 }}>
                &middot;
              </span>
              <span className="text-[#4A6763]" style={{ fontSize: 11.5 }}>
                Facebook
              </span>
            </cite>
          </div>
        ))}
      </div>
    </section>
  );
}
