"use client";

/**
 * VariantSelector Component
 *
 * Allows user to select product variant (color, size, storage, etc)
 * Updates price and stock status based on selected variant
 *
 * Features:
 * - Display all variant options
 * - Show price for each variant
 * - Stock status per variant
 * - Callback on selection change
 */

import React, { useCallback } from "react";
import { formatPrice } from "@/lib/utils/price";
import { getStockStatus } from "@/lib/utils/formatting";
import type { ProductVariant } from "@/lib/graphql/types";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariantCode?: string;
  onVariantSelect: (variant: ProductVariant) => void;
}

export const VariantSelector = React.memo(function VariantSelector({
  variants,
  selectedVariantCode,
  onVariantSelect,
}: VariantSelectorProps) {
  // If no variants or only one, don't show selector
  if (!variants || variants.length <= 1) {
    return null;
  }

  const handleSelectVariant = useCallback(
    (variant: ProductVariant) => {
      onVariantSelect(variant);
    },
    [onVariantSelect],
  );

  return (
    <div className="space-y-4 border-t border-border pt-4">
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Select Variant</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {variants.map((variant, index) => {
            const isSelected = selectedVariantCode === (variant.ebsItemCode || variant.posItemCode);
            const { text: stockText, color: stockColor } = getStockStatus(variant.quantity);
            const isOutOfStock = variant.quantity === 0;

            return (
              <button
                key={variant.ebsItemCode || variant.posItemCode || index}
                onClick={() => handleSelectVariant(variant)}
                disabled={isOutOfStock}
                className={`relative p-3 rounded-lg border-2 transition-all text-left group ${
                  isSelected ? "border-accent bg-accent/5" : "border-border hover:border-accent"
                } ${isOutOfStock ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                aria-selected={isSelected}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    {/* Variant Details */}
                    {variant.ebsItemCode && (
                      <p className="text-xs text-muted-foreground mt-1">SKU: {variant.ebsItemCode}</p>
                    )}

                    {/* Stock Status */}
                    <div className={`text-xs font-medium mt-2 ${stockColor}`}>{stockText}</div>
                  </div>

                  {/* Price */}
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-foreground">{formatPrice(variant.mrpPrice)}</p>

                    {/* Discount Badge if applicable */}
                    {variant.discount && (
                      <p className="text-xs font-semibold text-destructive mt-1">
                        -
                        {variant.discount.type === "percentage"
                          ? `${variant.discount.amount}%`
                          : `${Math.round((variant.discount.amount / variant.mrpPrice) * 100)}%`}
                      </p>
                    )}
                  </div>
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-accent border-2 border-accent" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Info Text */}
      <p className="text-xs text-muted-foreground">Select a variant to see pricing and availability</p>
    </div>
  );
});

VariantSelector.displayName = "VariantSelector";
