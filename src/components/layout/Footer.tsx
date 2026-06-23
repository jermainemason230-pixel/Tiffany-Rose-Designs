import Link from "next/link";
import { InstagramIcon, FacebookIcon } from "@/components/icons/SocialIcons";

const exploreLinks = [
  { href: "/story", label: "My Story" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/shop", label: "Shop" },
  { href: "/policies", label: "Booking policy" },
];

const hours = [
  { day: "Mon – Fri", time: "10 am – 5 pm" },
  { day: "Saturday", time: "Closed" },
  { day: "Sunday", time: "10 am – 5 pm" },
];

const COLUMN_HEADING = "uppercase tracking-[0.22em] text-[#14211F] font-semibold mb-5";
const LINK_BASE =
  "text-[#1C302D] hover:text-[#0A6A63] transition-colors duration-[250ms] leading-relaxed";

export function Footer() {
  return (
    <footer style={{ backgroundColor: "#C2E4DF" }}>
      <div
        className="mx-auto py-16"
        style={{ maxWidth: 1180, padding: "64px clamp(20px,5vw,56px)" }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link
              href="/"
              aria-label="Tiffany Rose Designs – home"
              className="inline-block mb-5 group"
            >
              <span
                className="font-heading font-medium uppercase tracking-[0.16em] text-[#14211F] transition-opacity duration-[250ms] group-hover:opacity-70"
                style={{ fontSize: 18 }}
              >
                Tiffany Rose<br />Designs
              </span>
            </Link>
            <p className="text-[#3F5B57] leading-[1.65]" style={{ fontSize: 14.5 }}>
              A private luxury studio in East Portland. Hair, color, makeup, and photography — all yours for the appointment.
            </p>
            <div className="flex gap-4 mt-6">
              <a
                href="https://www.instagram.com/t_rose_designs"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-[#1C302D] hover:text-[#0A6A63] transition-colors duration-[250ms]"
              >
                <InstagramIcon className="w-5 h-5" />
              </a>
              <a
                href="https://www.facebook.com/share/1K6RNLuKUh/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="text-[#1C302D] hover:text-[#0A6A63] transition-colors duration-[250ms]"
              >
                <FacebookIcon className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <p className={COLUMN_HEADING} style={{ fontSize: 10.5 }}>
              Explore
            </p>
            <ul className="space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={LINK_BASE}
                    style={{ fontSize: 14.5 }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className={COLUMN_HEADING} style={{ fontSize: 10.5 }}>
              Contact
            </p>
            <ul className="space-y-3">
              <li>
                <a
                  href="https://maps.google.com/?q=7935+E+Burnside+St,+Portland,+OR+97215"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK_BASE}
                  style={{ fontSize: 14.5 }}
                >
                  7935 E Burnside St<br />Portland, OR 97215
                </a>
              </li>
              <li>
                <a
                  href="tel:+19717779944"
                  className={LINK_BASE}
                  style={{ fontSize: 14.5 }}
                >
                  (971) 777-9944
                </a>
              </li>
              <li>
                <a
                  href="mailto:Tifacop@hotmail.com"
                  className={LINK_BASE}
                  style={{ fontSize: 14.5 }}
                >
                  Tifacop@hotmail.com
                </a>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <p className={COLUMN_HEADING} style={{ fontSize: 10.5 }}>
              Hours
            </p>
            <p
              className="uppercase tracking-[0.20em] text-[#4A6763] mb-4 font-medium"
              style={{ fontSize: 10 }}
            >
              By appointment only
            </p>
            <ul className="space-y-2">
              {hours.map(({ day, time }) => (
                <li
                  key={day}
                  className="flex justify-between gap-4"
                  style={{ fontSize: 14 }}
                >
                  <span className="text-[#3F5B57]">{day}</span>
                  <span
                    className={time === "Closed" ? "text-[#4A6763]" : "text-[#14211F]"}
                  >
                    {time}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-14 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3"
          style={{ borderTop: "1px solid rgba(20,33,31,0.12)" }}
        >
          <p className="text-[#4A6763]" style={{ fontSize: 12 }}>
            &copy; {new Date().getFullYear()} Tiffany Rose Designs
          </p>
          <p className="text-[#4A6763]" style={{ fontSize: 12 }}>
            Portland, OR &middot; No sales tax on any purchase
          </p>
        </div>
      </div>
    </footer>
  );
}
