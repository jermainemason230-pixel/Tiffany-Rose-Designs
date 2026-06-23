"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Save } from "lucide-react";
import type { Service } from "@/lib/types";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/services-data";

interface Props {
  initialServices: Service[];
}

export function ServiceEditor({ initialServices }: Props) {
  const [services, setServices] = useState(initialServices);
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  function updateService(id: string, updates: Partial<Service>) {
    setServices((s) => s.map((svc) => (svc.id === id ? { ...svc, ...updates } : svc)));
  }

  async function saveService(svc: Service) {
    setSaving((s) => ({ ...s, [svc.id]: true }));
    try {
      const res = await fetch(`/api/admin/services/${svc.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: svc.name,
          description: svc.description,
          duration_min: svc.duration_min,
          price_base: svc.price_base,
          price_is_starting: svc.price_is_starting,
          deposit_pct: svc.deposit_pct,
          active: svc.active,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success(`${svc.name} saved`);
    } catch {
      toast.error("Failed to save service");
    } finally {
      setSaving((s) => ({ ...s, [svc.id]: false }));
    }
  }

  const grouped = CATEGORY_ORDER.reduce<Record<string, Service[]>>((acc, cat) => {
    acc[cat] = services.filter((s) => s.category === cat);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      {CATEGORY_ORDER.map((cat) => {
        const catServices = grouped[cat] ?? [];
        if (!catServices.length) return null;
        return (
          <div key={cat} className="bg-white rounded-2xl border border-border p-6">
            <h2 className="font-heading font-semibold text-xl mb-6">
              {CATEGORY_LABELS[cat]}
            </h2>
            <div className="space-y-4">
              {catServices.map((svc) => (
                <div
                  key={svc.id}
                  className="p-4 border border-border rounded-xl space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">{svc.name}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Active</span>
                      <Switch
                        checked={svc.active}
                        onCheckedChange={(v) => updateService(svc.id, { active: v })}
                      />
                    </div>
                  </div>
                  <Textarea
                    value={svc.description}
                    onChange={(e) => updateService(svc.id, { description: e.target.value })}
                    className="text-sm min-h-[70px]"
                  />
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground">Price ($)</label>
                      <Input
                        type="number"
                        value={svc.price_base}
                        onChange={(e) => updateService(svc.id, { price_base: Number(e.target.value) })}
                        className="mt-1 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Duration (min)</label>
                      <Input
                        type="number"
                        value={svc.duration_min}
                        onChange={(e) => updateService(svc.id, { duration_min: Number(e.target.value) })}
                        className="mt-1 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Deposit %</label>
                      <Input
                        type="number"
                        value={svc.deposit_pct}
                        onChange={(e) => updateService(svc.id, { deposit_pct: Number(e.target.value) })}
                        className="mt-1 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm">
                      <Switch
                        checked={svc.price_is_starting}
                        onCheckedChange={(v) => updateService(svc.id, { price_is_starting: v })}
                      />
                      Starting price (+)
                    </label>
                    <Button
                      size="sm"
                      onClick={() => saveService(svc)}
                      disabled={saving[svc.id]}
                      className="bg-tiffany hover:bg-tiffany-dark text-foreground rounded-full"
                    >
                      <Save className="w-3.5 h-3.5 mr-1" />
                      {saving[svc.id] ? "Saving…" : "Save"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
