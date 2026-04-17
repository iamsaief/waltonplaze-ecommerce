import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutClient } from "@/components/pages/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout - WaltonPlaza",
  description: "Complete your purchase securely",
};

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Suspense fallback={<div className="container mx-auto px-4 py-16">Loading checkout...</div>}>
        <CheckoutClient />
      </Suspense>
    </main>
  );
}
