
import { useEffect, useState } from "react"
import axios from "axios"
import { ErrorBoundary } from "react-error-boundary"

import {
  fetchCategories,
  createProduct,
  deleteProduct,
} from "../api/products"

import { useProducts } from "../hooks/useProducts"
import { useDelayedFlag } from "../hooks/useDelayedFlag"

import ProductGridSkeleton from "../components/ProductGridSkeleton"
import ProductDetails from "../components/ProductDetails"
import ErrorState from "../components/ErrorState"
import EmptyState from "../components/EmptyState"
import EmptyStateExamples from "../components/EmptyStateExamples"
import ReviewsWidget from "../components/ReviewsWidget"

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
  const [selectedProductId, setSelectedProductId] = useState(null)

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

  // Fetch products
  const {
    data,
    status,
    refetch,
  } = useProducts({
    category,
    limit,
    skip,
  })

  // Delayed loading indicator
  const showLoadingIndicator = useDelayedFlag(
    status === "loading",
    300
  )

  // Local products state for mutations
  const [visibleProducts, setVisibleProducts] = useState([])

  useEffect(() => {
    setVisibleProducts(data?.products || [])
  }, [data])

  // Categories state
  const [categories, setCategories] = useState([])
  const [categoriesStatus, setCategoriesStatus] = useState("loading")

  // Add product form state
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [adding, setAdding] = useState(false)
  const [mutationMessage, setMutationMessage] = useState("")
  const [mutationError, setMutationError] = useState("")

  // Delete state
  const [deletingId, setDeletingId] = useState(null)

  // Fetch categories independently
  useEffect(() => {
    const controller = new AbortController()

    async function loadCategories() {
      try {
        const result = await fetchCategories({
          signal: controller.signal,
        })

        setCategories(result)
        setCategoriesStatus("success")
      } catch (error) {
        if (
          axios.isCancel(error) ||
          error.code === "ERR_CANCELED"
        ) {
          return
        }

        setCategoriesStatus("error")
      }
    }

    loadCategories()

    return () => controller.abort()
  }, [])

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

  // POST: Add product
  async function handleAddProduct(event) {
    event.preventDefault()

    setAdding(true)
    setMutationMessage("")
    setMutationError("")

    try {
      const newProduct = await createProduct({
        title,
        price: Number(price),
      })

      setVisibleProducts((previous) => [
        newProduct,
        ...previous,
      ])

      setTitle("")
      setPrice("")
      setMutationMessage("Product added successfully!")
    } catch (error) {
      setMutationError(
        error.response?.data?.message ||
        "Failed to add product. Please try again."
      )
    } finally {
      setAdding(false)
    }
  }

  // DELETE: Optimistic update with rollback
  async function handleDeleteProduct(id) {
    const previousProducts = [...visibleProducts]

    setVisibleProducts((previous) =>
      previous.filter((product) => product.id !== id)
    )

    setDeletingId(id)
    setMutationMessage("")
    setMutationError("")

    try {
      await deleteProduct(id)

      setMutationMessage("Product deleted successfully!")
    } catch (error) {
      setVisibleProducts(previousProducts)

      setMutationError(
        error.response?.data?.message ||
        "Failed to delete product. Please try again."
      )
    } finally {
      setDeletingId(null)
    }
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
                disabled={adding}
                className={`rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 ${focusStyles}`}
              >
                {adding ? "Adding..." : "Add Product"}
              </button>
            </form>

            {mutationMessage && (
              <p
                className="mt-4 text-sm text-green-400"
                role="status"
                aria-live="polite"
              >
                {mutationMessage}
              </p>
            )}

            {mutationError && (
              <p
                className="mt-4 text-sm text-red-400"
                role="alert"
              >
                {mutationError}
              </p>
            )}
          </section>

          {/* Categories */}
          <section className="mb-10">
            <h2 className="mb-4 text-xl font-semibold">
              Categories
            </h2>

            {categoriesStatus === "loading" && (
              <p className="text-slate-400" role="status">
                Loading categories...
              </p>
            )}

            {categoriesStatus === "error" && (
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
          <section aria-busy={status === "loading"}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {category || "Featured"} Products
              </h2>

              <span className="text-sm text-slate-400">
                {total} products
              </span>
            </div>

            {/* First load skeleton */}
            {status === "loading" && visibleProducts.length === 0 && (
              <ProductGridSkeleton />
            )}

            {/* Delayed refreshing indicator */}
            {showLoadingIndicator && visibleProducts.length > 0 && (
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
            {status === "error" && (
              <ErrorState
                title="Unable to load products"
                message="Something went wrong while loading products. Check your connection and try again."
                onRetry={refetch}
              />
            )}

            {/* Empty state */}
            {status === "success" && visibleProducts.length === 0 && (
              <EmptyState
                title="No products found"
                message="We couldn't find any products in this category. Try selecting another category."
              />
            )}

            {/* Product grid */}
            {visibleProducts.length > 0 && status !== "error" && (
              <div
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
                aria-label="Products"
              >
                {visibleProducts.map((product) => (
                  <article
                    key={product.id}
                    className={`rounded-xl bg-slate-800 p-4 transition-opacity ${
                      status === "loading" ? "opacity-60" : "opacity-100"
                    }`}
                  >
                    <img
                      src={
                        product.thumbnail ||
                        "https://placehold.co/400x300?text=New+Product"
                      }
                      alt={product.title}
                      className="mb-4 h-44 w-full rounded-lg bg-white object-contain"
                    />

                    <h3 className="font-semibold">
                      {product.title}
                    </h3>

                    <p className="mt-2 text-cyan-400">
                      ${product.price}
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedProductId(product.id)}
                      className={`mt-4 w-full rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400 ${focusStyles}`}
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id)}
                      disabled={deletingId === product.id}
                      className={`mt-2 w-full rounded-lg bg-red-500/15 px-4 py-2 text-red-400 hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${focusStyles}`}
                    >
                      {deletingId === product.id
                        ? "Deleting..."
                        : "Delete Product"}
                    </button>
                  </article>
                ))}
              </div>
            )}

            {/* Pagination */}
            {status === "success" && totalPages > 1 && (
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
