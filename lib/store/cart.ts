/**
 * Zustand Cart Store
 * 
 * Simple state management for shopping cart.
 * 
 * Why Zustand?
 * - Minimal boilerplate (just functions, no classes)
 * - Built-in middleware for localStorage persistence
 * - Easy to understand (no Redux-style reducers)
 * - Type-safe with TypeScript
 * 
 * How it works:
 * 1. Define state interface
 * 2. Create store with initial state
 * 3. Use middleware for persistence
 * 4. Components subscribe to changes
 * 5. Call actions to update state
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CART_CONFIG } from '../config'

/**
 * Cart Item Type
 * Represents a single product variant in the cart
 */
export interface CartItem {
  productId: string        // Product UID
  variantCode: string      // ebsItemCode or posItemCode
  quantity: number         // How many units
  price: number            // Unit price (in BDT)
  productName: string      // For display
  imageUrl?: string        // Thumbnail
  discount?: number        // Discount amount or percentage
}

/**
 * Cart Store State
 * Everything related to the shopping cart
 */
interface CartStore {
  // State
  items: CartItem[]
  
  // Actions (functions that modify state)
  addItem: (item: CartItem) => void
  removeItem: (productId: string, variantCode: string) => void
  updateQuantity: (productId: string, variantCode: string, quantity: number) => void
  clearCart: () => void
  
  // Derived state (calculated properties)
  itemCount: () => number
  total: () => number
  hasItem: (productId: string, variantCode: string) => boolean
}

/**
 * Create the Zustand store
 * 
 * The `persist` middleware automatically:
 * - Saves state to localStorage after each change
 * - Loads state from localStorage on app start
 */
export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      // Initial state
      items: [],

      // Action: Add item to cart
      addItem: (newItem: CartItem) => {
        set((state) => {
          // Check if item already exists (same product + variant)
          const existingItem = state.items.find(
            item =>
              item.productId === newItem.productId &&
              item.variantCode === newItem.variantCode
          )

          if (existingItem) {
            // Item exists: replace quantity instead of adding
            return {
              items: state.items.map(item =>
                item.productId === newItem.productId &&
                item.variantCode === newItem.variantCode
                  ? { ...item, quantity: newItem.quantity }
                  : item
              ),
            }
          }

          // New item: add to cart
          return {
            items: [...state.items, newItem],
          }
        })
      },

      // Action: Remove item from cart
      removeItem: (productId: string, variantCode: string) => {
        set((state) => ({
          items: state.items.filter(
            item =>
              !(item.productId === productId && item.variantCode === variantCode)
          ),
        }))
      },

      // Action: Update quantity of item
      updateQuantity: (productId: string, variantCode: string, quantity: number) => {
        set((state) => ({
          items: state.items.map(item =>
            item.productId === productId && item.variantCode === variantCode
              ? { ...item, quantity: Math.max(1, Math.min(quantity, CART_CONFIG.MAX_QUANTITY_PER_ITEM)) }
              : item
          ),
        }))
      },

      // Action: Clear entire cart
      clearCart: () => {
        set({ items: [] })
      },

      // Derived: Count total items in cart
      itemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0)
      },

      // Derived: Calculate total price
      total: () => {
        return get().items.reduce((sum, item) => {
          const itemTotal = item.price * item.quantity
          return sum + itemTotal
        }, 0)
      },

      // Derived: Check if specific item is in cart
      hasItem: (productId: string, variantCode: string) => {
        return get().items.some(
          item =>
            item.productId === productId && item.variantCode === variantCode
        )
      },
    }),
    {
      // Persistence configuration
      name: CART_CONFIG.STORAGE_KEY, // localStorage key
      // Optional: customize which parts of state persist
      // partialize: (state) => ({ items: state.items }),
    }
  )
)

export interface CartTotals {
  subtotal: number
  tax: number
  total: number
}

export function calculateCartTotals(items: CartItem[], taxPercentage = 15): CartTotals {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const tax = Math.round(subtotal * (taxPercentage / 100))
  return {
    subtotal,
    tax,
    total: subtotal + tax,
  }
}

/**
 * Utility: Get cart item by product ID and variant code
 * Useful for checking current quantity, price, etc
 */
export function getCartItem(productId: string, variantCode: string): CartItem | undefined {
  return useCart.getState().items.find(
    item =>
      item.productId === productId && item.variantCode === variantCode
  )
}

/**
 * Utility: Check if product is in cart
 */
export function isInCart(productId: string, variantCode: string): boolean {
  return useCart.getState().hasItem(productId, variantCode)
}

/**
 * Utility: Get current cart for server-side operations
 * (e.g., when preparing checkout data)
 */
export function getCartSnapshot(): CartItem[] {
  return useCart.getState().items
}
