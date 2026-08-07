import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Clock, DollarSign, Info } from "lucide-react";
import { SERVICES, CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/services-data";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import type { Service } from "@/lib/types";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Full service menu for Tiffany Rose Designs: haircuts, balayage, color, updos, makeup, waxing, and more. Serving Portland, OR.",
};

function formatDuration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

// The menu must match what can actually be booked, so it comes from the same
// table the booking flow reads. The static list is only a fallback for when
// the database is unreachable.
export const dynamic = "force-dynamic";

type MenuService = Pick<
  Service,
  | "name"
  | "description"
  | "category"
  | "duration_min"
  | "price_base"
  | "price_is_starting"
  | "deposit_pct"
  | "is_addon"
>;

async function getServices(): Promise<MenuService[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: true });

  if (error || !data?.length) {
    if (error) console.error("Failed to load services menu:", error);
    return SERVICES as unknown as MenuService[];
  }
  return data as MenuService[];
}

export default async function ServicesPage() {
  const services = await getServices();

  const grouped = CATEGORY_ORDER.reduce<Record<string, MenuService[]>>(
    (acc, cat) => {
      acc[cat] = services.filter((s) => s.category === cat && !s.is_addon);
      return acc;
    },
    {}
  );

  const addons = services.filter((s) => s.is_addon);

  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="gradient-hero section-padding">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-tiffany-dark font-medium tracking-widest uppercase text-xs mb-4">
            Menu
          </p>
          <h1 className="font-heading text-4xl sm:text-6xl font-bold leading-tight mb-6">
            Services &amp; Pricing
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Every service is customized to you. Prices marked with{" "}
            <strong>+</strong> are starting points — final pricing and timing
            are confirmed during your consultation based on hair length, density,
            and history.
          </p>
        </div>
      </section>

      {/* Color note */}
      <div className="bg-tiffany/10 border-y border-tiffany/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-tiffany-dark mt-0.5 shrink-0" />
          <p className="text-sm text-foreground/80">
            <strong>Note for clients:</strong> Because your hair is unique,
            final pricing and exact timing for all color services are based
            on your hair length, density, and color history, and will be
            determined during your initial consultation. Listed durations use
            the upper bound of the range to prevent overbooking.
          </p>
        </div>
      </div>

      {/* Service categories */}
      <section className="section-padding">
        <div className="max-w-5xl mx-auto space-y-16">
          {CATEGORY_ORDER.map((cat) => (
            <div key={cat} id={cat}>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-8 pb-4 border-b border-border">
                {CATEGORY_LABELS[cat]}
              </h2>
              <div className="grid grid-cols-1 gap-4">
                {grouped[cat]?.map((service) => (
                  <div
                    key={service.name}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-card rounded-2xl border border-border hover:border-tiffany/40 hover:shadow-md transition-all"
                  >
                    <div className="flex-1">
                      <h3 className="font-heading font-semibold text-lg mb-1 group-hover:text-tiffany-dark transition-colors">
                        {service.name}
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {service.description}
                      </p>
                      <div className="flex items-center gap-4 mt-3">
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDuration(service.duration_min)}
                          {service.price_is_starting && " (upper bound)"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <p className="font-heading font-bold text-xl text-foreground">
                          ${service.price_base}
                          {service.price_is_starting && (
                            <span className="text-tiffany-dark">+</span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {service.deposit_pct > 0
                            ? `${service.deposit_pct}% deposit at booking`
                            : "No deposit required"}
                        </p>
                      </div>
                      <Button
                        asChild
                        size="sm"
                        className="bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full whitespace-nowrap"
                      >
                        <Link
                          href={`/booking?service=${encodeURIComponent(service.name)}`}
                        >
                          Book This
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Add-ons */}
          {addons.length > 0 && (
            <div id="addons">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-8 pb-4 border-b border-border">
                Nourishing Add-On Treatments
              </h2>
              <div className="space-y-4">
                {addons.map((addon) => (
                  <div
                    key={addon.name}
                    className="p-6 bg-tiffany-light/30 border border-tiffany/30 rounded-2xl"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1">
                        <span className="inline-block text-xs font-semibold bg-tiffany/20 text-tiffany-dark px-3 py-1 rounded-full mb-3">
                          Add-on · Not Independently Bookable
                        </span>
                        <h3 className="font-heading font-semibold text-lg mb-1">
                          {addon.name}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                          {addon.description}
                        </p>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mt-2">
                          <Clock className="w-3.5 h-3.5" />+{addon.duration_min} min
                        </span>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-heading font-bold text-xl">
                          +${addon.price_base}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          added to any hair service
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding gradient-tiffany border-t border-tiffany/20">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-heading text-3xl font-bold mb-4">
            Ready to Book?
          </h2>
          <p className="text-muted-foreground mb-8">
            A 10% deposit reserves your appointment. The remaining balance is
            settled in the studio on the day of your service.
          </p>
          <Button
            asChild
            className="bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full px-10"
            size="lg"
          >
            <Link href="/booking">Book Your Appointment</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
