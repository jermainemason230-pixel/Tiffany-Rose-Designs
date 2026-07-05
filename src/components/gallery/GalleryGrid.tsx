"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "@/lib/types";

type GalleryCategory = "all" | "hair" | "color" | "makeup" | "glam" | "photography";

const filters: { label: string; value: GalleryCategory }[] = [
  { label: "All Work", value: "all" },
  { label: "Hair", value: "hair" },
  { label: "Color", value: "color" },
  { label: "Makeup", value: "makeup" },
  { label: "Glam", value: "glam" },
  { label: "Photography", value: "photography" },
];

interface Props {
  images: GalleryImage[];
}

export function GalleryGrid({ images }: Props) {
  const [active, setActive] = useState<GalleryCategory>("all");
  const [lightbox, setLightbox] = useState<GalleryImage | null>(null);

  const filtered =
    active === "all" ? images : images.filter((i) => i.category === active);

  return (
    <>
      {/* Filter bar */}
      <section className="sticky top-16 sm:top-20 z-40 bg-white/95 backdrop-blur-sm border-b border-border py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 overflow-x-auto scrollbar-none">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setActive(f.value)}
              className={cn(
                "px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                active === f.value
                  ? "bg-tiffany text-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-tiffany/20 hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Grid */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto">
          <motion.div
            layout
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            <AnimatePresence>
              {filtered.map((item) => (
                <motion.button
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  onClick={() => setLightbox(item)}
                  className="relative aspect-square rounded-2xl overflow-hidden group cursor-pointer bg-tiffany-light/40"
                  aria-label={item.alt}
                >
                  <Image
                    src={item.url}
                    alt={item.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end p-3">
                    <span className="text-white text-xs font-medium capitalize opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 rounded-full px-3 py-1">
                      {item.category}
                    </span>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-16">
              No items in this category yet.
            </p>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <button
              className="absolute top-4 right-4 text-white/80 hover:text-white p-2"
              onClick={() => setLightbox(null)}
              aria-label="Close"
            >
              <X className="w-8 h-8" />
            </button>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl aspect-[3/4] rounded-2xl overflow-hidden"
            >
              <Image
                src={lightbox.url}
                alt={lightbox.alt}
                fill
                className="object-contain bg-black"
                sizes="100vw"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
