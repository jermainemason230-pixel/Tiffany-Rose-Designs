import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "**.supabase.in" },
    ],
  },
  // Stripe webhook route must not have body parsing
  // nodemailer relies on Node's net/tls and must not be bundled
  serverExternalPackages: ["googleapis", "nodemailer"],
};

export default nextConfig;
