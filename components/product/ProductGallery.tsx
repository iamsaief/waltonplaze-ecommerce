"use client";

/**
 * ProductGallery Component
 *
 * Image gallery with main display + thumbnails for PDP
 *
 * Features:
 * - Main image with zoom capability
 * - Thumbnail navigation
 * - Keyboard navigation (arrow keys)
 * - Mobile responsive (touch-friendly)
 */

import React, { useState, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductGalleryProps {
  images: string[];
  productName: string;
  onImageChange?: (index: number) => void;
}

export const ProductGallery = React.memo(function ProductGallery({
  images,
  productName,
  onImageChange,
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });

  // Use first image if no images provided
  const displayImages = images && images.length > 0 ? images : ["/images/placeholder.jpg"];
  const currentImage = displayImages[selectedIndex];

  // Handle image selection
  const handleSelectImage = useCallback(
    (index: number) => {
      setSelectedIndex(index);
      onImageChange?.(index);
      setIsZoomed(false);
    },
    [onImageChange],
  );

  // Handle next image
  const handleNext = useCallback(() => {
    const nextIndex = (selectedIndex + 1) % displayImages.length;
    handleSelectImage(nextIndex);
  }, [selectedIndex, displayImages.length, handleSelectImage]);

  // Handle previous image
  const handlePrev = useCallback(() => {
    const prevIndex = selectedIndex === 0 ? displayImages.length - 1 : selectedIndex - 1;
    handleSelectImage(prevIndex);
  }, [selectedIndex, displayImages.length, handleSelectImage]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    },
    [handleNext, handlePrev],
  );

  // Handle mouse move for zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setZoomPosition({ x, y });
  };

  return (
    <div className="flex flex-col gap-4" onKeyDown={handleKeyDown} tabIndex={0}>
      {/* Main Image Display */}
      <div
        className="relative w-full aspect-square bg-secondary rounded-lg overflow-hidden group cursor-zoom-in hover:cursor-zoom-out"
        onClick={() => setIsZoomed(!isZoomed)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setIsZoomed(false)}
      >
        <Image
          src={currentImage}
          alt={`${productName} - Image ${selectedIndex + 1}`}
          fill
          className={`object-cover transition-transform duration-300 ${isZoomed ? "scale-150" : "scale-100"}`}
          style={
            isZoomed
              ? {
                  transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                }
              : undefined
          }
          priority
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 50vw"
        />

        {/* Navigation Buttons */}
        {displayImages.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </>
        )}

        {/* Zoom Indicator */}
        <div className="absolute top-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
          {isZoomed ? "Click to unzoom" : "Click to zoom"}
        </div>

        {/* Image Counter */}
        {displayImages.length > 1 && (
          <div className="absolute bottom-3 left-3 bg-black/60 text-white text-xs px-2 py-1 rounded">
            {selectedIndex + 1} / {displayImages.length}
          </div>
        )}
      </div>

      {/* Thumbnail Navigation */}
      {displayImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {displayImages.map((image, index) => (
            <button
              key={index}
              onClick={() => handleSelectImage(index)}
              className={`relative flex-shrink-0 w-16 h-16 rounded border-2 transition-all ${
                selectedIndex === index ? "border-accent ring-2 ring-accent/50" : "border-border hover:border-accent"
              }`}
              aria-label={`Select image ${index + 1}`}
              aria-current={selectedIndex === index}
            >
              <Image src={image} alt={`Thumbnail ${index + 1}`} fill className="object-cover rounded" sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

ProductGallery.displayName = "ProductGallery";
