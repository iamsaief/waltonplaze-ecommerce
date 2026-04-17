"use client";

/**
 * ProductCard Component
 *
 * Reusable card for displaying a product in the PLP grid.
 *
 * Features:
 * - Optimized image loading with next/image
 * - Hover micro-interactions (scale, show CTA)
 * - Stock-aware styling
 * - Discount badge
 * - Optimistic add-to-cart
 *
 * Performance:
 * - Memoized to prevent unnecessary re-renders
 * - Price calculations use useMemo
 */

import React, { useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/store/cart";
import { formatPrice, getDiscountBadge } from "@/lib/utils/price";
import { getStockStatus, truncate } from "@/lib/utils/formatting";
import { toast } from "sonner";
import type { Product } from "@/lib/graphql/types";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: string, variantCode: string, quantity: number) => void;
}

/**
 * Component: ProductCard
 * Renders a single product card with image, price, and actions
 */
export const ProductCard = React.memo(function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const addToCart = useCart((state) => state.addItem);
  const {
    text: stockText,
    color: stockColor,
    badgeColor,
  } = useMemo(() => getStockStatus(product.variants?.[0]?.quantity || 0), [product.variants]);

  // Get primary variant (first one)
  const primaryVariant = useMemo(() => product.variants?.[0], [product.variants]);

  const variantCode = primaryVariant?.ebsItemCode || primaryVariant?.posItemCode || "";
  const isAdded = useCart((state) => (variantCode ? state.hasItem(product.uid, variantCode) : false));

  // Calculate prices - API uses mrpPrice and discount object
  const { displayPrice, originalPrice, discountBadge, discountPercent } = useMemo(() => {
    if (!primaryVariant) {
      return { displayPrice: 0, originalPrice: 0, discountBadge: "", discountPercent: 0 };
    }

    const mrpPrice = primaryVariant.mrpPrice || 0;
    const discount = primaryVariant.discount;

    let displayPrice = mrpPrice;
    let discountPercent = 0;

    // Calculate selling price based on discount
    if (discount) {
      if (discount.type === "percentage") {
        discountPercent = discount.amount;
        displayPrice = discount.value || mrpPrice - (mrpPrice * discount.amount) / 100;
      } else {
        // flat discount
        displayPrice = discount.value || mrpPrice - discount.amount;
        discountPercent = Math.round((discount.amount / mrpPrice) * 100);
      }
    }

    const badgeText = discountPercent > 0 ? `${discountPercent}% OFF` : "";

    return {
      displayPrice: Math.round(displayPrice),
      originalPrice: mrpPrice,
      discountBadge: badgeText,
      discountPercent,
    };
  }, [primaryVariant]);

  // Handle add to cart with optimistic UI
  const handleAddToCart = useCallback(() => {
    if (isAdded) {
      return;
    }

    if (!primaryVariant) {
      toast.error("Product variant not found");
      return;
    }

    if (!variantCode) {
      toast.error("Variant code not available");
      return;
    }

    const isInStock = primaryVariant.quantity > 0;

    if (!isInStock) {
      toast.error("Out of stock");
      return;
    }

    try {
      addToCart({
        productId: product.uid,
        variantCode,
        quantity: 1,
        price: displayPrice,
        productName: product.enName,
        imageUrl: product.images?.[0]?.url,
        discount: discountPercent,
      });

      toast.success(`${product.enName} added to cart`);
      onAddToCart?.(product.uid, variantCode, 1);
    } catch (error) {
      toast.error("Failed to add to cart");
      console.error("[ProductCard] Add to cart error:", error);
    }
  }, [primaryVariant, product, displayPrice, addToCart, onAddToCart, discountPercent, isAdded, variantCode]);

  const isOutOfStock = (primaryVariant?.quantity || 0) === 0;
  const imageUrl = product.images?.[0]?.url || "/images/placeholder.jpg";

  return (
    <div className="relative group flex flex-col bg-white rounded-lg border border-border overflow-hidden hover:shadow-md transition-shadow duration-300 cursor-pointer">
      {/* Absolute Link Overlay */}
      <Link href={`/product/${product.uid}`} className="absolute inset-0 z-10" />

      {/* Image Container */}
      <div className="relative w-full aspect-square bg-secondary overflow-hidden">
        <Image
          src={imageUrl}
          alt={product.enName}
          fill
          className={`object-cover group-hover:scale-105 transition-transform duration-300 ${
            isOutOfStock ? "opacity-60 grayscale" : ""
          }`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={false}
        />

        {/* Stock Badge */}
        <div
          className={`absolute top-3 right-3 z-1 px-3 py-1 rounded-full text-xs font-medium ${badgeColor} ${stockColor}`}
        >
          {stockText}
        </div>

        {/* Discount Badge */}
        {discountBadge && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-destructive text-destructive-foreground text-xs font-bold rounded">
            {discountBadge}
          </div>
        )}

        {/* Add to Cart Button (Hover) */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100">
          <Button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock || isAdded}
            size="sm"
            className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2 relative z-20"
          >
            <ShoppingCart className="w-4 h-4" />
            {isAdded ? "Added" : "Add to Cart"}
          </Button>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex-1 flex flex-col p-4 gap-3">
        {/* Product Name (using brand if available from attributes) */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Product ID: {product.uid.substring(0, 8)}</span>
        </div>

        {/* Product Name */}
        <h3 className="font-semibold text-sm text-foreground line-clamp-2 hover:text-primary transition-colors group-hover:underline underline-offset-2">
          {truncate(product.enName, 50)}
        </h3>

        {/* Price Section */}
        <div className="flex items-baseline gap-2 mt-auto">
          <span className="text-lg font-bold text-foreground">{formatPrice(displayPrice)}</span>
          {originalPrice > displayPrice && (
            <span className="text-sm text-muted-foreground line-through">{formatPrice(originalPrice)}</span>
          )}
        </div>

        {/* Footer Actions */}
        {/* <div className="flex gap-2 pt-2_">
          <Button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock || isAdded}
            size="sm"
            variant="outline"
            className="flex-1 gap-2 sm:hidden"
          >
            <ShoppingCart className="w-4 h-4" />
            {isAdded ? "Added" : "Add"}
          </Button>
          <Button variant="ghost" size="sm" className="aspect-square p-0" title="Add to wishlist">
            <Heart className="w-4 h-4" />
          </Button>
        </div> */}
      </div>
    </div>
  );
});

ProductCard.displayName = "ProductCard";
