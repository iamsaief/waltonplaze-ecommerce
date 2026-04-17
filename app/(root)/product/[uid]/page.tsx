import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { executeQuery } from "@/lib/graphql/client";
import { ProductDetailsClient } from "@/components/pages/ProductDetailsClient";
import { ProductDetailsSkeleton } from "@/components/product/SkeletonLoader";
import type { Product } from "@/lib/graphql/types";

interface ProductDetailResponse {
  getProducts: {
    result: {
      products: Product[];
    };
  };
}

interface ProductPageProps {
  params: Promise<{ uid: string }>;
}

/**
 * Product Details Page (PDP)
 *
 * Dynamic route showing full product details
 */

// Generate metadata for SEO
async function getProductMetadata(uid: string): Promise<Metadata> {
  try {
    // Build query dynamically with UID
    const query = `{
      getProducts(
        filter: { uid: "${uid}" }
        pagination: { skip: 0, limit: 1 }
      ) {
        message
        statusCode
        result {
          count
          products {
            uid
            enName
            images {
              url
            }
            variants {
              mrpPrice
              ebsItemCode
              posItemCode
              quantity
              discount {
                amount
                value
                type
              }
            }
            productAttributes {
              enLabel
              values {
                enName
              }
            }
          }
        }
      }
    }`;

    const response = await executeQuery<ProductDetailResponse>(query);
    const product = response.data?.getProducts?.result?.products?.[0];

    if (!product) {
      return {
        title: "Product Not Found",
        description: "The requested product could not be found",
      };
    }

    return {
      title: `${product.enName} - WaltonPlaza`,
      description: `Buy ${product.enName} online at WaltonPlaza`,
      openGraph: {
        title: product.enName,
        description: `Buy ${product.enName} online at WaltonPlaza`,
        images: product.images?.[0]?.url ? [{ url: product.images[0].url, alt: product.enName }] : [],
        type: "website",
      },
    };
  } catch {
    return {
      title: "Product Details - WaltonPlaza",
      description: "View detailed product information",
    };
  }
}

export async function generateMetadata(props: ProductPageProps): Promise<Metadata> {
  const params = await props.params;
  return getProductMetadata(params.uid);
}

export default async function ProductPage(props: ProductPageProps) {
  const params = await props.params;
  const { uid } = params;

  // Validate UID format
  if (!uid || typeof uid !== "string" || uid.length === 0) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background">
      <Suspense fallback={<ProductDetailsSkeleton />}>
        <ProductDetailsContent uid={uid} />
      </Suspense>
    </main>
  );
}

/**
 * Separated server component for fetching
 */
async function ProductDetailsContent({ uid }: { uid: string }) {
  try {
    // Build query dynamically with UID
    const query = `{
      getProducts(
        filter: { uid: "${uid}" }
        pagination: { skip: 0, limit: 1 }
      ) {
        message
        statusCode
        result {
          count
          products {
            uid
            enName
            images {
              url
            }
            variants {
              mrpPrice
              ebsItemCode
              posItemCode
              quantity
              discount {
                amount
                value
                type
              }
            }
            productAttributes {
              enLabel
              values {
                enName
              }
            }
            detailedDescriptions {
              enLabel
              values {
                enName
              }
            }
            serviceAndDeliveries {
              enLabel
              values {
                enName
              }
            }
            deliveries {
              enLabel
              values {
                enName
              }
            }
            priceAndStocks {
              enLabel
              values {
                enName
              }
            }
          }
        }
      }
    }`;

    const response = await executeQuery<ProductDetailResponse>(query);
    const product = response.data?.getProducts?.result?.products?.[0];

    if (!product) {
      return (
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Product Not Found</h1>
          <p className="text-muted-foreground mb-4">The product you are looking for could not be found.</p>
          <Link href="/" className="text-accent hover:underline">
            Back to shop
          </Link>
        </div>
      );
    }

    return <ProductDetailsClient product={product} />;
  } catch (error) {
    console.error("[ProductPage] Error fetching product:", error);
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-foreground mb-2">Error Loading Product</h1>
        <p className="text-muted-foreground mb-4">
          {error instanceof Error ? error.message : "An error occurred while loading the product"}
        </p>
        <Link href="/" className="text-accent hover:underline">
          Back to shop
        </Link>
      </div>
    );
  }
}
