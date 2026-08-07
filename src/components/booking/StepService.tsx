"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Clock, ChevronRight } from "lucide-react";
import type { Service } from "@/lib/types";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/services-data";
import type { BookingData } from "./BookingFlow";

const HAIR_CATEGORIES = ["haircuts", "color", "styling"];

interface Props {
  services: Service[];
  data: Partial<BookingData>;
  onNext: (updates: Partial<BookingData>) => void;
}

function formatDuration(min: number) {
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function StepService({ services, data, onNext }: Props) {
  const searchParams = useSearchParams();
  const [selectedId, setSelectedId] = useState<string>(data.serviceId ?? "");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(
    data.addonIds ?? []
  );

  const addons = services.filter((s) => s.is_addon);
  const bookableServices = services.filter((s) => !s.is_addon);

  // Pre-select by name from URL
  useEffect(() => {
    const name = searchParams.get("service");
    if (name && !selectedId) {
      const svc = bookableServices.find((s) => s.name === decodeURIComponent(name));
      if (svc) setSelectedId(svc.id);
    }
  }, [searchParams]);

  const selectedService = bookableServices.find((s) => s.id === selectedId);

  const isHairService = selectedService
    ? HAIR_CATEGORIES.includes(selectedService.category)
    : false;

  // Add-ons ride along with hair services only, so a switch away from a hair
  // service must not carry a stale add-on into the price or duration.
  const chosenAddons = isHairService
    ? addons.filter((a) => selectedAddonIds.includes(a.id))
    : [];

  function toggleAddon(id: string, checked: boolean) {
    setSelectedAddonIds((ids) =>
      checked ? [...new Set([...ids, id])] : ids.filter((x) => x !== id)
    );
  }

  function handleNext() {
    if (!selectedService) return;
    const addonList = chosenAddons;
    onNext({
      serviceId: selectedService.id,
      service: selectedService,
      addonIds: addonList.map((a) => a.id),
      addons: addonList,
    });
  }

  if (bookableServices.length === 0) {
    return (
      <div>
        <h2 className="font-heading text-2xl font-bold mb-4">
          Choose Your Service
        </h2>
        <p className="text-muted-foreground text-sm">
          Our service menu is temporarily unavailable. Please refresh the page, or
          call{" "}
          <a href="tel:+19717779944" className="text-tiffany-dark underline underline-offset-2">
            (971) 777-9944
          </a>{" "}
          to book directly.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-heading text-2xl font-bold mb-6">
        Choose Your Service
      </h2>

      <div className="space-y-8">
        {CATEGORY_ORDER.map((cat) => {
          const catServices = bookableServices.filter((s) => s.category === cat);
          if (!catServices.length) return null;
          return (
            <div key={cat}>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                {CATEGORY_LABELS[cat]}
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {catServices.map((svc) => {
                  const isSelected = selectedId === svc.id;
                  return (
                    <button
                      key={svc.id}
                      onClick={() => setSelectedId(svc.id)}
                      className={cn(
                        "w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all",
                        isSelected
                          ? "border-tiffany bg-tiffany/10 shadow-sm"
                          : "border-border hover:border-tiffany/50 hover:bg-muted/50"
                      )}
                    >
                      <div className="flex-1 pr-4">
                        <p className="font-medium text-sm leading-snug">
                          {svc.name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {svc.description}
                        </p>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <Clock className="w-3 h-3" />
                          {formatDuration(svc.duration_min)}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-base">
                          ${svc.price_base}
                          {svc.price_is_starting && (
                            <span className="text-tiffany-dark">+</span>
                          )}
                        </p>
                        {isSelected && (
                          <div className="w-4 h-4 rounded-full bg-tiffany flex items-center justify-center ml-auto mt-1">
                            <span className="text-foreground text-xs">✓</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Add-ons */}
        {isHairService && addons.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Add to your service
            </h3>
            {addons.map((addon) => (
              <div
                key={addon.id}
                className="p-4 rounded-xl bg-tiffany-light/30 border border-tiffany/30"
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    id={`addon-${addon.id}`}
                    checked={selectedAddonIds.includes(addon.id)}
                    onCheckedChange={(v) => toggleAddon(addon.id, !!v)}
                    className="mt-0.5"
                  />
                  <Label htmlFor={`addon-${addon.id}`} className="cursor-pointer flex-1">
                    <div className="flex justify-between">
                      <span className="font-semibold text-sm">{addon.name}</span>
                      <span className="font-bold text-sm">+${addon.price_base}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {addon.description} (+{addon.duration_min} min)
                    </p>
                  </Label>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedService && (
        <div className="mt-8 p-4 bg-muted/50 rounded-xl border border-border">
          <div className="flex justify-between items-center text-sm mb-1">
            <span className="font-medium">{selectedService.name}</span>
            <span className="font-bold">
              ${selectedService.price_base}
              {selectedService.price_is_starting && "+"}
            </span>
          </div>
          {chosenAddons.map((addon) => (
            <div
              key={addon.id}
              className="flex justify-between items-center text-sm text-muted-foreground"
            >
              <span>{addon.name}</span>
              <span>+${addon.price_base}</span>
            </div>
          ))}
          <div className="flex justify-between items-center text-xs text-muted-foreground mt-2 pt-2 border-t border-border">
            <span>Total time</span>
            <span>
              {formatDuration(
                selectedService.duration_min +
                  chosenAddons.reduce((sum, a) => sum + a.duration_min, 0)
              )}
            </span>
          </div>
        </div>
      )}

      <Button
        onClick={handleNext}
        disabled={!selectedId}
        className="w-full mt-6 bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full"
        size="lg"
      >
        Continue to Date &amp; Time
        <ChevronRight className="ml-2 w-5 h-5" />
      </Button>
    </div>
  );
}
