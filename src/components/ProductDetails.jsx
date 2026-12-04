
import { ArrowLeft, Star, Heart } from "lucide-react"
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { useProduct } from "../hooks/useProduct"
import { relatedProductsOptions } from "../queries/productQueries"

import ProductDetailsSkeleton from "./ProductDetailsSkeleton"

// Reusable focus styles
const focusStyles =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"

function ProductDetails({ id, onBack }) {
  const queryClient = useQueryClient()

  // Get saved favorites
  const { data: favorites = [] } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => {
      try {
        return JSON.parse(
          localStorage.getItem("favorite-products") || "[]"
        )
      } catch {
        return []
      }
    },
    staleTime: Infinity,
  })

  // Fetch product details
  const {
    data: product,
    isPending,
    isError,
    error,
    refetch,
  } = useProduct(id)

  // Fetch related products
  const {
    data: moreProducts,
    isPending: moreProductsPending,
    isError: moreProductsError,
  } = useQuery({
    ...relatedProductsOptions(product?.category),
    enabled: Boolean(product?.category),
  })

  // Optimistic favorite mutation
  const favoriteMutation = useMutation({
    mutationFn: async (updatedFavorites) => {
      if (!navigator.onLine) {
        throw new Error(
          "You are offline. Please check your connection."
        )
      }

      localStorage.setItem(
        "favorite-products",
        JSON.stringify(updatedFavorites)
      )

      return updatedFavorites
    },

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ["favorites"],
      })

      const previousFavorites =
        queryClient.getQueryData(["favorites"]) || []

      const alreadyFavorite = previousFavorites.some(
        (item) => item.id === product.id
      )

      const updatedFavorites = alreadyFavorite
        ? previousFavorites.filter(
            (item) => item.id !== product.id
          )
        : [...previousFavorites, product]

      // Update cache immediately
      queryClient.setQueryData(
        ["favorites"],
        updatedFavorites
      )

      return {
        previousFavorites,
        updatedFavorites,
      }
    },

    onSuccess: (updatedFavorites) => {
      queryClient.setQueryData(
        ["favorites"],
        updatedFavorites
      )
    },

    onError: (error, variables, context) => {
      const previousFavorites =
        context?.previousFavorites || []

      // Rollback cache
      queryClient.setQueryData(
        ["favorites"],
        previousFavorites
      )

      // Rollback localStorage
      localStorage.setItem(
        "favorite-products",
        JSON.stringify(previousFavorites)
      )

      console.error("Favorite update failed:", error)
    },
  })

  const isFavorite = favorites.some(
    (item) => item.id === Number(id)
  )

  // Loading state
  if (isPending) {
    return (
      <section className="mt-8">
        <button
          type="button"
          onClick={onBack}
          className={`mb-6 flex items-center gap-2 text-cyan-400 hover:text-cyan-300 ${focusStyles}`}
        >
          <ArrowLeft size={18} />
          Back to products
        </button>

        <ProductDetailsSkeleton />
      </section>
    )
  }

  // Error state
  if (isError) {
    return (
      <section className="mt-8 rounded-xl bg-slate-800 p-8">
        <p className="text-red-400">
          {error?.message || "Unable to load product details."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className={`mt-5 rounded-lg bg-cyan-500 px-4 py-2 text-slate-950 ${focusStyles}`}
        >
          Try Again
        </button>

        <button
          type="button"
          onClick={onBack}
          className={`ml-4 mt-5 text-cyan-400 ${focusStyles}`}
        >
          Back to products
        </button>
      </section>
    )
  }

  if (!product) return null

  return (
    <section className="mt-8">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className={`mb-6 flex items-center gap-2 text-cyan-400 hover:text-cyan-300 ${focusStyles}`}
      >
        <ArrowLeft size={18} />
        Back to products
      </button>

      {/* Product information */}
      <div className="grid gap-8 rounded-xl bg-slate-800 p-6 md:grid-cols-2">
        <img
          src={product.thumbnail}
          alt={product.title}
          className="h-80 w-full rounded-xl bg-white object-contain"
        />

        <div className="flex flex-col justify-center">
          <p className="text-sm uppercase text-cyan-400">
            {product.category}
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            {product.title}
          </h2>

          <p className="mt-4 text-2xl font-bold text-cyan-400">
            ${product.price}
          </p>

          <div className="mt-4 flex items-center gap-2 text-yellow-400">
            <Star size={18} />
            <span>{product.rating} / 5</span>
          </div>

          <p className="mt-6 leading-7 text-slate-300">
            {product.description}
          </p>

          <p className="mt-5 text-sm text-slate-400">
            Brand: {product.brand || "Not specified"}
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Stock: {product.stock ?? "Not specified"}
          </p>

          {/* Favorite button */}
          <button
            type="button"
            onClick={() => favoriteMutation.mutate()}
            aria-pressed={isFavorite}
            disabled={favoriteMutation.isPending}
            className={`mt-6 flex items-center justify-center gap-3 rounded-lg px-5 py-3 font-semibold transition disabled:opacity-50 ${focusStyles}`}
          >
            <Heart
              size={22}
              fill={isFavorite ? "currentColor" : "none"}
              className={
                isFavorite ? "text-red-500" : "text-white"
              }
            />

            {favoriteMutation.isPending
              ? "Updating..."
              : isFavorite
                ? "Remove from Favorites"
                : "Add to Favorites"}
          </button>

          {favoriteMutation.isError && (
            <p className="mt-3 text-sm text-red-400" role="alert">
              {favoriteMutation.error?.message ||
                "Failed to update favorite."}
            </p>
          )}
        </div>
      </div>

      {/* Related products */}
      <div className="mt-10">
        <h3 className="mb-5 text-2xl font-bold">
          More from this category
        </h3>

        {moreProductsPending && (
          <p className="text-slate-400" role="status">
            Loading related products...
          </p>
        )}

        {moreProductsError && (
          <p className="text-red-400" role="alert">
            Unable to load related products.
          </p>
        )}

        {moreProducts?.products?.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {moreProducts.products.map((item) => (
              <article
                key={item.id}
                className="rounded-xl bg-slate-800 p-4"
              >
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="h-36 w-full rounded-lg bg-white object-contain"
                />

                <h4 className="mt-3 font-semibold">
                  {item.title}
                </h4>

                <p className="mt-2 text-cyan-400">
                  ${item.price}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default ProductDetails
