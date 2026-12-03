
import { ArrowLeft, Star } from "lucide-react"
import { useQuery } from "@tanstack/react-query"

import { useProduct } from "../hooks/useProduct"
import { fetchProductsByCategory } from "../api/products"

import ProductDetailsSkeleton from "./ProductDetailsSkeleton"

function ProductDetails({ id, onBack }) {
  console.log("Selected product ID:", id)

  const {
    data: product,
    isPending,
    isError,
    error,
    refetch,
  } = useProduct(id)

  // Dependent Query
  const {
    data: moreProducts,
    isPending: moreProductsPending,
    isError: moreProductsError,
  } = useQuery({
    queryKey: ["products", "category", product?.category],

    queryFn: ({ signal }) =>
      fetchProductsByCategory(product.category, {
        limit: 4,
        skip: 0,
        signal,
      }),

    enabled: Boolean(product?.category),
  })

  // Loading state
  if (isPending) {
    return (
      <section className="mt-8">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-cyan-400 hover:text-cyan-300"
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
          onClick={refetch}
          className="mt-5 rounded-lg bg-cyan-500 px-4 py-2 text-slate-950"
        >
          Try Again
        </button>

        <button
          onClick={onBack}
          className="ml-4 mt-5 text-cyan-400"
        >
          Back to products
        </button>
      </section>
    )
  }

  if (!product) return null

  return (
    <section className="mt-8">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-cyan-400 hover:text-cyan-300"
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
