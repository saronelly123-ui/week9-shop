
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "../queries/queryKeys"

const favoritesKey = ["favorites"]

// Update a product inside normal and infinite query data
function updateProductInData(data, productId, isFavorite) {
  if (!data) return data

  // Normal product list
  if (Array.isArray(data.products)) {
    return {
      ...data,
      products: data.products.map((item) =>
        item.id === productId
          ? { ...item, isFavorite }
          : item
      ),
    }
  }

  // Infinite query data
  if (Array.isArray(data.pages)) {
    return {
      ...data,
      pages: data.pages.map((page) =>
        updateProductInData(page, productId, isFavorite)
      ),
    }
  }

  return data
}

export function useFavoriteMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    // Favorites are local to this demo application
    mutationFn: async () => {
      if (!navigator.onLine) {
        throw new Error(
          "You are offline. Please check your connection."
        )
      }

      return true
    },

    onMutate: async (product) => {
      await Promise.all([
        queryClient.cancelQueries({
          queryKey: favoritesKey,
        }),
        queryClient.cancelQueries({
          queryKey: queryKeys.products.all,
        }),
      ])

      const previousFavorites =
        queryClient.getQueryData(favoritesKey) || []

      const previousProductQueries =
        queryClient.getQueriesData({
          queryKey: queryKeys.products.all,
        })

      const previousDetail = queryClient.getQueryData(
        queryKeys.products.detail(product.id)
      )

      const alreadyFavorite = previousFavorites.some(
        (item) => item.id === product.id
      )

      const updatedFavorites = alreadyFavorite
        ? previousFavorites.filter(
            (item) => item.id !== product.id
          )
        : [...previousFavorites, product]

      const isFavorite = !alreadyFavorite

      // Optimistically update favorites
      queryClient.setQueryData(
        favoritesKey,
        updatedFavorites
      )

      // Optimistically update all product lists
      queryClient.setQueriesData(
        { queryKey: queryKeys.products.all },
        (oldData) =>
          updateProductInData(
            oldData,
            product.id,
            isFavorite
          )
      )

      // Optimistically update product details
      queryClient.setQueryData(
        queryKeys.products.detail(product.id),
        (oldData) =>
          oldData
            ? { ...oldData, isFavorite }
            : oldData
      )

      return {
        previousFavorites,
        previousProductQueries,
        previousDetail,
        updatedFavorites,
      }
    },

    onSuccess: (_, product, context) => {
      // Save successful change in localStorage
      localStorage.setItem(
        "favorite-products",
        JSON.stringify(context.updatedFavorites)
      )
    },

    onError: (error, product, context) => {
      // Roll back favorites
      queryClient.setQueryData(
        favoritesKey,
        context?.previousFavorites || []
      )

      // Roll back product list caches
      context?.previousProductQueries?.forEach(
        ([queryKey, previousData]) => {
          queryClient.setQueryData(queryKey, previousData)
        }
      )

      // Roll back product detail cache
      if (context?.previousDetail) {
        queryClient.setQueryData(
          queryKeys.products.detail(product.id),
          context.previousDetail
        )
      }

      // Restore localStorage
      localStorage.setItem(
        "favorite-products",
        JSON.stringify(context?.previousFavorites || [])
      )

      console.error("Favorite update failed:", error)
    },

    onSettled: () => {
      // Reconcile cached data after success or failure
      queryClient.invalidateQueries({
        queryKey: favoritesKey,
      })

      queryClient.invalidateQueries({
        queryKey: queryKeys.products.all,
      })
    },
  })
}
