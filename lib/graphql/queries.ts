/**
 * GraphQL Query Definitions
 *
 * These are raw GraphQL query strings that we send to the API.
 * Structure: Each query fetches specific fields to avoid over-fetching.
 *
 * GraphQL Syntax Basics:
 * - {} denotes fields to fetch
 * - $variable is a placeholder for dynamic values
 * - queries are read operations
 * - mutations are write operations
 */

import type { Product, ProductAttribute, ProductVariant } from "./types";

/**
 * GET_PRODUCTS_LISTING
 *
 * Fetches a paginated list of products for the PLP (Product Listing Page)
 *
 * Variables:
 * - skip: how many products to skip (offset) for pagination (e.g., 0, 12, 24)
 * - limit: number of products per page (e.g., 12)
 *
 * API Structure Explanation:
 * getProducts is the main query that returns:
 * - statusCode: 200 = success, anything else = error
 * - message: descriptive message
 * - result: contains the actual data with products array and count
 */
export const GET_PRODUCTS_LISTING = `{
  getProducts(
    pagination: { skip: 0, limit: 12 }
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

/**
 * GET_PRODUCT_DETAILS
 *
 * Fetches complete details for a single product (PDP - Product Details Page)
 *
 * Variables:
 * - uid: unique product identifier
 *
 * This returns all tabs: Basic Info, Detailed Info, Warranty, Terms & Conditions
 */
export const GET_PRODUCT_DETAILS = `{
  getProducts(
    filter: { uid: "{UID}" }
    pagination: { skip: 0, limit: 1 }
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
        detailedDescriptions {
          enLabel
          values {
            enName
          }
        }
        serviceAndDeliveries {
          enLabel
          values {
            enName
          }
        }
        deliveries {
          enLabel
          values {
            enName
          }
        }
        priceAndStocks {
          enLabel
          values {
            enName
          }
        }
      }
    }
  }
}`;

/**
 * Helper: Extract category list from products
 * Note: WaltonPlaza API doesn't return direct category field
 * Extract from productAttributes enLabel values
 */
export function getUniqueCategories(_products: Product[]): string[] {
  // eslint-disable-line @typescript-eslint/no-unused-vars
  const categories = new Set<string>();
  // For now, return empty since API doesn't have direct category
  // In future, could extract from attributes if structure allows
  return Array.from(categories).sort();
}

/**
 * Helper: Extract brand list from products
 */
export function getUniqueBrands(products: Product[]): string[] {
  const brands = new Set<string>();
  // Extract brand from product attributes if available
  products.forEach((product) => {
    product.productAttributes?.forEach((attr: ProductAttribute) => {
      if (attr.enLabel?.toLowerCase().includes("brand")) {
        attr.values?.forEach((val) => {
          if (val.enName) brands.add(val.enName);
        });
      }
    });
  });
  return Array.from(brands).sort();
}

/**
 * Helper: Get min/max price from products
 * API uses mrpPrice field
 */
export function getPriceRange(products: Product[]): { min: number; max: number } {
  let min = Infinity;
  let max = 0;

  products.forEach((product) => {
    product.variants?.forEach((variant: ProductVariant) => {
      const price = variant.mrpPrice || 0;
      if (price > 0) {
        min = Math.min(min, price);
        max = Math.max(max, price);
      }
    });
  });

  return {
    min: min === Infinity ? 0 : min,
    max: max === 0 ? 100000 : max,
  };
}

/**
 * Helper: Filter products by price range
 * Uses mrpPrice from API
 */
export function filterByPrice(products: Product[], minPrice: number, maxPrice: number): Product[] {
  return products.filter((product) => {
    const hasVariantInRange = product.variants?.some((variant: ProductVariant) => {
      const price = variant.mrpPrice || 0;
      return price >= minPrice && price <= maxPrice;
    });
    return hasVariantInRange;
  });
}

/**
 * Helper: Filter products by category
 * WaltonPlaza API doesn't have direct category - disabled for now
 */
export function filterByCategory(products: Product[], category: string): Product[] {
  if (!category) return products;
  // Categories not directly available in API response
  // Could be added if API is extended
  return products;
}

/**
 * Helper: Filter products by brand
 */
export function filterByBrand(products: Product[], brand: string): Product[] {
  if (!brand) return products;
  return products.filter((p) =>
    p.productAttributes?.some(
      (attr: ProductAttribute) =>
        attr.enLabel?.toLowerCase().includes("brand") && attr.values?.some((val) => val.enName === brand),
    ),
  );
}

/**
 * Helper: Filter in-stock only products
 */
export function filterInStock(products: Product[]): Product[] {
  return products.filter((product) => product.variants?.some((v: ProductVariant) => v.quantity > 0));
}

/**
 * Helper: Sort products
 */
export function sortProducts(
  products: Product[],
  sortBy: "price-asc" | "price-desc" | "name-asc" | "newest",
): Product[] {
  const sorted = [...products];

  switch (sortBy) {
    case "price-asc":
      return sorted.sort((a, b) => {
        const priceA = a.variants?.[0]?.mrpPrice || 0;
        const priceB = b.variants?.[0]?.mrpPrice || 0;
        return priceA - priceB;
      });
    case "price-desc":
      return sorted.sort((a, b) => {
        const priceA = a.variants?.[0]?.mrpPrice || 0;
        const priceB = b.variants?.[0]?.mrpPrice || 0;
        return priceB - priceA;
      });
    case "name-asc":
      return sorted.sort((a, b) => a.enName.localeCompare(b.enName));
    case "newest":
    default:
      return sorted; // Assuming API returns newest first
  }
}
