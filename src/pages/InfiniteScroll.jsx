
import { useEffect, useRef, useState } from "react"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useInView } from "react-intersection-observer"

import { fetchProducts } from "../api/products"
import ProductDetails from "../components/ProductDetails"

const LIMIT = 12

function InfiniteScroll() {
  const [selectedProductId, setSelectedProductId] = useState(null)
  const [announcement, setAnnouncement] = useState("")

  const previousCount = useRef(0)

  // Detect when the user reaches near the bottom
  const { ref, inView } = useInView({
    rootMargin: "200px 0px",
  })

  const {
    data,
    isPending,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["products", "infinite-scroll"],

    initialPageParam: 0,

    queryFn: ({ pageParam, signal }) =>
      fetchProducts({
        limit: LIMIT,
        skip: pageParam,
        signal,
      }),

    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + lastPage.limit

      if (nextSkip < lastPage.total) {
        return nextSkip
      }

      return undefined
    },
  })

  // Load another page automatically when the sentinel is visible
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage])

  // Combine products from all loaded pages
  const products =
    data?.pages.flatMap((page) => page.products) ?? []

  const totalProducts = data?.pages[0]?.total ?? 0
  const loadedProducts = products.length

  // Announce newly loaded products for screen readers
  useEffect(() => {
    if (loadedProducts > previousCount.current) {
      const newProducts = loadedProducts - previousCount.current

      setAnnouncement(
        `${newProducts} new products loaded. ${loadedProducts} of ${totalProducts} products loaded.`
      )

      previousCount.current = loadedProducts
    }
  }, [loadedProducts, totalProducts])

  // Show product details
  if (selectedProductId !== null) {
    return (
      <ProductDetails
        id={selectedProductId}
        onBack={() => setSelectedProductId(null)}
      />
    )
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
          Week 9 · Day 4
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
          Infinite Scroll
        </h1>

        <p className="mt-3 text-slate-400">
          Scroll down to automatically load more products.
        </p>
      </div>

      {/* Products counter */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p
          className="text-sm text-slate-300"
          role="status"
          aria-live="polite"
        >
          Loaded {loadedProducts} of {totalProducts} products
        </p>

        <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400">
          {loadedProducts} / {totalProducts}
        </span>
      </div>

      {/* Screen reader announcement */}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Initial loading */}
      {isPending && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: LIMIT }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse overflow-hidden rounded-xl border border-slate-800 bg-slate-900"
            >
              <div className="h-48 bg-slate-800" />

              <div className="space-y-3 p-4">
                <div className="h-4 w-3/4 rounded bg-slate-800" />
                <div className="h-4 w-1/3 rounded bg-slate-800" />
                <div className="h-8 w-1/2 rounded bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Initial error */}
      {isError && !data && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <h2 className="font-bold text-red-400">
            Failed to load products
          </h2>

          <p className="mt-2 text-sm text-slate-300">
            {error.message}
          </p>

          <button
            onClick={() => fetchNextPage()}
            className="mt-4 rounded-lg bg-cyan-400 px-5 py-2 font-semibold text-slate-950"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Products grid */}
      {data && (
        <>
          {isError && (
            <p className="mb-4 text-center text-sm text-red-400">
              Could not load more products. Use the button below to retry.
            </p>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <article
                key={product.id}
                className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900 transition hover:-translate-y-1 hover:border-cyan-500/50"
              >
                <div className="flex h-48 items-center justify-center bg-white p-4">
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                </div>

                <div className="p-4">
                  <p className="text-xs capitalize text-cyan-400">
                    {product.category}
                  </p>

                  <h2 className="mt-2 min-h-12 font-semibold text-white">
                    {product.title}
                  </h2>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-lg font-bold text-white">
                      ${product.price?.toFixed(2)}
                    </span>

                    <span className="text-sm text-amber-400">
                      ★ {product.rating}
                    </span>
                  </div>

                  <button
                    onClick={() => setSelectedProductId(product.id)}
                    className="mt-4 w-full rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-300"
                  >
                    View Details
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Sentinel: automatically triggers the next page */}
          {hasNextPage && (
            <div
              ref={ref}
              className="flex min-h-16 items-center justify-center py-6"
              aria-hidden="true"
            >
              {isFetchingNextPage && (
                <span className="text-sm text-cyan-400">
                  Loading more products...
                </span>
              )}
            </div>
          )}

          {/* Keyboard-friendly fallback button */}
          <div className="mt-4 flex justify-center">
            {hasNextPage ? (
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="rounded-lg bg-cyan-400 px-8 py-3 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isFetchingNextPage
                  ? "Loading more..."
                  : "Load More"}
              </button>
            ) : (
              <p className="text-sm font-medium text-slate-400">
                You have reached the end of the products.
              </p>
            )}
          </div>
        </>
      )}
    </main>
  )
}

export default InfiniteScroll
