/**
 * Custom GraphQL Client - Educational Implementation
 * 
 * This is a simple, educational GraphQL client built from scratch using fetch.
 * It shows exactly how GraphQL works under the hood.
 * 
 * How it works:
 * 1. Takes a GraphQL query string + variables
 * 2. Sends POST request with JSON payload
 * 3. Parses response, checks for errors
 * 4. Returns typed data or throws error
 * 
 * Why build custom?
 * - Beginners understand HTTP + GraphQL structure
 * - No black-box magic from libraries
 * - Full control over caching + error handling
 * - Lightweight (no extra dependencies)
 */

import type { GraphQLResponse, GraphQLError } from './types'

// Get API endpoint from environment
const GRAPHQL_ENDPOINT = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || 
  'https://devapi.waltonplaza.com.bd/graphql'

// Simple in-memory cache (Map) for demonstration
// In production, you'd use Redis or similar
const queryCache = new Map<string, { data: unknown; timestamp: number }>()
const CACHE_DURATION_MS = 5 * 60 * 1000 // 5 minutes

/**
 * Main GraphQL execution function
 * 
 * @example
 * const response = await executeQuery(GET_PRODUCTS_QUERY, { limit: 20, offset: 0 })
 * console.log(response.data.products) // Products array
 */
export async function executeQuery<T = unknown>(
  query: string,
  variables?: Record<string, unknown>,
  options?: { skipCache?: boolean }
): Promise<GraphQLResponse<T>> {
  // Step 1: Check cache
  const cacheKey = getCacheKey(query, variables)
  if (!options?.skipCache) {
    const cached = queryCache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION_MS) {
      console.log('[GraphQL Cache Hit]', cacheKey)
      return { data: cached.data as T }
    }
  }

  try {
    // Step 2: Build the request payload
    // GraphQL expects: { query: string, variables?: object }
    const payload = {
      query,
      ...(variables && { variables }),
    }

    // Step 3: Send POST request to GraphQL endpoint
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    // Step 4: Handle HTTP errors
    if (!response.ok) {
      throw new Error(
        `HTTP Error: ${response.status} ${response.statusText}`
      )
    }

    // Step 5: Parse JSON response
    const result = (await response.json()) as GraphQLResponse<T>

    // Step 6: Check for GraphQL errors (different from HTTP errors)
    // GraphQL returns 200 OK even with errors (errors in response body)
    if (result.errors && result.errors.length > 0) {
      console.error('[GraphQL Error]', result.errors)
      throw new GraphQLClientError(
        result.errors[0]?.message || 'Unknown GraphQL error',
        result.errors
      )
    }

    // Step 7: Cache successful response
    if (result.data) {
      queryCache.set(cacheKey, {
        data: result.data,
        timestamp: Date.now(),
      })
    }

    return result
  } catch (error) {
    // Log and re-throw with context
    console.error('[GraphQL Client Error]', {
      endpoint: GRAPHQL_ENDPOINT,
      query: query.substring(0, 100),
      error: error instanceof Error ? error.message : String(error),
    })
    throw error
  }
}

/**
 * Mutation execution (same as query, semantically different)
 * Use this for write operations (addToCart, checkout, etc)
 */
export async function executeMutation<T = unknown>(
  mutation: string,
  variables?: Record<string, unknown>
): Promise<GraphQLResponse<T>> {
  // Mutations bypass cache (always fresh)
  return executeQuery<T>(mutation, variables, { skipCache: true })
}

/**
 * Generate cache key from query + variables
 * This is a simple approach (in production, use query hash)
 */
function getCacheKey(query: string, variables?: Record<string, unknown>): string {
  const queryStr = query.substring(0, 100) // First 100 chars
  const varsStr = variables ? JSON.stringify(variables) : ''
  return `${queryStr}:${varsStr}`
}

/**
 * Clear the entire cache
 * Useful after mutations or manual refresh
 */
export function clearCache(): void {
  queryCache.clear()
  console.log('[GraphQL Cache Cleared]')
}

/**
 * Custom Error Class
 * Makes it easy to distinguish GraphQL errors from network errors
 */
export class GraphQLClientError extends Error {
  constructor(
    message: string,
    public errors: GraphQLError[]
  ) {
    super(message)
    this.name = 'GraphQLClientError'
  }
}

/**
 * Type-safe query execution helper
 * Reduces repetition in components
 * 
 * @example
 * const { data, error } = await query<ProductsResponse>(GET_PRODUCTS)
 */
export async function query<T>(
  queryString: string,
  variables?: Record<string, unknown>
) {
  try {
    const result = await executeQuery<T>(queryString, variables)
    return { data: result.data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}
