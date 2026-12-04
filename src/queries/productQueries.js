
import { queryOptions } from "@tanstack/react-query"

import {
  fetchProducts,
  fetchProductsByCategory,
  searchProducts,
  fetchProduct,
} from "../api/products"

import { queryKeys } from "./queryKeys"

// Home products
export function productsListOptions({
  category = "",
  query = "",
  limit = 12,
  skip = 0,
} = {}) {
  return queryOptions({
    queryKey: queryKeys.products.list({
      category,
      query,
      limit,
      skip,
    }),

    queryFn: ({ signal }) => {
      if (query.trim()) {
        return searchProducts(query, { limit, skip, signal })
      }

      if (category) {
        return fetchProductsByCategory(category, {
          limit,
          skip,
          signal,
        })
      }

      return fetchProducts({ limit, skip, signal })
    },

    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  })
}

// Product details
export function productDetailOptions(id) {
  return queryOptions({
    queryKey: queryKeys.products.detail(id),

    queryFn: ({ signal }) => fetchProduct(id, { signal }),

    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
  })
}

// Related products
export function relatedProductsOptions(category) {
  return queryOptions({
    queryKey: queryKeys.products.category(category),

    queryFn: ({ signal }) =>
      fetchProductsByCategory(category, {
        limit: 4,
        skip: 0,
        signal,
      }),

    enabled: Boolean(category),

    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
  })
}

// Numbered pagination
export function numberedProductsOptions(page, limit = 12) {
  const skip = (page - 1) * limit

  return queryOptions({
    queryKey: queryKeys.products.numbered(page, limit),

    queryFn: ({ signal }) =>
      fetchProducts({ limit, skip, signal }),

    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  })
}
