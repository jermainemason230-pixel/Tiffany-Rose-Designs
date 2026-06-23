"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navLinks = [
  { href: "/story", label: "My Story" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/shop", label: "Shop" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b border-[rgba(20,33,31,0.10)]"
      style={{
        backgroundColor: "rgba(194,228,223,0.92)",
        backdropFilter: "saturate(140%) blur(8px)",
        WebkitBackdropFilter: "saturate(140%) blur(8px)",
      }}
    >
      {/* Tier 1 — location / context bar */}
      <div className="border-b border-[rgba(20,33,31,0.08)]">
        <div
          className="mx-auto flex items-center justify-between"
          style={{
            maxWidth: 1180,
            padding: "0 clamp(20px,5vw,56px)",
            height: 36,
          }}
        >
          <span
            className="uppercase tracking-[0.25em] text-[#4A6763] font-medium"
            style={{ fontSize: 10.5 }}
          >
            Portland, Oregon
          </span>
          <span
            className="uppercase tracking-[0.25em] text-[#4A6763] font-medium hidden sm:block"
            style={{ fontSize: 10.5 }}
          >
            By appointment only
          </span>
        </div>
      </div>

      {/* Tier 2 — wordmark + nav */}
      <div
        className="relative mx-auto py-4"
        style={{ maxWidth: 1180, padding: "16px clamp(20px,5vw,56px)" }}
      >
        {/* Wordmark — always centered */}
        <div className="text-center">
          <Link
            href="/"
            aria-label="Tiffany Rose Designs – home"
            className="inline-block group"
          >
            <span
              className="font-heading font-medium uppercase tracking-[0.16em] text-[#14211F] transition-opacity duration-[250ms] group-hover:opacity-70"
              style={{ fontSize: "clamp(20px,3vw,28px)" }}
            >
              Tiffany Rose Designs
            </span>
          </Link>
        </div>

        {/* Desktop nav row */}
        <nav className="hidden md:flex items-center justify-center mt-3" style={{ gap: 34 }}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="uppercase text-[#1C302D] font-medium tracking-[0.18em] transition-colors duration-[250ms] hover:text-[#0A6A63]"
              style={{ fontSize: 11 }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile hamburger — absolute right */}
        <div className="md:hidden absolute top-1/2 right-[clamp(20px,5vw,56px)] -translate-y-1/2">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              className="p-1.5 text-[#1C302D] hover:text-[#0A6A63] transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-72 bg-[#C2E4DF] border-l border-[rgba(20,33,31,0.10)] pt-16"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-5 right-5 p-1.5 text-[#1C302D] hover:text-[#0A6A63] transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
              <nav className="flex flex-col gap-0">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-4 border-b border-[rgba(20,33,31,0.08)] uppercase text-[#1C302D] font-medium tracking-[0.18em] hover:text-[#0A6A63] transition-colors duration-[250ms]"
                    style={{ fontSize: 11 }}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/booking"
                  onClick={() => setMobileOpen(false)}
                  className="mt-8 block text-center py-3 px-6 bg-[#14211F] text-[#EAF6F4] rounded-[2px] uppercase tracking-[0.20em] font-semibold hover:bg-[#0A6A63] transition-colors duration-[250ms]"
                  style={{ fontSize: 11.5 }}
                >
                  Book an Appointment
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
