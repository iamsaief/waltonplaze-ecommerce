"use client";

import Link from "next/link";
import Image from "next/image";
import { Trash2, ArrowLeft, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils/price";
import { toast } from "sonner";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { OrderSummary } from "@/components/ui/order-summary";
import { QuantitySelector } from "../ui/quantity-selector";

export function CartClient() {
  const items = useCart((state) => state.items);
  const updateQuantity = useCart((state) => state.updateQuantity);
  const removeItem = useCart((state) => state.removeItem);
  const clearCart = useCart((state) => state.clearCart);

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        {/* Header */}
        <div>
          <Link href="/" className="text-accent hover:text-primary transition-colors flex items-center gap-2 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping
          </Link>
          <h1 className="text-4xl font-bold text-foreground">Shopping Cart</h1>
          <p className="text-muted-foreground mt-2">
            {items.length} {items.length === 1 ? "item" : "items"} in your cart
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="destructive" className="inline-flex gap-2" disabled={items.length === 0}>
                <Trash2 className="h-4 w-4" /> Clear Cart
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Clear your cart?</DialogTitle>
                <DialogDescription>
                  This will remove all items from your cart. Are you sure you want to continue?
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => {
                      clearCart();
                      toast.error("All items have been removed from your cart.");
                    }}
                  >
                    Yes, clear cart
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Cart Items */}
      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted p-12 text-center">
          <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-background text-foreground">
            <ShoppingCart className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-semibold">Your cart is empty</h2>
          <p className="mt-2 text-sm text-muted-foreground">Add some products to see them here.</p>
          <Link
            href="/"
            className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <section className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <article
                key={`${item.productId}-${item.variantCode}`}
                className="rounded-lg border border-border bg-card p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-1 items-start gap-4">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        width={96}
                        height={96}
                        className="h-24 w-24 rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
                        No image
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-semibold underline-offset-2 hover:underline">
                        <Link href={`/product/${item.productId}`} className="hover:text-primary transition-colors">
                          {item.productName}
                        </Link>
                      </h3>
                      <p className="text-sm text-muted-foreground">Variant: {item.variantCode}</p>
                      <p className="mt-2 text-sm font-medium">{formatPrice(item.price)}</p>
                    </div>
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Remove item?</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to remove &ldquo;{item.productName}&rdquo; from your cart?
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <DialogClose asChild>
                          <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <DialogClose asChild>
                          <Button
                            type="button"
                            variant="destructive"
                            onClick={() => {
                              removeItem(item.productId, item.variantCode);
                              toast.warning(`"${item.productName}" has been removed from your cart.`);
                            }}
                          >
                            Yes, remove
                          </Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <QuantitySelector
                    quantity={item.quantity}
                    onQuantityChange={(newQuantity) => updateQuantity(item.productId, item.variantCode, newQuantity)}
                    min={1}
                    max={99}
                  />
                  <div className="text-sm text-muted-foreground">
                    Subtotal:{" "}
                    <span className="font-semibold text-foreground">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                </div>
              </article>
            ))}
          </section>

          {/* Order Summary */}
          <aside className="lg:col-span-1">
            <OrderSummary items={items} showProceedToCheckout showContinueShopping />
          </aside>
        </div>
      )}
    </main>
  );
}
