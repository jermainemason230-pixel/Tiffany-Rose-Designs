"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Plus, Save, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Service, ServiceCategory } from "@/lib/types";
import { SERVICE_CATEGORIES } from "@/lib/types";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/services-data";

interface Props {
  initialServices: Service[];
}

type NewService = {
  category: ServiceCategory;
  name: string;
  description: string;
  duration_min: string;
  price_base: string;
  deposit_pct: string;
  price_is_starting: boolean;
  is_addon: boolean;
};

const BLANK_SERVICE: NewService = {
  category: "haircuts",
  name: "",
  description: "",
  duration_min: "60",
  price_base: "",
  deposit_pct: "10",
  price_is_starting: false,
  is_addon: false,
};

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function sortServices(list: Service[]) {
  return [...list].sort((a, b) => a.name.localeCompare(b.name));
}

export function ServiceEditor({ initialServices }: Props) {
  const [services, setServices] = useState(initialServices);
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<NewService>(BLANK_SERVICE);

  function updateService(id: string, updates: Partial<Service>) {
    setServices((s) => s.map((svc) => (svc.id === id ? { ...svc, ...updates } : svc)));
  }

  function payload(svc: Service) {
    return {
      category: svc.category,
      name: svc.name,
      description: svc.description,
      duration_min: svc.duration_min,
      price_base: svc.price_base,
      price_is_starting: svc.price_is_starting,
      deposit_pct: svc.deposit_pct,
      is_addon: svc.is_addon,
      active: svc.active,
    };
  }

  async function saveService(svc: Service) {
    setSaving((s) => ({ ...s, [svc.id]: true }));
    try {
      const res = await fetch(`/api/admin/services/${svc.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload(svc)),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error);
      toast.success(`${svc.name} saved`);
    } catch (err) {
      toast.error(
        err instanceof Error && err.message ? err.message : "Failed to save service"
      );
    } finally {
      setSaving((s) => ({ ...s, [svc.id]: false }));
    }
  }

  async function createService() {
    const duration = Number(draft.duration_min);
    const price = Number(draft.price_base);
    const deposit = Number(draft.deposit_pct);

    if (draft.name.trim().length < 2) {
      toast.error("Give the service a name");
      return;
    }
    if (!Number.isFinite(duration) || duration <= 0) {
      toast.error("Enter how many minutes the service takes");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      toast.error("Enter a price");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: draft.category,
          name: draft.name.trim(),
          description: draft.description.trim(),
          duration_min: Math.round(duration),
          price_base: price,
          deposit_pct: Number.isFinite(deposit) ? Math.round(deposit) : 10,
          price_is_starting: draft.price_is_starting,
          is_addon: draft.is_addon,
          active: true,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error);

      setServices((s) => [...s, json.service as Service]);
      setDraft({ ...BLANK_SERVICE, category: draft.category });
      setShowAddForm(false);
      toast.success(`${json.service.name} added to the menu`);
    } catch (err) {
      toast.error(
        err instanceof Error && err.message ? err.message : "Failed to add service"
      );
    } finally {
      setCreating(false);
    }
  }

  async function deleteService(svc: Service) {
    if (
      !confirm(
        `Remove "${svc.name}" from the menu?\n\nIf it has been booked before, it will be hidden from clients instead of deleted so past appointments keep their details.`
      )
    )
      return;

    setSaving((s) => ({ ...s, [svc.id]: true }));
    try {
      const res = await fetch(`/api/admin/services/${svc.id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error);

      if (json.deactivated) {
        updateService(svc.id, { active: false });
        toast.success(`${svc.name} hidden from clients (it has bookings on record)`);
      } else {
        setServices((s) => s.filter((x) => x.id !== svc.id));
        toast.success(`${svc.name} deleted`);
      }
    } catch (err) {
      toast.error(
        err instanceof Error && err.message ? err.message : "Failed to remove service"
      );
    } finally {
      setSaving((s) => ({ ...s, [svc.id]: false }));
    }
  }

  return (
    <div className="space-y-8">
      {/* Add a service */}
      <div className="bg-white rounded-2xl border border-border p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-heading font-semibold text-xl">Add a Service</h2>
            <p className="text-muted-foreground text-sm mt-1">
              New services appear on the public menu and in the booking flow right away.
            </p>
          </div>
          <Button
            onClick={() => setShowAddForm((v) => !v)}
            className="bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full shrink-0"
          >
            {showAddForm ? (
              <>
                <X className="w-4 h-4 mr-1" />
                Cancel
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-1" />
                New Service
              </>
            )}
          </Button>
        </div>

        {showAddForm && (
          <div className="mt-6 p-4 bg-muted/30 rounded-xl border border-border space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Service name</Label>
                <Input
                  value={draft.name}
                  onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                  placeholder="e.g. Silk Press"
                  className="mt-1 text-sm"
                />
              </div>
              <div>
                <Label className="text-xs">Category</Label>
                <select
                  value={draft.category}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      category: e.target.value as ServiceCategory,
                    }))
                  }
                  className={cn(selectClass, "mt-1")}
                >
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label className="text-xs">Description</Label>
              <Textarea
                value={draft.description}
                onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                placeholder="What the client gets, in a sentence or two."
                className="mt-1 text-sm min-h-[70px]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Price ($)</Label>
                <Input
                  type="number"
                  min={0}
                  value={draft.price_base}
                  onChange={(e) => setDraft((d) => ({ ...d, price_base: e.target.value }))}
                  placeholder="65"
                  className="mt-1 text-sm"
                />
              </div>
              <div>
                <Label className="text-xs">Duration (min)</Label>
                <Input
                  type="number"
                  min={1}
                  step={5}
                  value={draft.duration_min}
                  onChange={(e) => setDraft((d) => ({ ...d, duration_min: e.target.value }))}
                  className="mt-1 text-sm"
                />
              </div>
              <div>
                <Label className="text-xs">Deposit %</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={draft.deposit_pct}
                  onChange={(e) => setDraft((d) => ({ ...d, deposit_pct: e.target.value }))}
                  className="mt-1 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={draft.price_is_starting}
                  onCheckedChange={(v) => setDraft((d) => ({ ...d, price_is_starting: v }))}
                />
                Starting price (+)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={draft.is_addon}
                  onCheckedChange={(v) => setDraft((d) => ({ ...d, is_addon: v }))}
                />
                Add-on only
              </label>
            </div>
            <p className="text-xs text-muted-foreground">
              An add-on can&apos;t be booked on its own — clients tack it onto a haircut,
              color, or styling appointment.
            </p>

            <Button
              onClick={createService}
              disabled={creating}
              className="bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full"
            >
              <Plus className="w-4 h-4 mr-1" />
              {creating ? "Adding…" : "Add Service"}
            </Button>
          </div>
        )}
      </div>

      {/* Existing services */}
      {CATEGORY_ORDER.map((cat) => {
        const catServices = sortServices(services.filter((s) => s.category === cat));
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
                  className={cn(
                    "p-4 border rounded-xl space-y-3",
                    svc.active ? "border-border" : "border-border bg-muted/30"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <Input
                      value={svc.name}
                      onChange={(e) => updateService(svc.id, { name: e.target.value })}
                      className="font-semibold text-sm max-w-sm"
                    />
                    <div className="flex items-center gap-3 shrink-0">
                      <label className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Active</span>
                        <Switch
                          checked={svc.active}
                          onCheckedChange={(v) => updateService(svc.id, { active: v })}
                        />
                      </label>
                      <button
                        onClick={() => deleteService(svc)}
                        disabled={saving[svc.id]}
                        aria-label={`Remove ${svc.name}`}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-muted transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <Textarea
                    value={svc.description}
                    onChange={(e) => updateService(svc.id, { description: e.target.value })}
                    className="text-sm min-h-[70px]"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                    <div>
                      <label className="text-xs text-muted-foreground">Category</label>
                      <select
                        value={svc.category}
                        onChange={(e) =>
                          updateService(svc.id, {
                            category: e.target.value as ServiceCategory,
                          })
                        }
                        className={cn(selectClass, "mt-1")}
                      >
                        {SERVICE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {CATEGORY_LABELS[c]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                      <label className="flex items-center gap-2 text-sm">
                        <Switch
                          checked={svc.price_is_starting}
                          onCheckedChange={(v) => updateService(svc.id, { price_is_starting: v })}
                        />
                        Starting price (+)
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <Switch
                          checked={svc.is_addon}
                          onCheckedChange={(v) => updateService(svc.id, { is_addon: v })}
                        />
                        Add-on only
                      </label>
                    </div>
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
