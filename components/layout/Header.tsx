"use client";

/**
 * Header Component
 *
 * Navigation and branding for the site
 */

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/store/cart";

export const Header = React.memo(function Header() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const items = useCart((state) => state.items);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      router.push(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/30 backdrop-blur border-b border-border">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold text-lg">
            W
          </div>
          <span className="hidden sm:inline font-bold text-lg text-foreground group-hover:text-primary transition-colors">
            WaltonPlaza
          </span>
        </Link>

        {/* Center - Search */}
        <div className="hidden md:flex flex-1 max-w-xs mx-8">
          <div className="w-full flex items-center gap-2 px-3 py-2 bg-secondary rounded-lg border border-border focus-within:border-primary transition-colors">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Right - Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          <Button asChild variant="outline" size="icon-sm" className="relative" title="Shopping cart">
            <Link href="/cart" className="relative">
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-destructive text-destructive-foreground text-xs font-bold rounded-full flex items-center justify-center">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </Link>
          </Button>

          <Button asChild variant="default" size="sm" className="hidden sm:flex gap-2">
            <Link href="/checkout">Checkout</Link>
          </Button>
        </div>
      </div>
    </header>
  );
});

Header.displayName = "Header";
