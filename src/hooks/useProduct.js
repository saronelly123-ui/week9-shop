
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { productDetailOptions } from "../queries/productQueries"

export function useProduct(id) {
  const queryClient = useQueryClient()

  return useQuery({
    ...productDetailOptions(id),

    enabled: Boolean(id),

    // Seed product details from the products list cache
    initialData: () => {
      const queries = queryClient.getQueriesData({
        queryKey: ["products"],
      })

      for (const [, data] of queries) {
        const products = data?.products || []

        const foundProduct = products.find(
          (product) => product.id === Number(id)
        )

        if (foundProduct) {
          return foundProduct
        }
      }

      return undefined
    },

    // Keep the original cache timestamp
    initialDataUpdatedAt: () => {
      const queries = queryClient.getQueriesData({
        queryKey: ["products"],
      })

      for (const [queryKey, data] of queries) {
        const foundProduct = data?.products?.some(
          (product) => product.id === Number(id)
        )

        if (foundProduct) {
          return queryClient.getQueryState(queryKey)?.dataUpdatedAt
        }
      }

      return undefined
    },
  })
}
