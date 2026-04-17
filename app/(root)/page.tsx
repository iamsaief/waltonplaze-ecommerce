import { Suspense } from "react";
import { ProductListingClient } from "@/components/pages/ProductListingClient";
import { Metadata } from "next";
import { ProductGridSkeleton } from "@/components/product/SkeletonLoader";

export const metadata: Metadata = {
  title: "Shop Products - WaltonPlaza",
  description: "Browse our collection of premium electronics and appliances",
  openGraph: {
    title: "Shop Products - WaltonPlaza",
    description: "Browse our collection of premium electronics and appliances",
    type: "website",
  },
};

/**
 * Product Listing Page (PLP)
 *
 * Main shopping page with product grid, filters, and pagination
 *
 * Server Component approach:
 * - Static page that streams content
 * - Client component handles interactivity
 */
export default function ProductListingPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Suspense fallback={<ProductGridSkeleton count={12} />}>
        <ProductListingClient />
      </Suspense>
    </main>
  );
}
