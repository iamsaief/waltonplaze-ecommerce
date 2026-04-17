"use client";

import Link from "next/link";
import { ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils/price";
import { Button } from "@/components/ui/button";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function CartPage() {
  const items = useCart((state) => state.items);
  const total = useCart((state) => state.total());
  const updateQuantity = useCart((state) => state.updateQuantity);
  const removeItem = useCart((state) => state.removeItem);
  const clearCart = useCart((state) => state.clearCart);

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Your Cart</h1>
          <p className="text-sm text-muted-foreground mt-2">Review items in your cart before checkout.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium transition hover:bg-secondary"
          >
            Continue shopping
          </Link>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="destructive" className="inline-flex gap-2" disabled={items.length === 0}>
                Clear cart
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
                      toast.warning("All items have been removed from your cart.", {
                        icon: "⚠️",
                      });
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

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted p-12 text-center">
          <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-background text-foreground">
            <ShoppingCart className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-semibold">Your cart is empty</h2>
          <p className="mt-2 text-sm text-muted-foreground">Add some products to see them here.</p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.7fr_0.9fr]">
          <section className="space-y-4">
            {items.map((item) => (
              <article
                key={`${item.productId}-${item.variantCode}`}
                className="rounded-lg border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-1 items-start gap-4">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.productName} className="h-24 w-24 rounded-2xl object-cover" />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
                        No image
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-semibold">{item.productName}</h3>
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
                          Are you sure you want to remove "{item.productName}" from your cart?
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
                              toast.warning(`"${item.productName}" has been removed from your cart.`, {
                                icon: "⚠️",
                              });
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

          <aside className="space-y-4 rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Items</span>
              <span>{items.reduce((sum, item) => sum + item.quantity, 0)}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Total</span>
              <span className="text-lg font-semibold text-foreground">{formatPrice(total)}</span>
            </div>
            <button
              type="button"
              className="block w-full rounded-full bg-muted px-4 py-3 text-sm font-semibold text-muted-foreground cursor-not-allowed"
              disabled
            >
              Proceed to checkout
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
