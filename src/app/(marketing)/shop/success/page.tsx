import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ShopSuccessPage() {
  return (
    <div className="pt-20 min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <CheckCircle className="w-16 h-16 text-tiffany mx-auto mb-6" />
        <h1 className="font-heading text-3xl font-bold mb-3">Order Confirmed!</h1>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          Thank you for your purchase! You&apos;ll receive an email confirmation
          shortly. If you purchased a gift card, it will be emailed to the
          recipient within a few minutes.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            asChild
            className="bg-tiffany hover:bg-tiffany-dark text-foreground font-semibold rounded-full px-8"
          >
            <Link href="/shop">Continue Shopping</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full px-8">
            <Link href="/">Return Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
