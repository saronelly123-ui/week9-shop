
import { useEffect, useState } from "react"
import { ErrorBoundary } from "react-error-boundary"
import { Heart } from "lucide-react"

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  createProduct,
  deleteProduct,
} from "../api/products"

import { useProducts } from "../hooks/useProducts"
import { useDelayedFlag } from "../hooks/useDelayedFlag"

import { categoriesOptions } from "../queries/categoryQueries"
import { queryKeys } from "../queries/queryKeys"

import ProductGridSkeleton from "../components/ProductGridSkeleton"
import ProductDetails from "../components/ProductDetails"
import ErrorState from "../components/ErrorState"
import EmptyState from "../components/EmptyState"
import EmptyStateExamples from "../components/EmptyStateExamples"
import ReviewsWidget from "../components/ReviewsWidget"
import OrderStatusWidget from "../components/OrderStatusWidget"

// Shared keyboard focus styles
const focusStyles =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"

const inputFocusStyles =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"

// Fallback shown when ReviewsWidget crashes
function ReviewsFallback({ resetErrorBoundary }) {
  return (
    <div
      className="mt-8 rounded-xl border border-red-500/20 bg-slate-800 p-6"
      role="alert"
    >
      <h2 className="text-lg font-bold text-red-400">
        Reviews are temporarily unavailable
      </h2>

      <p className="mt-2 text-sm text-slate-400">
        Something went wrong while loading customer reviews.
      </p>

      <button
        type="button"
        onClick={resetErrorBoundary}
        className={`mt-4 rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400 ${focusStyles}`}
      >
        Try Again
      </button>
    </div>
  )
}

function HomePage() {
  const queryClient = useQueryClient()

  const [selectedProductId, setSelectedProductId] = useState(null)

  const [mutationMessage, setMutationMessage] = useState("")

  // Favorites query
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

  // Read initial values from URL
  const [category, setCategory] = useState(
    () =>
      new URLSearchParams(window.location.search).get("category") || ""
  )

  const [page, setPage] = useState(
    () =>
      Number(new URLSearchParams(window.location.search).get("page")) || 1
  )

  const limit = 8
  const skip = (page - 1) * limit

  // React Query: fetch products
  const {
    data,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useProducts({
    category,
    limit,
    skip,
  })

  const products = data?.products || []

  // Delayed refreshing indicator
  const showLoadingIndicator = useDelayedFlag(
    isFetching && !isPending,
    300
  )

  // Categories query
  const {
    data: categories = [],
    isPending: categoriesPending,
    isError: categoriesError,
  } = useQuery(categoriesOptions())

  // Add product form state
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")

  // Optimistic favorite mutation
  const favoriteMutation = useMutation({
    mutationFn: async (product) => {
      if (!navigator.onLine) {
        throw new Error(
          "You are offline. Please check your connection."
        )
      }

      const currentFavorites =
        queryClient.getQueryData(["favorites"]) || []

      const isFavorite = currentFavorites.some(
        (item) => item.id === product.id
      )

      const updatedFavorites = isFavorite
        ? currentFavorites.filter(
            (item) => item.id !== product.id
          )
        : [...currentFavorites, product]

      // Save favorites in localStorage
      localStorage.setItem(
        "favorite-products",
        JSON.stringify(updatedFavorites)
      )

      return updatedFavorites
    },

    onMutate: async (product) => {
      await queryClient.cancelQueries({
        queryKey: ["favorites"],
      })

      const previousFavorites =
        queryClient.getQueryData(["favorites"]) || []

      const isFavorite = previousFavorites.some(
        (item) => item.id === product.id
      )

      // Optimistic update
      queryClient.setQueryData(
        ["favorites"],
        isFavorite
          ? previousFavorites.filter(
              (item) => item.id !== product.id
            )
          : [...previousFavorites, product]
      )

      return { previousFavorites }
    },

    onError: (error, product, context) => {
      // Rollback if mutation fails
      queryClient.setQueryData(
        ["favorites"],
        context?.previousFavorites || []
      )

      setMutationMessage(error.message)
    },

    onSuccess: () => {
      setMutationMessage("")
    },
  })

  // Toggle favorite
  function handleToggleFavorite(product) {
    setMutationMessage("")
    favoriteMutation.mutate(product)
  }

  // Add product mutation
  const addProductMutation = useMutation({
    mutationFn: (newProduct) => createProduct(newProduct),

    onSuccess: (newProduct) => {
      const queryKey = queryKeys.products.list({
        category,
        query: "",
        limit,
        skip,
      })

      queryClient.setQueryData(queryKey, (oldData) => {
        if (!oldData) return oldData

        return {
          ...oldData,
          products: [newProduct, ...oldData.products],
          total: oldData.total + 1,
        }
      })

      setTitle("")
      setPrice("")
      setMutationMessage("Product added successfully!")
    },
  })

  // Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: (id) => deleteProduct(id),

    onSuccess: () => {
      setMutationMessage("Product deleted successfully!")

      queryClient.invalidateQueries({
        queryKey: queryKeys.products.all,
      })
    },
  })

  // Sync category and page with URL
  useEffect(() => {
    const url = new URL(window.location.href)

    if (category) {
      url.searchParams.set("category", category)
    } else {
      url.searchParams.delete("category")
    }

    if (page > 1) {
      url.searchParams.set("page", page)
    } else {
      url.searchParams.delete("page")
    }

    window.history.replaceState(null, "", url)
  }, [category, page])

  // Handle category selection
  function handleCategoryChange(value) {
    setCategory(value)
    setPage(1)
    setSelectedProductId(null)
  }

  // Add product handler
  function handleAddProduct(event) {
    event.preventDefault()

    setMutationMessage("")

    addProductMutation.mutate({
      title,
      price: Number(price),
    })
  }

  // Delete product handler
  function handleDeleteProduct(id) {
    setMutationMessage("")
    deleteProductMutation.mutate(id)
  }

  const total = data?.total || 0
  const totalPages = Math.ceil(total / limit)

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white sm:p-8">
      <h1 className="text-3xl font-bold text-cyan-400">
        Week 9 Mini Shop
      </h1>

      <p className="mb-8 mt-2 text-slate-400">
        Discover our products
      </p>

      {/* Product Details */}
      {selectedProductId !== null ? (
        <ProductDetails
          id={selectedProductId}
          onBack={() => setSelectedProductId(null)}
        />
      ) : (
        <>
          {/* Order Status Polling Widget */}
          <div className="mb-10">
            <OrderStatusWidget />
          </div>

          {/* Add Product Form */}
          <section className="mb-10 rounded-xl bg-slate-800 p-6">
            <h2 className="mb-5 text-xl font-semibold">
              Add New Product
            </h2>

            <form
              onSubmit={handleAddProduct}
              className="grid gap-4 sm:grid-cols-3"
            >
              <input
                type="text"
                placeholder="Product name"
                aria-label="Product name"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
                className={`rounded-lg bg-slate-900 px-4 py-3 outline-none ${inputFocusStyles}`}
              />

              <input
                type="number"
                placeholder="Product price"
                aria-label="Product price"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                min="0.01"
                step="0.01"
                required
                className={`rounded-lg bg-slate-900 px-4 py-3 outline-none ${inputFocusStyles}`}
              />

              <button
                type="submit"
                disabled={addProductMutation.isPending}
                className={`rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 ${focusStyles}`}
              >
                {addProductMutation.isPending
                  ? "Adding..."
                  : "Add Product"}
              </button>
            </form>

            {/* Mutation success */}
            {mutationMessage && (
              <p
                className="mt-4 text-sm text-green-400"
                role="status"
                aria-live="polite"
              >
                {mutationMessage}
              </p>
            )}

            {/* Mutation errors */}
            {addProductMutation.isError && (
              <p className="mt-4 text-sm text-red-400" role="alert">
                {addProductMutation.error?.response?.data?.message ||
                  "Failed to add product. Please try again."}
              </p>
            )}

            {deleteProductMutation.isError && (
              <p className="mt-4 text-sm text-red-400" role="alert">
                {deleteProductMutation.error?.response?.data?.message ||
                  "Failed to delete product. Please try again."}
              </p>
            )}
          </section>

          {/* Categories */}
          <section className="mb-10">
            <h2 className="mb-4 text-xl font-semibold">
              Categories
            </h2>

            {categoriesPending && (
              <p className="text-slate-400" role="status">
                Loading categories...
              </p>
            )}

            {categoriesError && (
              <p className="text-red-400" role="alert">
                Failed to load categories.
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                aria-pressed={category === ""}
                onClick={() => handleCategoryChange("")}
                className={`rounded-full px-4 py-2 transition ${focusStyles} ${
                  category === ""
                    ? "bg-cyan-500 text-slate-950"
                    : "bg-slate-800 hover:bg-slate-700"
                }`}
              >
                All
              </button>

              {categories.map((item) => (
                <button
                  type="button"
                  key={item}
                  aria-pressed={category === item}
                  onClick={() => handleCategoryChange(item)}
                  className={`rounded-full px-4 py-2 transition ${focusStyles} ${
                    category === item
                      ? "bg-cyan-500 text-slate-950"
                      : "bg-slate-800 hover:bg-slate-700"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          {/* Products */}
          <section aria-busy={isPending || isFetching}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {category || "Featured"} Products
              </h2>

              <span className="text-sm text-slate-400">
                {total} products
              </span>
            </div>

            {/* Favorites count */}
            <p className="mb-4 text-sm text-slate-400">
              <Heart
                size={16}
                className="mr-1 inline text-red-500"
                fill="currentColor"
              />
              {favorites.length} Favorite Products
            </p>

            {/* Favorite mutation error */}
            {favoriteMutation.isError && (
              <p className="mb-4 text-sm text-red-400" role="alert">
                {mutationMessage || "Failed to update favorite."}
              </p>
            )}

            {/* First load skeleton */}
            {isPending && <ProductGridSkeleton />}

            {/* Refreshing indicator */}
            {showLoadingIndicator && (
              <div
                className="mb-5 flex items-center gap-3 rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-400"
                role="status"
                aria-live="polite"
              >
                <span
                  aria-hidden="true"
                  className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent"
                />

                <span className="font-medium">
                  Updating products... Please wait.
                </span>
              </div>
            )}

            {/* Error state with retry */}
            {isError && (
              <ErrorState
                title="Unable to load products"
                message={
                  error?.message ||
                  "Something went wrong while loading products. Check your connection and try again."
                }
                onRetry={refetch}
              />
            )}

            {/* Empty state */}
            {!isPending &&
              !isError &&
              products.length === 0 && (
                <EmptyState
                  title="No products found"
                  message="We couldn't find any products in this category. Try selecting another category."
                />
              )}

            {/* Product grid */}
            {!isPending && !isError && products.length > 0 && (
              <div
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
                aria-label="Products"
              >
                {products.map((product) => {
                  const isFavorite = favorites.some(
                    (item) => item.id === product.id
                  )

                  return (
                    <article
                      key={product.id}
                      className={`relative rounded-xl bg-slate-800 p-4 transition-opacity ${
                        isFetching ? "opacity-60" : "opacity-100"
                      }`}
                    >
                      {/* Favorite Heart Button */}
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(product)}
                        aria-label={
                          isFavorite
                            ? `Remove ${product.title} from favorites`
                            : `Add ${product.title} to favorites`
                        }
                        aria-pressed={isFavorite}
                        className={`absolute right-7 top-7 z-10 rounded-full bg-slate-950/80 p-3 transition hover:scale-110 ${focusStyles}`}
                      >
                        <Heart
                          size={22}
                          fill={isFavorite ? "currentColor" : "none"}
                          className={
                            isFavorite
                              ? "text-red-500"
                              : "text-white"
                          }
                        />
                      </button>

                      {/* Product Image */}
                      <img
                        src={
                          product.thumbnail ||
                          "https://placehold.co/400x300?text=New+Product"
                        }
                        alt={product.title}
                        className="mb-4 h-44 w-full rounded-lg bg-white object-contain"
                      />

                      {/* Product Information */}
                      <h3 className="font-semibold">
                        {product.title}
                      </h3>

                      <p className="mt-2 text-cyan-400">
                        ${product.price}
                      </p>

                      {/* View Details */}
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedProductId(product.id)
                        }
                        className={`mt-4 w-full rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400 ${focusStyles}`}
                      >
                        View Details
                      </button>

                      {/* Delete Product */}
                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteProduct(product.id)
                        }
                        disabled={
                          deleteProductMutation.isPending &&
                          deleteProductMutation.variables === product.id
                        }
                        className={`mt-2 w-full rounded-lg bg-red-500/15 px-4 py-2 text-red-400 hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${focusStyles}`}
                      >
                        {deleteProductMutation.isPending &&
                        deleteProductMutation.variables === product.id
                          ? "Deleting..."
                          : "Delete Product"}
                      </button>
                    </article>
                  )
                })}
              </div>
            )}

            {/* Pagination */}
            {!isPending && !isError && totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-5">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className={`rounded-lg bg-slate-800 px-5 py-2 disabled:cursor-not-allowed disabled:opacity-40 ${focusStyles}`}
                >
                  Previous
                </button>

                <span aria-live="polite">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className={`rounded-lg bg-cyan-500 px-5 py-2 text-slate-950 disabled:cursor-not-allowed disabled:opacity-40 ${focusStyles}`}
                >
                  Next
                </button>
              </div>
            )}
          </section>

          {/* Empty State Examples */}
          <EmptyStateExamples />

          {/* Reviews Widget with its own Error Boundary */}
          <ErrorBoundary FallbackComponent={ReviewsFallback}>
            <ReviewsWidget />
          </ErrorBoundary>
        </>
      )}
    </main>
  )
}

export default HomePage
