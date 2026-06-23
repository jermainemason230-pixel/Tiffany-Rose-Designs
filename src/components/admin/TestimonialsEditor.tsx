"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, Trash2, Save } from "lucide-react";
import type { Testimonial } from "@/lib/types";

interface Props {
  initialTestimonials: Testimonial[];
}

export function TestimonialsEditor({ initialTestimonials }: Props) {
  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [adding, setAdding] = useState(false);
  const [newT, setNewT] = useState({ author: "", body: "", source: "", featured: true });
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  async function addTestimonial() {
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newT),
      });
      const json = await res.json();
      if (!res.ok) throw new Error();
      setTestimonials((t) => [json.testimonial, ...t]);
      setAdding(false);
      setNewT({ author: "", body: "", source: "", featured: true });
      toast.success("Testimonial added");
    } catch {
      toast.error("Failed to add");
    }
  }

  async function deleteTestimonial(id: string) {
    if (!confirm("Delete this testimonial?")) return;
    try {
      await fetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
      setTestimonials((t) => t.filter((x) => x.id !== id));
      toast.success("Deleted");
    } catch {
      toast.error("Failed to delete");
    }
  }

  async function toggleFeatured(t: Testimonial) {
    try {
      await fetch(`/api/admin/testimonials/${t.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !t.featured }),
      });
      setTestimonials((ts) =>
        ts.map((x) => (x.id === t.id ? { ...x, featured: !t.featured } : x))
      );
    } catch {
      toast.error("Failed to update");
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading font-semibold text-lg">Client Reviews</h2>
          <Button
            size="sm"
            onClick={() => setAdding(!adding)}
            className="bg-tiffany hover:bg-tiffany-dark text-foreground rounded-full"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Review
          </Button>
        </div>

        {adding && (
          <div className="mb-6 p-4 border border-tiffany/30 rounded-xl bg-tiffany-light/10 space-y-3">
            <Input
              placeholder="Client name"
              value={newT.author}
              onChange={(e) => setNewT((n) => ({ ...n, author: e.target.value }))}
            />
            <Textarea
              placeholder="Review text…"
              value={newT.body}
              onChange={(e) => setNewT((n) => ({ ...n, body: e.target.value }))}
              rows={3}
            />
            <Input
              placeholder="Source (e.g. Facebook Review)"
              value={newT.source}
              onChange={(e) => setNewT((n) => ({ ...n, source: e.target.value }))}
            />
            <label className="flex items-center gap-2 text-sm">
              <Switch
                checked={newT.featured}
                onCheckedChange={(v) => setNewT((n) => ({ ...n, featured: v }))}
              />
              Featured on homepage
            </label>
            <div className="flex gap-2">
              <Button size="sm" onClick={addTestimonial} className="bg-tiffany hover:bg-tiffany-dark text-foreground rounded-full">Add</Button>
              <Button size="sm" variant="outline" onClick={() => setAdding(false)} className="rounded-full">Cancel</Button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {testimonials.map((t) => (
            <div key={t.id} className="p-4 border border-border rounded-xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="font-semibold text-sm">{t.author}</p>
                  <p className="text-xs text-muted-foreground mb-2">{t.source}</p>
                  <p className="text-sm text-foreground/80 leading-relaxed">"{t.body}"</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                    <Switch
                      checked={t.featured}
                      onCheckedChange={() => toggleFeatured(t)}
                      className="scale-75"
                    />
                    Featured
                  </label>
                  <button
                    onClick={() => deleteTestimonial(t.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 hover:text-destructive text-muted-foreground transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!testimonials.length && (
            <p className="text-center py-8 text-muted-foreground text-sm">
              No testimonials yet. Add your first review above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
