"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Plus, Trash2, Image as ImageIcon } from "lucide-react";
import type { GalleryImage } from "@/lib/types";
import { cn } from "@/lib/utils";

const CATEGORIES = ["hair", "color", "makeup", "glam"] as const;

interface Props {
  initialImages: GalleryImage[];
}

export function AdminGalleryClient({ initialImages }: Props) {
  const [images, setImages] = useState(initialImages);
  const [adding, setAdding] = useState(false);
  const [newImg, setNewImg] = useState<{
    url: string;
    alt: string;
    category: "hair" | "color" | "makeup" | "glam";
    sort_order: number;
  }>({
    url: "",
    alt: "",
    category: "hair",
    sort_order: 0,
  });

  async function addImage() {
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newImg),
      });
      const json = await res.json();
      if (!res.ok) throw new Error();
      setImages((imgs) => [json.image, ...imgs]);
      setAdding(false);
      setNewImg({ url: "", alt: "", category: "hair", sort_order: 0 });
      toast.success("Image added");
    } catch {
      toast.error("Failed to add image");
    }
  }

  async function toggleActive(img: GalleryImage) {
    try {
      await fetch(`/api/admin/gallery/${img.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !img.active }),
      });
      setImages((imgs) =>
        imgs.map((i) => (i.id === img.id ? { ...i, active: !img.active } : i))
      );
    } catch {
      toast.error("Failed to update");
    }
  }

  async function updateCategory(img: GalleryImage, category: GalleryImage["category"]) {
    setImages((imgs) => imgs.map((i) => (i.id === img.id ? { ...i, category } : i)));
    try {
      await fetch(`/api/admin/gallery/${img.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category }),
      });
    } catch {
      toast.error("Failed to update category");
    }
  }

  async function deleteImage(id: string) {
    if (!confirm("Delete this image?")) return;
    try {
      await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
      setImages((imgs) => imgs.filter((i) => i.id !== id));
      toast.success("Image removed");
    } catch {
      toast.error("Failed to delete");
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading font-semibold text-lg">Portfolio Images</h2>
          <Button
            size="sm"
            onClick={() => setAdding(!adding)}
            className="bg-tiffany hover:bg-tiffany-dark text-foreground rounded-full"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Image
          </Button>
        </div>

        {adding && (
          <div className="mb-6 p-4 border border-tiffany/30 rounded-xl bg-tiffany-light/10 space-y-3">
            <div>
              <Label className="text-xs">Image URL</Label>
              <Input
                placeholder="https://..."
                value={newImg.url}
                onChange={(e) => setNewImg((n) => ({ ...n, url: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Alt text</Label>
              <Input
                placeholder="Describe the image for accessibility"
                value={newImg.alt}
                onChange={(e) => setNewImg((n) => ({ ...n, alt: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Category</Label>
              <div className="flex gap-2 mt-1 flex-wrap">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setNewImg((n) => ({ ...n, category: cat }))}
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-medium capitalize transition-all",
                      newImg.category === cat
                        ? "bg-tiffany text-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={addImage} className="bg-tiffany hover:bg-tiffany-dark text-foreground rounded-full">Add</Button>
              <Button size="sm" variant="outline" onClick={() => setAdding(false)} className="rounded-full">Cancel</Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div
              key={img.id}
              className={cn(
                "relative rounded-xl overflow-hidden border transition-all",
                img.active ? "border-border" : "border-border opacity-50"
              )}
            >
              <div className="aspect-square bg-tiffany-light/40 flex items-center justify-center">
                {img.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-8 h-8 text-tiffany/30" />
                )}
              </div>
              <div className="p-2">
                <div className="flex gap-1 flex-wrap mb-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => updateCategory(img, cat)}
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-medium capitalize transition-all",
                        img.category === cat
                          ? "bg-tiffany text-foreground"
                          : "bg-muted text-muted-foreground hover:bg-muted/70"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">{img.alt || "No alt text"}</p>
                <div className="flex items-center justify-between mt-1.5">
                  <label className="flex items-center gap-1 text-xs cursor-pointer">
                    <Switch
                      checked={img.active}
                      onCheckedChange={() => toggleActive(img)}
                      className="scale-75"
                    />
                    {img.active ? "Visible" : "Hidden"}
                  </label>
                  <button
                    onClick={() => deleteImage(img.id)}
                    className="p-1 rounded hover:bg-red-50 hover:text-destructive text-muted-foreground"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!images.length && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No images yet. Add your first portfolio photo above.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
