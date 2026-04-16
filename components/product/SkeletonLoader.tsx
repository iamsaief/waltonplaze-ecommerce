"use client";

/**
 * Loading Skeleton Components
 *
 * Provide visual feedback while content is loading
 * Improves perceived performance and UX
 */

import React from "react";

/**
 * ProductCardSkeleton
 * Mimics ProductCard layout during loading
 */
export const ProductCardSkeleton = React.memo(function ProductCardSkeleton() {
  return (
    <div className="flex flex-col bg-white rounded-lg border border-border overflow-hidden animate-pulse">
      {/* Image Skeleton */}
      <div className="w-full aspect-square bg-secondary" />

      {/* Content Skeleton */}
      <div className="flex-1 flex flex-col p-4 gap-3">
        {/* Category & Brand */}
        <div className="flex gap-2">
          <div className="h-4 w-20 bg-secondary rounded" />
          <div className="h-4 w-16 bg-secondary rounded" />
        </div>

        {/* Title */}
        <div className="space-y-2">
          <div className="h-4 bg-secondary rounded w-full" />
          <div className="h-4 bg-secondary rounded w-4/5" />
        </div>

        {/* Price */}
        <div className="mt-auto pt-2">
          <div className="h-6 w-24 bg-secondary rounded" />
        </div>

        {/* Button */}
        {/* <div className="h-9 bg-secondary rounded w-full" /> */}
      </div>
    </div>
  );
});

ProductCardSkeleton.displayName = "ProductCardSkeleton";

/**
 * ProductGridSkeleton
 * Grid of product card skeletons
 */
export const ProductGridSkeleton = React.memo(function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
});

ProductGridSkeleton.displayName = "ProductGridSkeleton";

/**
 * ProductDetailsSkeleton
 * PDP loading skeleton
 */
export const ProductDetailsSkeleton = React.memo(function ProductDetailsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-pulse">
      {/* Left Column - Gallery */}
      <div>
        <div className="w-full aspect-square bg-secondary rounded-lg" />
        <div className="mt-4 grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square bg-secondary rounded" />
          ))}
        </div>
      </div>

      {/* Right Column - Details */}
      <div className="space-y-6">
        {/* Title & Price */}
        <div className="space-y-3">
          <div className="h-8 bg-secondary rounded w-3/4" />
          <div className="h-6 bg-secondary rounded w-1/3" />
        </div>

        {/* Rating & Stock */}
        <div className="flex gap-4">
          <div className="h-6 bg-secondary rounded w-32" />
          <div className="h-6 bg-secondary rounded w-32" />
        </div>

        {/* Price Section */}
        <div className="space-y-2 pt-4 border-t border-border">
          <div className="h-8 bg-secondary rounded w-1/3" />
        </div>

        {/* Variant Selector */}
        <div className="space-y-3 pt-4 border-t border-border">
          <div className="h-6 bg-secondary rounded w-1/4" />
          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 bg-secondary rounded" />
            ))}
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex gap-3 pt-4">
          <div className="h-12 bg-secondary rounded flex-1" />
          <div className="h-12 bg-secondary rounded flex-1" />
        </div>
      </div>
    </div>
  );
});

ProductDetailsSkeleton.displayName = "ProductDetailsSkeleton";

/**
 * SpecTabSkeleton
 * Spec tabs loading skeleton
 */
export const SpecTabSkeleton = React.memo(function SpecTabSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex gap-2 bg-secondary p-2 rounded-lg">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-10 bg-background rounded flex-1" />
        ))}
      </div>

      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-6 bg-secondary rounded" />
        ))}
      </div>
    </div>
  );
});

SpecTabSkeleton.displayName = "SpecTabSkeleton";

/**
 * LineSkeleton
 * Generic line skeleton for flexible use
 */
export const LineSkeleton = React.memo(function LineSkeleton({
  width = "100%",
  height = "1rem",
  className = "",
}: {
  width?: string;
  height?: string;
  className?: string;
}) {
  return <div className={`bg-secondary rounded animate-pulse ${className}`} style={{ width, height }} />;
});

LineSkeleton.displayName = "LineSkeleton";
