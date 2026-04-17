"use client";

import { useMemo } from "react";
import { formatPrice } from "@/lib/utils/price";
import type { CartItem } from "@/lib/graphql/types";
import { calculateCartTotals } from "@/lib/store/cart";
import Link from "next/link";
import { Button } from "./button";

interface OrderSummaryProps {
  items: CartItem[];
  showProceedToCheckout?: boolean;
  showContinueShopping?: boolean;
}

export function OrderSummary({
  items,
  showProceedToCheckout = false,
  showContinueShopping = false,
}: OrderSummaryProps) {
  const { subtotal, tax, total } = useMemo(() => calculateCartTotals(items), [items]);

  return (
    <div className="bg-card rounded-lg border border-border p-6 sticky top-24">
      <h2 className="text-lg font-bold text-foreground mb-6">Order Summary</h2>

      {/* Items List */}
      {items.length > 0 && (
        <div className="space-y-3 mb-6 pb-6 border-b border-border max-h-64 overflow-y-auto">
          {items.map((item) => (
            <div key={`${item.productId}-${item.variantCode}`} className="flex justify-between items-start gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{item.productName}</p>
                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-medium text-foreground whitespace-nowrap">
                {formatPrice(item.price * item.quantity)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Totals */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground text-sm">Subtotal</span>
          <span className="font-medium text-foreground">{formatPrice(subtotal)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-muted-foreground text-sm">Tax (15%)</span>
          <span className="font-medium text-foreground">{formatPrice(tax)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-muted-foreground text-sm">Shipping</span>
          <span className="font-medium text-foreground">Free</span>
        </div>

        <div className="border-t border-border pt-3 flex justify-between items-center">
          <span className="font-semibold text-foreground">Total</span>
          <span className="text-2xl font-bold text-accent">{formatPrice(total)}</span>
        </div>
      </div>

      {/* Action Buttons */}
      {(showProceedToCheckout || showContinueShopping) && (
        <div className="mt-6 space-y-3">
          {showProceedToCheckout && (
            <Button size="lg" className="w-full" asChild>
              <Link href="/checkout">Proceed to Checkout</Link>
            </Button>
          )}

          {showContinueShopping && (
            <Button variant="outline" size="lg" className="w-full" asChild>
              <Link href="/">Continue Shopping</Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
