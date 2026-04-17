import type { Metadata } from "next";
import { CartClient } from "@/components/pages/CartClient";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Shopping Cart - WaltonPlaza",
  description: "Review and manage items in your shopping cart",
};

export default function CartPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Suspense fallback={<div className="container mx-auto px-4 py-16">Loading cart...</div>}>
        <CartClient />
      </Suspense>
    </div>
  );
}
