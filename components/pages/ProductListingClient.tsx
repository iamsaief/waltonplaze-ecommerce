"use client";

/**
 * ProductListingClient Component
 *
 * Handles the interactive product listing page
 * Manages:
 * - Product fetching with pagination
 * - Filtering (price, category, availability)
 * - Sorting
 * - URL state (shareable, bookmarkable filters)
 */

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGridSkeleton, ProductCardSkeleton } from "@/components/product/SkeletonLoader";
import { executeQuery } from "@/lib/graphql/client";
import {
  getUniqueCategories,
  filterByPrice,
  filterByCategory,
  filterInStock,
  sortProducts,
} from "@/lib/graphql/queries";
import { PAGINATION_CONFIG } from "@/lib/config";
import { toast } from "sonner";
import type { Product } from "@/lib/graphql/types";
import { Filter } from "lucide-react";

interface ProductListingResponse {
  getProducts: {
    message: string;
    statusCode: number;
    result: {
      count: number;
      products: Product[];
    };
  };
}

type SortOption = "price-asc" | "price-desc" | "name-asc" | "newest";

export const ProductListingClient = React.memo(function ProductListingClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Filter State from URL
  const minPriceParam = searchParams.get("minPrice");
  const maxPriceParam = searchParams.get("maxPrice");
  const categoryParam = searchParams.get("category");
  const sortParam: SortOption = (searchParams.get("sort") as SortOption) || "newest";
  const inStockParam = searchParams.get("inStock") === "true";
  const searchParam = searchParams.get("search") || "";

  // UI State
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState({
    min: minPriceParam ? parseInt(minPriceParam) : 0,
    max: maxPriceParam ? parseInt(maxPriceParam) : 1000000,
  });
  const [selectedCategory, setSelectedCategory] = useState(categoryParam || "");
  const [inStockOnly, setInStockOnly] = useState(inStockParam);

  // Fetch products
  const fetchProducts = useCallback(async (pageNum: number, isLoadMore = false) => {
    try {
      if (!isLoadMore) setLoading(true);
      setLoadingMore(true);
      setError(null);

      const skip = pageNum * PAGINATION_CONFIG.PRODUCTS_PER_PAGE;

      // Build dynamic query with pagination
      const query = `{
          getProducts(
            pagination: { skip: ${skip}, limit: ${PAGINATION_CONFIG.PRODUCTS_PER_PAGE} }
            filter: { isActive: true }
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

      const response = await executeQuery<ProductListingResponse>(query);

      // Check for GraphQL errors
      if (!response.data?.getProducts) {
        throw new Error("Invalid response from API");
      }

      const { statusCode, message, result } = response.data.getProducts;

      if (statusCode !== 200) {
        throw new Error(message || "Failed to fetch products");
      }

      if (!result?.products) {
        throw new Error("No products found");
      }

      const newProducts = result.products;

      if (isLoadMore) {
        setProducts((prev) => [...prev, ...newProducts]);
      } else {
        setProducts(newProducts);
      }

      // Check if there are more products
      setHasMore(newProducts.length === PAGINATION_CONFIG.PRODUCTS_PER_PAGE);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch products";
      setError(message);
      toast.error(message);
      console.error("[ProductListingClient] Fetch error:", err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Initial fetch - only on mount
  useEffect(() => {
    setPage(0);
    fetchProducts(0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply filters and sorting
  const filteredAndSortedProducts = useMemo(() => {
    let result = [...products];

    // Search filter
    if (searchParam) {
      const query = searchParam.toLowerCase();
      result = result.filter((product) => product.enName.toLowerCase().includes(query));
    }

    // Apply filters
    if (priceRange.min > 0 || priceRange.max < 1000000) {
      result = filterByPrice(result, priceRange.min, priceRange.max);
    }

    if (selectedCategory) {
      result = filterByCategory(result, selectedCategory);
    }

    if (inStockOnly) {
      result = filterInStock(result);
    }

    // Apply sorting
    result = sortProducts(result, sortParam);

    return result;
  }, [products, priceRange, selectedCategory, inStockOnly, sortParam, searchParam]);

  // Extract categories from products
  const categories = useMemo(() => getUniqueCategories(products), [products]);

  // Handle load more
  const handleLoadMore = useCallback(() => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProducts(nextPage, true);
  }, [page, fetchProducts]);

  // Update URL when filters change
  const updateFilters = useCallback(
    (filters: Record<string, string | boolean | null>) => {
      const params = new URLSearchParams(searchParams);

      Object.entries(filters).forEach(([key, value]) => {
        if (value === null || value === "" || value === false) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      router.push(`?${params.toString()}`);
    },
    [searchParams, router],
  );

  // Handle price filter change
  const handlePriceChange = useCallback(
    (min: number, max: number) => {
      setPriceRange({ min, max });
      updateFilters({ minPrice: String(min), maxPrice: String(max) });
    },
    [updateFilters],
  );

  // Handle category filter change
  const handleCategoryChange = useCallback(
    (category: string) => {
      setSelectedCategory(category);
      updateFilters({ category: category || null });
    },
    [updateFilters],
  );

  // Handle sort change
  const handleSortChange = useCallback(
    (sort: string) => {
      updateFilters({ sort });
    },
    [updateFilters],
  );

  // Handle stock filter change
  const handleInStockChange = useCallback(
    (checked: boolean) => {
      setInStockOnly(checked);
      updateFilters({ inStock: checked ? "true" : null });
    },
    [updateFilters],
  );

  if (error && products.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Error Loading Products</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button
            onClick={() => {
              setPage(0);
              fetchProducts(0, false);
            }}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        {searchParam ? (
          <>
            <h1 className="text-4xl font-bold text-foreground mb-2">Search Results for &ldquo;{searchParam}&rdquo;</h1>
            <p className="text-muted-foreground">
              {filteredAndSortedProducts.length} product{filteredAndSortedProducts.length !== 1 ? "s" : ""} found
            </p>
          </>
        ) : (
          <>
            <h1 className="text-4xl font-bold text-foreground mb-2">Our Products</h1>
            <p className="text-muted-foreground">Discover our premium collection of electronics and appliances</p>
          </>
        )}
      </div>

      {/* Filters & Controls */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className={`lg:w-64 ${showFilters ? "block" : "hidden"} lg:block`}>
          <div className="sticky top-24 space-y-6">
            {/* Price Filter */}
            <div className="bg-card rounded-lg border border-border p-4">
              <h3 className="font-semibold text-foreground mb-4">Price Range</h3>
              <div className="space-y-3">
                <label className="text-sm text-foreground">Min: ৳ {priceRange.min.toLocaleString()}</label>
                <input
                  type="range"
                  min="0"
                  max="500000"
                  value={priceRange.min}
                  onChange={(e) =>
                    handlePriceChange(Math.min(parseInt(e.target.value), priceRange.max), priceRange.max)
                  }
                  className="w-full"
                />
                <label className="text-sm text-foreground">Max: ৳ {priceRange.max.toLocaleString()}</label>
                <input
                  type="range"
                  min="0"
                  max="500000"
                  value={priceRange.max}
                  onChange={(e) =>
                    handlePriceChange(priceRange.min, Math.max(parseInt(e.target.value), priceRange.min))
                  }
                  className="w-full"
                />
              </div>
            </div>

            {/* Category Filter */}
            {categories.length > 0 && (
              <div className="bg-card rounded-lg border border-border p-4">
                <h3 className="font-semibold text-foreground mb-4">Category</h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      value=""
                      checked={selectedCategory === ""}
                      onChange={() => handleCategoryChange("")}
                      className="cursor-pointer"
                    />
                    <span>All Categories</span>
                  </label>
                  {categories.map((cat) => (
                    <label key={cat} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="radio"
                        name="category"
                        value={cat}
                        checked={selectedCategory === cat}
                        onChange={() => handleCategoryChange(cat)}
                        className="cursor-pointer"
                      />
                      <span>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Stock Filter */}
            <div className="bg-card rounded-lg border border-border p-4">
              <h3 className="font-semibold text-foreground mb-4">Availability</h3>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => handleInStockChange(e.target.checked)}
                  className="cursor-pointer"
                />
                <span>In Stock Only</span>
              </label>
            </div>

            {/* Clear Filters Button */}
            {(priceRange.min > 0 || priceRange.max < 1000000 || selectedCategory || inStockOnly || searchParam) && (
              <Button
                variant="outline"
                onClick={() => {
                  setPriceRange({ min: 0, max: 1000000 });
                  setSelectedCategory("");
                  setInStockOnly(false);
                  updateFilters({
                    minPrice: null,
                    maxPrice: null,
                    category: null,
                    inStock: null,
                    search: null,
                  });
                }}
                className="w-full"
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden gap-2"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4" />
              {showFilters ? "Hide" : "Show"} Filters
            </Button>

            {/* Sort */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Sort:</span>
              <select
                value={sortParam}
                onChange={(e) => handleSortChange(e.target.value)}
                className="px-3 py-1 rounded border border-border bg-background text-foreground h-8"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>

            {/* Product Count */}
            <span className="text-sm text-muted-foreground">{filteredAndSortedProducts.length} products</span>
          </div>

          {/* Products Grid */}
          {loading && products.length === 0 ? (
            <ProductGridSkeleton count={12} />
          ) : filteredAndSortedProducts.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-xl font-semibold text-foreground mb-2">No products found</h3>
              <p className="text-muted-foreground mb-4">Try adjusting your filters</p>
              <Button
                variant="outline"
                onClick={() => {
                  setPriceRange({ min: 0, max: 1000000 });
                  setSelectedCategory("");
                  setInStockOnly(false);
                  updateFilters({
                    minPrice: null,
                    maxPrice: null,
                    category: null,
                    inStock: null,
                    search: null,
                  });
                }}
              >
                Back to All Products
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredAndSortedProducts.map((product) => (
                  <ProductCard key={product.uid} product={product} />
                ))}
              </div>

              {/* Load More Button */}
              {hasMore && (
                <div className="flex justify-center my-6">
                  <Button onClick={handleLoadMore} disabled={loadingMore} size="lg" variant="outline">
                    {loadingMore ? "Loading..." : "Load More Products"}
                  </Button>
                </div>
              )}

              {/* Loading indicator for "Load More" */}
              {loadingMore && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <ProductCardSkeleton key={i} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
});

ProductListingClient.displayName = "ProductListingClient";
