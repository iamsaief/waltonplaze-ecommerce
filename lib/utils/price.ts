/**
 * Price Formatting and Calculation Utilities
 * 
 * Handles BDT currency formatting, discount calculations, etc
 */

import { PRICE_CONFIG } from '../config'

/**
 * Format price as BDT currency string
 * 
 * @example
 * formatPrice(125000) // "৳ 1,25,000"
 * formatPrice(500) // "৳ 500"
 */
export function formatPrice(price: number): string {
  const numStr = Math.round(price).toString()
  
  // Indian numbering system: add commas for readability
  // 1000000 becomes 10,00,000
  let result = ''
  let count = 0
  
  for (let i = numStr.length - 1; i >= 0; i--) {
    if (count === 3 || (count > 3 && (count - 3) % 2 === 0)) {
      result = ',' + result
    }
    result = numStr[i] + result
    count++
  }

  return `${PRICE_CONFIG.CURRENCY_SYMBOL} ${result}`
}

/**
 * Calculate discount amount
 * 
 * @example
 * getDiscountAmount(100000, 20) // 20000
 */
export function getDiscountAmount(originalPrice: number, discount: number): number {
  // Discount could be percentage or fixed amount
  // If > 100, treat as fixed amount
  // If <= 100, treat as percentage
  
  if (discount > 100) {
    return discount
  }
  
  return Math.round(originalPrice * (discount / 100))
}

/**
 * Calculate final price after discount
 * 
 * @example
 * getFinalPrice(100000, 20) // 80000
 */
export function getFinalPrice(originalPrice: number, discount?: number): number {
  if (!discount || discount === 0) {
    return originalPrice
  }
  
  const discountAmount = getDiscountAmount(originalPrice, discount)
  return Math.max(0, originalPrice - discountAmount)
}

/**
 * Calculate discount percentage
 * 
 * @example
 * getDiscountPercentage(100000, 20000) // "20%"
 */
export function getDiscountPercentage(original: number, final: number): string {
  if (original === 0) return '0%'
  const percentage = Math.round(((original - final) / original) * 100)
  return `${percentage}%`
}

/**
 * Format discount badge text
 * 
 * @example
 * getDiscountBadge(100000, 20) // "20% OFF" or "৳ 20,000 OFF"
 */
export function getDiscountBadge(originalPrice: number, discount: number): string {
  if (discount > 100) {
    // Fixed amount discount
    return `${PRICE_CONFIG.CURRENCY_SYMBOL} ${formatPrice(discount)} OFF`.replace(PRICE_CONFIG.CURRENCY_SYMBOL, '').trim()
  }
  
  // Percentage discount
  return `${discount}% OFF`
}

/**
 * Check if price is in valid range
 */
export function isValidPrice(price: number): boolean {
  return price >= PRICE_CONFIG.MIN_PRICE && price <= PRICE_CONFIG.MAX_PRICE && price > 0
}

/**
 * Get min and max of two prices
 */
export function getPriceRange(
  price1: number,
  price2: number
): { min: number; max: number } {
  return {
    min: Math.min(price1, price2),
    max: Math.max(price1, price2),
  }
}

/**
 * Calculate cart total with tax (if applicable)
 */
export function calculateCartTotal(
  subtotal: number,
  taxPercentage: number = 0
): { subtotal: number; tax: number; total: number } {
  const tax = Math.round(subtotal * (taxPercentage / 100))
  return {
    subtotal,
    tax,
    total: subtotal + tax,
  }
}

/**
 * Format price as display string with optional discount label
 * 
 * @example
 * formatPriceDisplay(100000, 20000) // "৳ 80,000 (was ৳ 1,00,000)"
 */
export function formatPriceDisplay(
  finalPrice: number,
  originalPrice?: number
): string {
  const final = formatPrice(finalPrice)
  
  if (!originalPrice || originalPrice <= finalPrice) {
    return final
  }
  
  const original = formatPrice(originalPrice)
  return `${final} (was ${original})`
}
