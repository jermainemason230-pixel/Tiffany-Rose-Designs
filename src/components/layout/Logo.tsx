import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  variant?: "light" | "dark";
}

export function Logo({ className, variant }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn("inline-block group", className)}
      aria-label="Tiffany Rose Designs – home"
    >
      <span
        className={cn(
          "font-heading font-medium tracking-[0.16em] uppercase transition-opacity duration-[250ms] group-hover:opacity-70",
          "text-[clamp(18px,2.5vw,24px)]",
          variant === "light" ? "text-[#14211F]" : "text-[#14211F]"
        )}
      >
        Tiffany Rose Designs
      </span>
    </Link>
  );
}
