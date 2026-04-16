/**
 * Application Configuration
 * 
 * Centralized place for all environment-based settings.
 * This ensures type safety and makes configuration changes easy.
 */

/**
 * API Configuration
 */
export const API_CONFIG = {
  GRAPHQL_ENDPOINT: process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || 
    'https://devapi.waltonplaza.com.bd/graphql',
  CACHE_DURATION_MS: 5 * 60 * 1000, // 5 minutes
} as const

/**
 * Pagination Configuration
 */
export const PAGINATION_CONFIG = {
  PRODUCTS_PER_PAGE: 12,
  INITIAL_LOAD: 12,
} as const

/**
 * Price Configuration (BDT)
 */
export const PRICE_CONFIG = {
  CURRENCY: 'BDT',
  CURRENCY_SYMBOL: '৳',
  MIN_PRICE: 0,
  MAX_PRICE: 10000000, // 10 million BDT
} as const

/**
 * UI Configuration
 */
export const UI_CONFIG = {
  TOAST_DURATION_MS: 3000,
  ANIMATION_DURATION_MS: 300,
  IMAGE_BLUR_HASH: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect fill=%22%23f1f5f9%22 width=%22100%22 height=%22100%22/%3E%3C/svg%3E',
} as const

/**
 * Feature Flags
 */
export const FEATURES = {
  ENABLE_IMAGE_ZOOM: true,
  ENABLE_QUICK_VIEW: true,
  ENABLE_WISHLIST: false, // Coming soon
  ENABLE_REVIEWS: false, // Coming soon
} as const

/**
 * Cart Configuration
 */
export const CART_CONFIG = {
  STORAGE_KEY: 'waltonplaza-cart',
  MAX_QUANTITY_PER_ITEM: 100,
} as const

/**
 * Validation Helper
 * Ensures environment variables are properly set
 */
export function validateConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!API_CONFIG.GRAPHQL_ENDPOINT) {
    errors.push('NEXT_PUBLIC_GRAPHQL_ENDPOINT is not configured')
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
