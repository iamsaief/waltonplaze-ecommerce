/**
 * GraphQL Types for WaltonPlaza API
 *
 * These types are manually defined based on the API schema.
 * This file documents the shape of data returned from the GraphQL API.
 */

// Based on WaltonPlaza GraphQL API response structure
export interface ProductAttribute {
  enLabel: string;
  values: Array<{
    enName: string;
  }>;
}

export interface ProductDiscount {
  amount: number;
  value: number;
  type: "flat" | "percentage";
}

export interface ProductImage {
  url: string;
}

export interface ProductVariant {
  mrpPrice: number;
  ebsItemCode: string;
  posItemCode: string;
  quantity: number;
  discount?: ProductDiscount | null;
  imageUrl?: string;
}

export interface Product {
  uid: string;
  enName: string;
  images: ProductImage[];
  variants: ProductVariant[];
  productAttributes?: ProductAttribute[];
  detailedDescriptions?: ProductAttribute[];
  serviceAndDeliveries?: ProductAttribute[];
  deliveries?: ProductAttribute[];
  priceAndStocks?: ProductAttribute[];
}

export interface ProductsListResponse {
  data: {
    getProducts: {
      statusCode: number;
      message: string;
      result: {
        count: number;
        products: Product[];
      };
    };
  };
}

export interface ProductDetailResponse {
  data: {
    getProducts: {
      statusCode: number;
      message: string;
      result: {
        count: number;
        products: Product[];
      };
    };
  };
}

/**
 * GraphQL Error Format
 * Standard GraphQL error structure
 */
export interface GraphQLError {
  message: string;
  extensions?: {
    code?: string;
    [key: string]: unknown;
  };
}

export interface GraphQLResponse<T> {
  data?: T;
  errors?: GraphQLError[];
}

/**
 * Cart State Types
 */
export interface CartItem {
  productId: string;
  variantCode: string;
  quantity: number;
  price: number;
  productName: string;
  imageUrl?: string;
  discount?: number;
}

export interface Cart {
  items: CartItem[];
}

/**
 * Filter Types
 */
export interface PriceFilter {
  min: number;
  max: number;
}

export interface ProductFilters {
  priceRange?: PriceFilter;
  categories?: string[];
  brands?: string[];
  inStockOnly?: boolean;
}

export interface SortOption {
  field: "price" | "name" | "createdAt";
  direction: "asc" | "desc";
}

/**
 * UI-specific sort options for product listing
 */
export type ProductSortOption = "price-asc" | "price-desc" | "name-asc" | "newest";

/**
 * Response types for GraphQL queries
 */
export interface GetProductsResponse {
  getProducts: {
    statusCode: number;
    message: string;
    result: {
      count: number;
      products: Product[];
    };
  };
}

export interface CartTotals {
  subtotal: number;
  tax: number;
  total: number;
}

export interface ProductPageProps {
  params: Promise<{ uid: string }>;
}
