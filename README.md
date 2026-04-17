# WaltonPlaza E-Commerce Frontend

A premium, modern e-commerce platform built with **Next.js 15**, **React 19**, **TypeScript**, and **Tailwind CSS**.

## ✨ Key Features

### Architecture

- **Next.js 15 App Router** - Modern React framework with server components
- **TypeScript Strict Mode** - Full type safety across the codebase
- **Custom GraphQL Client** - Fetch-based implementation from scratch
- **Zustand State Management** - Lightweight cart system with localStorage persistence
- **Tailwind CSS** - Utility-first styling with a custom design system

### Product Listing Page (PLP)

- ✓ GraphQL-powered product fetching with pagination
- ✓ Advanced filtering (price range, category, stock availability)
- ✓ Dynamic sorting (price, name, newest)
- ✓ Responsive grid layout (1→2→4 columns)
- ✓ Skeleton loading states
- ✓ Error handling with retry UI
- ✓ URL-based state (shareable filters)

### Product Details Page (PDP)

- ✓ Dynamic routing by product UID
- ✓ Interactive image gallery with zoom capability
- ✓ Product variant selection with dynamic pricing
- ✓ Stock-aware "Add to Cart" button
- ✓ Tabbed product information (specs, details, warranty, terms)
- ✓ Responsive design (mobile-first)

### Cart & Checkout

- ✓ Cart page with item list, quantity controls, remove and clear actions
- ✓ Persistent cart state with localStorage
- ✓ Live subtotal updates and order summary
- ✓ Checkout page with contact/shipping form and order placement

### UI/UX

- ✓ Premium minimalist design system
- ✓ Micro-interactions and smooth animations
- ✓ Accessibility-first approach (ARIA labels, semantic HTML)
- ✓ Mobile-responsive across all pages
- ✓ Loading skeletons for perceived performance
- ✓ Toast notifications for user feedback

---

## 🏗️ Architecture Overview

### Folder Structure

```
.
├── app/
│   ├── (root)/
│   │   ├── page.tsx                 # Product Listing Page
│   │   ├── layout.tsx               # Root layout with Header/Footer
│   │   └── product/[uid]/
│   │       └── page.tsx             # Product Details Page
│   ├── layout.tsx                   # Main app layout
│   └── globals.css                  # Global styles + animations
├── components/
│   ├── layout/
│   │   ├── Header.tsx               # Navigation & cart icon
│   │   ├── Footer.tsx               # Footer section
│   │   └── ErrorBoundary.tsx        # Error handling
│   ├── product/
│   │   ├── ProductCard.tsx          # Reusable product card
│   │   ├── ProductGallery.tsx       # Image gallery with zoom
│   │   ├── VariantSelector.tsx      # Variant selection UI
│   │   ├── SpecTabGroup.tsx         # Product info tabs
│   │   └── SkeletonLoader.tsx       # Loading states
│   ├── pages/
│   │   ├── ProductListingClient.tsx # PLP interactive logic
│   │   ├── ProductDetailsClient.tsx # PDP interactive logic
│   │   ├── CartClient.tsx            # Cart page interactive logic
│   │   └── CheckoutClient.tsx        # Checkout page interactive logic
│   └── ui/
│       └── [shadcn + custom]        # Pre-built UI components
├── lib/
│   ├── graphql/
│   │   ├── client.ts                # Custom GraphQL fetch wrapper
│   │   ├── queries.ts               # GraphQL query strings
│   │   └── types.ts                 # TypeScript types
│   ├── store/
│   │   └── cart.ts                  # Zustand cart store
│   ├── utils/
│   │   ├── price.ts                 # Price formatting & calculations
│   │   └── formatting.ts            # Text formatting utilities
│   └── config.ts                    # App configuration
├── public/
│   └── images/                      # Static images
├── .env.local                       # Environment variables
```

### Component Relationships

```
Layout (app/layout.tsx)
├── Header
│   ├── Logo
│   ├── Search
│   └── Cart Icon → useCart hook
├── Pages
│   ├── PLP (ProductListingClient)
│   │   ├── Filters → URL params
│   │   ├── ProductCard (memoized)
│   │   │   ├── Image (next/image)
│   │   │   ├── Price → formatPrice()
│   │   │   └── Add to Cart → useCart
│   │   └── Pagination
│   ├── PDP (ProductDetailsClient)
│   │   ├── ProductGallery
│   │   ├── VariantSelector
│   │   ├── SpecTabGroup
│   │   └── Add to Cart → useCart
│   ├── Cart Page
│   │   ├── CartItemList
│   │   ├── QuantitySelector
│   │   ├── Price Calculations
│   │   ├── OrderSummary
│   │   └── Clear / Remove actions
│   ├── Checkout Page
│   │   ├── Contact & Shipping Form
│   │   ├── Payment Summary
│   │   └── OrderSummary
└── Footer
```

---

## 🔌 GraphQL Implementation

### Why Custom Fetch Wrapper?

The GraphQL client is built from **first principles** using JavaScript's native `fetch` API. This approach:

1. **Teaches GraphQL fundamentals** - Students see HTTP POST, JSON payloads, response parsing
2. **No black-box abstractions** - Full control over caching, errors, and behavior
3. **Lightweight** - Zero external dependencies
4. **Production-ready** - Simple but effective in-memory caching

### How It Works

```typescript
// 1. Import the client
import { executeQuery } from "@/lib/graphql/client";
import { GET_PRODUCTS_LISTING } from "@/lib/graphql/queries";

// 2. Execute query with variables
const response = await executeQuery(GET_PRODUCTS_LISTING, {
  limit: 12,
  offset: 0,
});

// 3. Access typed data
const products = response.data.products;

// 4. Error handling (GraphQL errors in response)
if (response.errors) {
  console.error(response.errors[0].message);
}
```

### Query Structure

```graphql
query GetProductsListing($limit: Int!, $offset: Int!) {
  products(limit: $limit, offset: $offset) {
    uid
    productName
    price
    variants {
      quantity
      price
    }
  }
}
```

### Caching Strategy

- **In-memory Map** stores recent queries
- **5-minute TTL** per cached response
- **Clear cache** after mutations (`executeMutation`)
- **Skip cache option** for fresh data

---

## 💾 State Management (Zustand)

### Cart Store

```typescript
// Using the cart in components
import { useCart } from '@/lib/store/cart'

function MyComponent() {
  const addItem = useCart(state => state.addItem)
  const total = useCart(state => state.total())
  const itemCount = useCart(state => state.itemCount())

  return (
    <button onClick={() => addItem({ /* ...item */ })}>
      Add to Cart ({itemCount})
    </button>
  )
}
```

### What Makes Zustand Perfect?

- **Minimal API** - Just functions, no classes
- **Automatic persistence** - Built-in localStorage middleware
- **Performance** - No unnecessary re-renders
- **Learning curve** - Beginners can understand in minutes

---

## 🎨 Design System

### Color Palette

| Token           | Color                | Usage                           |
| --------------- | -------------------- | ------------------------------- |
| `--primary`     | Deep Blue (#1E3A8A)  | Buttons, branding, focus states |
| `--accent`      | Emerald (#10B981)    | CTAs, highlights, success       |
| `--secondary`   | Light Gray (#F1F5F9) | Backgrounds, borders            |
| `--foreground`  | Dark Navy (#1F2937)  | Text, primary content           |
| `--destructive` | Red (#EF4444)        | Errors, warnings                |

### Typography

- **Headings**: Geist or system font, bold weights
- **Body**: Same sans-serif, 16px base, 1.5 line-height
- **Max width**: 50-75 characters per line

### Spacing

Uses Tailwind's standard scale (4px base):

- `p-4` = 16px padding
- `gap-6` = 24px gap
- `mt-8` = 32px margin-top

### Animations

- **Fade In**: 300ms opacity transition
- **Slide Up**: 400ms slide + fade
- **Scale**: Button hovers, card interactions
- **Hover Effects**: 105% scale, shadow elevation

---

## 📱 Responsive Design

### Breakpoints

```
Mobile:     < 640px   (sm:)
Tablet:     640-1024px (md:, lg:)
Desktop:    > 1024px  (xl:)
```

### Layout Examples

**Product Grid:**

- Mobile: 1 column
- Tablet: 2 columns
- Desktop: 3-4 columns

**Product Details:**

- Mobile: Stacked (gallery, then details)
- Desktop: 2-column layout (gallery left, details right)

---

## 🚀 Performance Optimizations

### Image Optimization

```typescript
// Next.js Image component automatically:
// - Serves WebP/AVIF when supported
// - Generates responsive srcsets
// - Lazy loads below fold
// - Provides placeholder blur hash
<Image
  src={imageUrl}
  alt="Product"
  fill
  sizes="(max-width: 640px) 100vw, 50vw"
/>
```

### Component Memoization

```typescript
// ProductCard never re-renders unless props change
export const ProductCard = React.memo(function ProductCard({ product }) {
  // ...
});
```

### useMemo for Calculations

```typescript
// Expensive calculations cached and only recomputed when dependencies change
const filteredProducts = useMemo(() => filterByPrice(products, minPrice, maxPrice), [products, minPrice, maxPrice]);
```

### Server Components

- PLP page: Server component for initial fetch
- Client components: Only interactive parts
- Streaming: Suspense boundaries for progressive rendering

---

## ♿ Accessibility

### Standards

- WCAG 2.1 AA compliant
- Semantic HTML (`<main>`, `<button>`, `<nav>`)
- ARIA labels for icons and interactive elements
- Keyboard navigation support
- Focus indicators visible

### Examples

```typescript
<button aria-label="Add to cart">
  <ShoppingCart className="w-5 h-5" />
</button>

<input
  aria-label="Product name"
  aria-describedby="name-help"
/>
```

---

## 🔧 Environment Setup

### Prerequisites

- Node.js 18+ (or 20+)
- pnpm (or npm/yarn)

### Installation

```bash
# Clone or download the project
cd waltonplaza-frontend

# Install dependencies
pnpm install

# Create .env.local
echo "NEXT_PUBLIC_GRAPHQL_ENDPOINT=https://devapi.waltonplaza.com.bd/graphql" > .env.local

# Run development server
pnpm dev

# Open http://localhost:3000
```

### Environment Variables

| Variable                       | Required | Example                                     |
| ------------------------------ | -------- | ------------------------------------------- |
| `NEXT_PUBLIC_GRAPHQL_ENDPOINT` | Yes      | `https://devapi.waltonplaza.com.bd/graphql` |

---

## 📚 Usage Examples

### Fetching Products in a Component

```typescript
'use client'
import { executeQuery } from '@/lib/graphql/client'
import { GET_PRODUCTS_LISTING } from '@/lib/graphql/queries'

export function MyComponent() {
  const [products, setProducts] = useState([])

  useEffect(() => {
    executeQuery(GET_PRODUCTS_LISTING, { limit: 20, offset: 0 })
      .then(res => setProducts(res.data.products))
      .catch(err => console.error(err))
  }, [])

  return <div>{/* render products */}</div>
}
```

### Adding Item to Cart

```typescript
import { useCart } from '@/lib/store/cart'

function AddToCartButton({ product, variant }) {
  const addToCart = useCart(state => state.addItem)

  const handleClick = () => {
    addToCart({
      productId: product.uid,
      variantCode: variant.ebsItemCode,
      quantity: 1,
      price: variant.price,
      productName: product.productName,
    })
    // Toast notification shows automatically via Sonner
  }

  return <button onClick={handleClick}>Add to Cart</button>
}
```

### Formatting Prices

```typescript
import { formatPrice, getDiscountPercentage } from "@/lib/utils/price";

const displayPrice = formatPrice(125000); // "৳ 1,25,000"
const discount = getDiscountPercentage(100000, 80000); // "20%"
```

---

## 🧪 Testing & Quality

### Code Quality

- **TypeScript strict mode** - Catches type errors at compile time
- **ESLint** - Code style and best practices
- **No `any` types** - Full type coverage

### Error Handling

- **GraphQL errors** - Handled in client with detailed messages
- **Network errors** - Retry UI, fallback states
- **Component crashes** - ErrorBoundary catches and displays graceful UI
- **Toast notifications** - User feedback for all actions

---

## 📖 API Reference

### executeQuery()

```typescript
const response = await executeQuery<T>(
  query: string,
  variables?: Record<string, unknown>,
  options?: { skipCache?: boolean }
)
```

Executes a GraphQL query with optional caching.

**Example:**

```typescript
const { data, errors } = await executeQuery(GET_PRODUCT_DETAILS, { uid: "123" });
```

### useCart()

```typescript
const { items, addItem, removeItem, updateQuantity, clearCart, itemCount, total } = useCart();
```

Returns cart state and actions.

**Example:**

```typescript
const itemCount = useCart((state) => state.itemCount());
```

### formatPrice()

```typescript
const formatted = formatPrice(amount: number): string
```

Formats number as BDT currency with Indian numbering system.

**Example:**

```typescript
formatPrice(125000); // "৳ 1,25,000"
```

---

## 🚧 Future Enhancements

- [ ] User authentication & accounts
- [ ] Wishlist / Favorites
- [ ] Product reviews & ratings
- [ ] Order tracking
- [ ] Newsletter signup
- [ ] Admin dashboard

---

## 👨‍💻 Development Notes

### Key Decisions

1. **Custom GraphQL Client** - Chose educational approach over Apollo/urql
2. **Client-side Filtering** - Simpler UX, teaches data transformation
3. **Zustand over Redux** - Minimal boilerplate, built-in persistence
4. **Tailwind CSS** - Rapid design system, mobile-first utilities
5. **Next.js 15 App Router** - Latest framework with server components

---

## 🤝 Support

For questions or issues, refer to the inline code comments and JSDoc documentation throughout the codebase.

**Happy coding!** ✨
