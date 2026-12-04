
import { infiniteQueryOptions } from "@tanstack/react-query"

import { fetchProducts } from "../api/products"
import { queryKeys } from "./queryKeys"

const LIMIT = 12

// Load More products
export function loadMoreProductsOptions() {
  return infiniteQueryOptions({
    queryKey: queryKeys.products.loadMore(),

    initialPageParam: 0,

    queryFn: ({ pageParam, signal }) =>
      fetchProducts({
        limit: LIMIT,
        skip: pageParam,
        signal,
      }),

    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + lastPage.limit

      return nextSkip < lastPage.total
        ? nextSkip
        : undefined
    },

    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  })
}

// Infinite Scroll products
export function infiniteScrollProductsOptions() {
  return infiniteQueryOptions({
    queryKey: queryKeys.products.infiniteScroll(),

    initialPageParam: 0,

    queryFn: ({ pageParam, signal }) =>
      fetchProducts({
        limit: LIMIT,
        skip: pageParam,
        signal,
      }),

    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + lastPage.limit

      return nextSkip < lastPage.total
        ? nextSkip
        : undefined
    },

    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  })
}
