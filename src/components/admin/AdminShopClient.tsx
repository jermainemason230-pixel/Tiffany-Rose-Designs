"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Save, Plus } from "lucide-react";
import type { Product } from "@/lib/types";

interface Props {
  initialProducts: Product[];
  shippingFee: number;
}

export function AdminShopClient({ initialProducts, shippingFee: initialFee }: Props) {
  const [products, setProducts] = useState(initialProducts);
  const [shippingFee, setShippingFee] = useState(initialFee);
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [addingNew, setAddingNew] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: 0,
    stock: 0,
    kind: "haircare" as const,
    shipping_eligible: true,
  });

  async function saveProduct(p: Product) {
    setSaving((s) => ({ ...s, [p.id]: true }));
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      if (!res.ok) throw new Error();
      toast.success(`${p.name} saved`);
    } catch {
      toast.error("Save failed");
    } finally {
      setSaving((s) => ({ ...s, [p.id]: false }));
    }
  }

  async function addProduct() {
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });
      const json = await res.json();
      if (!res.ok) throw new Error();
      setProducts((p) => [...p, json.product]);
      setAddingNew(false);
      toast.success("Product added");
    } catch {
      toast.error("Failed to add product");
    }
  }

  async function saveShippingFee() {
    try {
      await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "shipping_fee", value: String(shippingFee) }),
      });
      toast.success("Shipping fee saved");
    } catch {
      toast.error("Failed to save shipping fee");
    }
  }

  function updateProduct(id: string, updates: Partial<Product>) {
    setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  }

  return (
    <div className="space-y-6">
      {/* Shipping fee */}
      <div className="bg-white rounded-2xl border border-border p-6">
        <h2 className="font-heading font-semibold text-lg mb-4">Shipping Fee</h2>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">$</span>
            <Input
              type="number"
              value={shippingFee}
              onChange={(e) => setShippingFee(Number(e.target.value))}
              className="w-24"
              step="0.01"
            />
          </div>
          <Button
            size="sm"
            onClick={saveShippingFee}
            className="bg-tiffany hover:bg-tiffany-dark text-foreground rounded-full"
          >
            Save
          </Button>
          <span className="text-xs text-muted-foreground">Flat fee applied to all shipped orders (no sales tax)</span>
        </div>
      </div>

      {/* Products */}
      <div className="bg-white rounded-2xl border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading font-semibold text-lg">Products</h2>
          <Button
            size="sm"
            onClick={() => setAddingNew(!addingNew)}
            className="bg-tiffany hover:bg-tiffany-dark text-foreground rounded-full"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Product
          </Button>
        </div>

        {addingNew && (
          <div className="mb-6 p-4 border border-tiffany/30 rounded-xl bg-tiffany-light/10 space-y-3">
            <h3 className="font-semibold text-sm">New Product</h3>
            <Input
              placeholder="Product name"
              value={newProduct.name}
              onChange={(e) => setNewProduct((n) => ({ ...n, name: e.target.value }))}
            />
            <Textarea
              placeholder="Description"
              value={newProduct.description}
              onChange={(e) => setNewProduct((n) => ({ ...n, description: e.target.value }))}
            />
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Price ($)</Label>
                <Input
                  type="number"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct((n) => ({ ...n, price: Number(e.target.value) }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Stock</Label>
                <Input
                  type="number"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct((n) => ({ ...n, stock: Number(e.target.value) }))}
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={addProduct} className="bg-tiffany hover:bg-tiffany-dark text-foreground rounded-full">
                Add
              </Button>
              <Button size="sm" variant="outline" onClick={() => setAddingNew(false)} className="rounded-full">
                Cancel
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {products.map((p) => (
            <div key={p.id} className="p-4 border border-border rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">{p.name}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Active</span>
                  <Switch
                    checked={p.active}
                    onCheckedChange={(v) => updateProduct(p.id, { active: v })}
                  />
                </div>
              </div>
              <Textarea
                value={p.description}
                onChange={(e) => updateProduct(p.id, { description: e.target.value })}
                className="text-sm min-h-[60px]"
              />
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs">Price ($)</Label>
                  <Input
                    type="number"
                    value={p.price}
                    onChange={(e) => updateProduct(p.id, { price: Number(e.target.value) })}
                    className="mt-1 text-sm"
                    step="0.01"
                  />
                </div>
                <div>
                  <Label className="text-xs">Stock</Label>
                  <Input
                    type="number"
                    value={p.stock}
                    onChange={(e) => updateProduct(p.id, { stock: Number(e.target.value) })}
                    className="mt-1 text-sm"
                  />
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => saveProduct(p)}
                disabled={saving[p.id]}
                className="bg-tiffany hover:bg-tiffany-dark text-foreground rounded-full"
              >
                <Save className="w-3.5 h-3.5 mr-1" />
                {saving[p.id] ? "Saving…" : "Save"}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
