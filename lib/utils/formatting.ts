/**
 * Text Formatting and Display Utilities
 */

/**
 * Truncate text with ellipsis
 * 
 * @example
 * truncate("This is a long product name", 20) // "This is a long pro..."
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength - 3) + '...'
}

/**
 * Format text for display (capitalize first letter)
 */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Format attribute name for display
 * 
 * @example
 * formatAttributeName("displayType") // "Display Type"
 */
export function formatAttributeName(name: string): string {
  return name
    .replace(/([A-Z])/g, ' $1')
    .split(' ')
    .map(word => capitalize(word))
    .join(' ')
    .trim()
}

/**
 * Get stock status badge text and color
 */
export function getStockStatus(quantity: number): {
  text: string
  color: 'text-green-600' | 'text-amber-600' | 'text-red-600'
  badgeColor: 'bg-green-50' | 'bg-amber-50' | 'bg-red-50'
} {
  if (quantity > 20) {
    return {
      text: 'In Stock',
      color: 'text-green-600',
      badgeColor: 'bg-green-50',
    }
  }
  if (quantity > 0) {
    return {
      text: `Only ${quantity} left`,
      color: 'text-amber-600',
      badgeColor: 'bg-amber-50',
    }
  }
  return {
    text: 'Out of Stock',
    color: 'text-red-600',
    badgeColor: 'bg-red-50',
  }
}

/**
 * Sanitize product name for display
 * Removes special characters, extra spaces
 */
export function sanitizeName(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[<>]/g, '')
}

/**
 * Get initials from name
 * 
 * @example
 * getInitials("WaltonPlaza") // "WP"
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('')
}

/**
 * Format date string
 * 
 * @example
 * formatDate("2024-01-15") // "15 Jan 2024"
 */
export function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

/**
 * Format array of strings as readable list
 * 
 * @example
 * formatList(["Red", "Blue", "Green"]) // "Red, Blue and Green"
 */
export function formatList(items: string[]): string {
  if (items.length === 0) return ''
  if (items.length === 1) return items[0]
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  
  const last = items[items.length - 1]
  const rest = items.slice(0, -1).join(', ')
  return `${rest} and ${last}`
}

/**
 * Check if text appears to be a URL
 */
export function isUrl(text: string): boolean {
  try {
    new URL(text)
    return true
  } catch {
    return false
  }
}

/**
 * Extract domain from URL
 * 
 * @example
 * getDomain("https://example.com/path") // "example.com"
 */
export function getDomain(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

/**
 * Format product category for breadcrumb
 * 
 * @example
 * formatCategory("electronics") // "Electronics"
 */
export function formatCategory(category: string): string {
  return category
    .split('-')
    .map(word => capitalize(word))
    .join(' ')
}

/**
 * Slugify text for URLs
 * 
 * @example
 * slugify("Sony TV 55 Inch") // "sony-tv-55-inch"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}
