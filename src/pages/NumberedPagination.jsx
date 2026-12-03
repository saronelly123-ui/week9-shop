
import { useEffect, useState } from "react"
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"

import { fetchProducts } from "../api/products"
import Pagination from "../components/Pagination"
import ProductDetails from "../components/ProductDetails"

const LIMIT = 12

function NumberedPagination() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()

  // Store the selected product ID
  const [selectedProductId, setSelectedProductId] = useState(null)

  const pageFromUrl = Number(searchParams.get("page"))

  const currentPage =
    Number.isInteger(pageFromUrl) && pageFromUrl > 0
      ? pageFromUrl
      : 1

  const skip = (currentPage - 1) * LIMIT

  // Fetch products for the selected page
  const {
    data,
    isPending,
    isError,
    error,
    isFetching,
    isPlaceholderData,
  } = useQuery({
    queryKey: ["products", "numbered", currentPage, LIMIT],

    queryFn: ({ signal }) =>
      fetchProducts({
        limit: LIMIT,
        skip,
        signal,
      }),

    placeholderData: keepPreviousData,
  })

  const totalProducts = data?.total ?? 0
  const totalPages = Math.ceil(totalProducts / LIMIT)

  // Scroll to the top whenever the page changes
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }, [currentPage])

  // Prefetch the next page
  useEffect(() => {
    if (!data || isPlaceholderData) return

    const nextPage = currentPage + 1

    if (nextPage <= totalPages) {
      queryClient.prefetchQuery({
        queryKey: ["products", "numbered", nextPage, LIMIT],

        queryFn: ({ signal }) =>
          fetchProducts({
            limit: LIMIT,
            skip: (nextPage - 1) * LIMIT,
            signal,
          }),
      })
    }
  }, [
    data,
    currentPage,
    totalPages,
    isPlaceholderData,
    queryClient,
  ])

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages) return

    setSearchParams({ page: String(nextPage) })
    setSelectedProductId(null)
  }

  // Show product details when a product is selected
  if (selectedProductId !== null) {
    return (
      <ProductDetails
        id={selectedProductId}
        onBack={() => setSelectedProductId(null)}
      />
    )
  }

  const firstItem =
    totalProducts > 0 ? skip + 1 : 0

  const lastItem = Math.min(
    currentPage * LIMIT,
    totalProducts
  )

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
          Week 9 · Day 4
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
          Numbered Pagination
        </h1>

        <p className="mt-3 text-slate-400">
          Browse products using numbered pages.
          Each page displays 12 products.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-300" aria-live="polite">
          Showing {firstItem}–{lastItem} of {totalProducts} products
        </p>

        {isFetching && (
          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400">
            Refreshing products...
          </span>
        )}
      </div>

      {isPending ? (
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
      ) : isError && !data ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <h2 className="font-bold text-red-400">
            Failed to load products
          </h2>

          <p className="mt-2 text-sm text-slate-300">
            {error.message}
          </p>
        </div>
      ) : (
        <>
          {isError && (
            <p className="mb-4 text-sm text-red-400">
              Could not load the selected page. Please try again.
            </p>
          )}

          <div
            className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
              isPlaceholderData ? "opacity-60" : ""
            }`}
          >
            {data?.products?.map((product) => (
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

                  {/* View Details Button */}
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

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </main>
  )
}

export default NumberedPagination
