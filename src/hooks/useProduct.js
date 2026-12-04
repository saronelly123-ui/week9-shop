
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { productDetailOptions } from "../queries/productQueries"

function findProductInCache(data, productId) {
  // Home, Numbered Pagination, Load More
  if (data?.products) {
    const found = data.products.find(
      (product) => product.id === productId
    )

    if (found) return found
  }

  // Infinite Scroll
  if (data?.pages) {
    for (const page of data.pages) {
      const found = page?.products?.find(
        (product) => product.id === productId
      )

      if (found) return found
    }
  }

  return undefined
}

export function useProduct(id) {
  const queryClient = useQueryClient()
  const productId = Number(id)

  return useQuery({
    ...productDetailOptions(id),

    enabled: Boolean(id),

    // Seed product details from existing products cache
    initialData: () => {
      const queries = queryClient.getQueriesData({
        queryKey: ["products"],
      })

      for (const [, data] of queries) {
        const foundProduct = findProductInCache(
          data,
          productId
        )

        if (foundProduct) {
          return foundProduct
        }
      }

      return undefined
    },

    // Preserve the timestamp of the source cache
    initialDataUpdatedAt: () => {
      const queries = queryClient.getQueriesData({
        queryKey: ["products"],
      })

      for (const [queryKey, data] of queries) {
        const foundProduct = findProductInCache(
          data,
          productId
        )

        if (foundProduct) {
          return queryClient.getQueryState(queryKey)?.dataUpdatedAt
        }
      }

      return undefined
    },
  })
}
