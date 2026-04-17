"use client";

/**
 * ProductDetailsClient Component
 *
 * Client-side interactive product details page (PDP)
 *
 * Features:
 * - Image gallery with zoom
 * - Variant selection
 * - Dynamic pricing
 * - Add to cart
 * - Product specifications in tabs
 * - Share buttons
 */

import React, { useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import { Heart, Share2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ProductGallery } from "@/components/product/ProductGallery";
import { VariantSelector } from "@/components/product/VariantSelector";
import { SpecTabGroup } from "@/components/product/SpecTabGroup";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { useCart } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils/price";
import { getStockStatus } from "@/lib/utils/formatting";
import { toast } from "sonner";
import type { Product, ProductVariant } from "@/lib/graphql/types";

interface ProductDetailsClientProps {
  product: Product;
}

export const ProductDetailsClient = React.memo(function ProductDetailsClient({ product }: ProductDetailsClientProps) {
  const addToCart = useCart((state) => state.addItem);
  const updateQuantity = useCart((state) => state.updateQuantity);
  const cartItems = useCart((state) => state.items);

  // State
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(product.variants?.[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Get images for gallery - API uses images array
  const galleryImages = useMemo(() => {
    const urls = product.images?.map((img) => img.url).filter(Boolean) || [];
    return urls.length > 0 ? urls : ["/images/placeholder.jpg"];
  }, [product.images]);

  // Calculate pricing - API uses mrpPrice and discount object
  const pricing = useMemo(() => {
    if (!selectedVariant) {
      return { price: 0, original: 0, discount: 0, discountPercent: "0%" };
    }

    const original = selectedVariant.mrpPrice || 0;
    let sellingPrice = original;
    let discountPercent = "0%";

    // Calculate selling price based on discount object
    if (selectedVariant.discount) {
      const discount = selectedVariant.discount;
      if (discount.value) {
        sellingPrice = discount.value;
      }
      if (discount.amount && discount.type === "percentage") {
        discountPercent = `${discount.amount}%`;
      } else if (discount.amount) {
        discountPercent = `${Math.round((discount.amount / original) * 100)}%`;
      }
    }

    return {
      price: Math.round(sellingPrice),
      original,
      discount: 0,
      discountPercent,
    };
  }, [selectedVariant]);

  // Stock status
  const stockStatus = useMemo(() => getStockStatus(selectedVariant?.quantity || 0), [selectedVariant]);

  // Check if item is in cart
  const itemInCart = useMemo(() => {
    if (!selectedVariant) return false;
    const code = selectedVariant.ebsItemCode || selectedVariant.posItemCode;
    return cartItems.some((item) => item.productId === product.uid && item.variantCode === code);
  }, [cartItems, product.uid, selectedVariant]);

  // Sync quantity with cart when item is in cart
  useEffect(() => {
    if (itemInCart && selectedVariant) {
      const code = selectedVariant.ebsItemCode || selectedVariant.posItemCode;
      const cartItem = cartItems.find((item) => item.productId === product.uid && item.variantCode === code);
      if (cartItem) {
        setQuantity(cartItem.quantity);
      }
    }
  }, [itemInCart, selectedVariant, cartItems, product.uid]);

  // Handle quantity change
  const handleQuantityChange = useCallback(
    (newQuantity: number) => {
      if (itemInCart && selectedVariant) {
        const code = selectedVariant.ebsItemCode || selectedVariant.posItemCode;
        updateQuantity(product.uid, code, newQuantity);
      } else {
        setQuantity(newQuantity);
      }
    },
    [itemInCart, selectedVariant, updateQuantity, product.uid],
  );

  // Handle variant selection
  const handleVariantSelect = useCallback((variant: ProductVariant) => {
    setSelectedVariant(variant);
    setQuantity(1);
  }, []);

  // Handle add to cart
  const handleAddToCart = useCallback(async () => {
    if (!selectedVariant) {
      toast.error("Please select a variant");
      return;
    }

    const isOutOfStock = selectedVariant.quantity === 0;

    if (isOutOfStock) {
      toast.error("Out of stock");
      return;
    }

    if (quantity > selectedVariant.quantity) {
      toast.error(`Only ${selectedVariant.quantity} items available`);
      return;
    }

    try {
      setIsAddingToCart(true);

      addToCart({
        productId: product.uid,
        variantCode: selectedVariant.ebsItemCode || selectedVariant.posItemCode,
        quantity,
        price: pricing.price,
        productName: product.enName,
        imageUrl: product.images?.[0]?.url,
        discount: parseInt(pricing.discountPercent) || 0,
      });

      toast.success(`${quantity} item(s) added to cart`);
    } catch (error) {
      toast.error("Failed to add to cart");
      console.error("[ProductDetails] Add to cart error:", error);
    } finally {
      setIsAddingToCart(false);
    }
  }, [selectedVariant, quantity, product, pricing.price, pricing.discountPercent, addToCart]);

  // Handle share
  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({
        title: product.enName,
        text: `Check out ${product.enName} on WaltonPlaza`,
        url: window.location.href,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard");
    }
  }, [product.enName]);

  const isOutOfStock = !selectedVariant || selectedVariant.quantity === 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/" className="hover:text-foreground transition-colors">
          Products
        </Link>
        <span>/</span>
        <span className="text-foreground truncate">{product.enName}</span>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Left Column - Gallery */}
        <div>
          <ProductGallery images={galleryImages} productName={product.enName} />
        </div>

        {/* Right Column - Details */}
        <div className="flex flex-col gap-6">
          {/* Header Section */}
          <div>
            {/* Product ID */}
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs px-2 py-1 bg-secondary text-foreground rounded">
                {product.uid.substring(0, 12)}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">{product.enName}</h1>

            {/* Rating & Reviews (Placeholder) */}
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-muted-foreground">(0 reviews)</span>
            </div>
          </div>

          <Separator />

          {/* Price Section */}
          <div>
            <div className="flex items-baseline gap-4 mb-2">
              <span className="text-3xl font-bold text-foreground">{formatPrice(pricing.price)}</span>
              {pricing.original > pricing.price && (
                <span className="text-lg text-muted-foreground line-through">{formatPrice(pricing.original)}</span>
              )}
            </div>

            {pricing.discount > 0 && (
              <div className="flex items-center gap-2">
                <span className="px-2 py-1 bg-destructive text-destructive-foreground text-sm font-bold rounded">
                  {pricing.discountPercent} OFF
                </span>
                <span className="text-sm text-muted-foreground">
                  Save {formatPrice(pricing.original - pricing.price)}
                </span>
              </div>
            )}
          </div>

          {/* Stock Status */}
          <div className={`px-4 py-3 rounded-lg ${stockStatus.badgeColor}`}>
            <p className={`text-sm font-medium ${stockStatus.color}`}>{stockStatus.text}</p>
          </div>

          <Separator />

          {/* Variant Selector */}
          {product.variants && product.variants.length > 1 && (
            <VariantSelector
              variants={product.variants}
              selectedVariantCode={selectedVariant?.ebsItemCode || selectedVariant?.posItemCode}
              onVariantSelect={handleVariantSelect}
            />
          )}

          {/* Quantity Selector */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-foreground">Quantity:</label>
            <QuantitySelector
              quantity={quantity}
              onQuantityChange={handleQuantityChange}
              min={1}
              max={99}
              disabled={isOutOfStock}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleAddToCart}
              disabled={isOutOfStock || isAddingToCart || itemInCart}
              size="lg"
              className="flex-1 gap-2"
            >
              {isAddingToCart ? "Adding..." : itemInCart ? "In Cart" : "Add to Cart"}
            </Button>
            <Button variant="outline" size="lg" className="gap-2" title="Add to wishlist">
              <Heart className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="lg" onClick={handleShare} className="gap-2" title="Share product">
              <Share2 className="w-5 h-5" />
            </Button>
          </div>

          {/* Additional Info */}
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>✓ Free Shipping on orders over ৳5000</p>
            <p>✓ 30-day money-back guarantee</p>
            <p>✓ Authorized dealer with official warranty</p>
          </div>
        </div>
      </div>

      {/* Specifications Section */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-foreground mb-6">Product Information</h2>
        <SpecTabGroup product={product} />
      </div>

      {/* Related Products Section (Placeholder) */}
      <div className="pt-8 border-t border-border">
        <h2 className="text-2xl font-bold text-foreground mb-6">You May Also Like</h2>
        <div className="text-center py-12 text-muted-foreground">
          <p>Related products section coming soon</p>
        </div>
      </div>
    </div>
  );
});

ProductDetailsClient.displayName = "ProductDetailsClient";
