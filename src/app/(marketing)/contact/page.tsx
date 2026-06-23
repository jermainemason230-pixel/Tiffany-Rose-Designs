import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { InstagramIcon, FacebookIcon } from "@/components/icons/SocialIcons";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Tiffany Rose Designs — Portland, OR hair and makeup studio. Call, email, or send a message.",
};

const hours = [
  { day: "Monday", hours: "10:00 AM – 5:00 PM" },
  { day: "Tuesday", hours: "10:00 AM – 5:00 PM" },
  { day: "Wednesday", hours: "10:00 AM – 5:00 PM" },
  { day: "Thursday", hours: "10:00 AM – 5:00 PM" },
  { day: "Friday", hours: "10:00 AM – 5:00 PM" },
  { day: "Saturday", hours: "Closed" },
  { day: "Sunday", hours: "10:00 AM – 5:00 PM" },
];

export default function ContactPage() {
  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="gradient-hero section-padding">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-tiffany-dark font-medium tracking-widest uppercase text-xs mb-4">
            Let&apos;s Connect
          </p>
          <h1 className="font-heading text-4xl sm:text-6xl font-bold leading-tight mb-6">
            Get In Touch
          </h1>
          <p className="text-muted-foreground text-lg">
            Questions about services, pricing, or scheduling? We&apos;d love to hear
            from you.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="section-padding">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact info */}
          <div>
            <h2 className="font-heading text-2xl font-bold mb-8">Studio Info</h2>

            <div className="space-y-6">
              <div className="flex items-start gap-4 p-5 bg-card rounded-2xl border border-border">
                <div className="w-10 h-10 rounded-xl bg-tiffany-light flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-tiffany-dark" />
                </div>
                <div>
                  <p className="font-semibold text-sm mb-1">Location</p>
                  <a
                    href="https://maps.google.com/?q=7935+E+Burnside+St,+Portland,+OR+97215"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground text-sm hover:text-tiffany-dark transition-colors"
                  >
                    7935 E Burnside St<br />Portland, OR 97215
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4 p-5 bg-card rounded-2xl border border-border">
                <div className="w-10 h-10 rounded-xl bg-tiffany-light flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-tiffany-dark" />
                </div>
                <div>
                  <p className="font-semibold text-sm mb-1">Phone</p>
                  <a
                    href="tel:+19717779944"
                    className="text-muted-foreground text-sm hover:text-tiffany-dark transition-colors"
                  >
                    (971) 777-9944
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4 p-5 bg-card rounded-2xl border border-border">
                <div className="w-10 h-10 rounded-xl bg-tiffany-light flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-tiffany-dark" />
                </div>
                <div>
                  <p className="font-semibold text-sm mb-1">Email</p>
                  <a
                    href="mailto:Tifacop@hotmail.com"
                    className="text-muted-foreground text-sm hover:text-tiffany-dark transition-colors"
                  >
                    Tifacop@hotmail.com
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div className="p-5 bg-card rounded-2xl border border-border">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-tiffany-light flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-tiffany-dark" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Hours</p>
                    <p className="text-xs text-muted-foreground">By appointment only</p>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {hours.map(({ day, hours: h }) => (
                    <div key={day} className="flex justify-between text-sm">
                      <span className="text-muted-foreground w-24">{day}</span>
                      <span className={h === "Closed" ? "text-muted-foreground/50" : "font-medium"}>
                        {h}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Social */}
              <div className="flex gap-4 pt-2">
                <a
                  href="https://www.instagram.com/t_rose_designs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-tiffany-dark transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                  @t_rose_designs
                </a>
                <a
                  href="https://www.facebook.com/share/1K6RNLuKUh/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-tiffany-dark transition-colors"
                >
                  <FacebookIcon className="w-4 h-4" />
                  Facebook
                </a>
              </div>
            </div>
          </div>

          {/* Form */}
          <div>
            <h2 className="font-heading text-2xl font-bold mb-8">
              Send a Message
            </h2>
            <ContactForm />
          </div>
        </div>

        {/* Map embed */}
        <div className="max-w-6xl mx-auto mt-12">
          <div className="w-full h-72 rounded-2xl overflow-hidden border border-border">
            <iframe
              title="Tiffany Rose Designs location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2795.2!2d-122.5969!3d45.5231!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2s7935+E+Burnside+St%2C+Portland%2C+OR+97215!5e0!3m2!1sen!2sus!4v1"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
