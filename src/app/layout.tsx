import type { Metadata } from "next";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-bodoni",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Tiffany Rose Designs | Hair, Makeup & Photography Studio – Portland, OR",
    template: "%s | Tiffany Rose Designs",
  },
  description:
    "Luxury hair, makeup & photography studio in Portland, OR. Expert color, cuts, styling, and full glam. Book your appointment today.",
  keywords: [
    "hair salon Portland",
    "makeup artist Portland",
    "balayage Portland",
    "hair color Portland",
    "bridal hair Portland",
    "Tiffany Rose Designs",
  ],
  openGraph: {
    siteName: "Tiffany Rose Designs",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${bodoniModa.variable} ${hankenGrotesk.variable} font-sans antialiased`}
      >
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
