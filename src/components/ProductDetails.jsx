
import { ArrowLeft, Star } from "lucide-react"
import { useProduct } from "../hooks/useProduct"
import ProductDetailsSkeleton from "./ProductDetailsSkeleton"

function ProductDetails({ id, onBack }) {
  const { data, status } = useProduct(id)

  if (status === "loading") {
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

  if (status === "error") {
    return (
      <section className="mt-8 rounded-xl bg-slate-800 p-8">
        <p className="text-red-400">
          Unable to load product details. Please try again.
        </p>

        <button
          onClick={onBack}
          className="mt-5 flex items-center gap-2 text-cyan-400"
        >
          <ArrowLeft size={18} />
          Back to products
        </button>
      </section>
    )
  }

  if (!data) return null

  return (
    <section className="mt-8">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-cyan-400 hover:text-cyan-300"
      >
        <ArrowLeft size={18} />
        Back to products
      </button>

      <div className="grid gap-8 rounded-xl bg-slate-800 p-6 md:grid-cols-2">
        <img
          src={data.thumbnail}
          alt={data.title}
          className="h-80 w-full rounded-xl bg-white object-contain"
        />

        <div className="flex flex-col justify-center">
          <p className="text-sm uppercase text-cyan-400">
            {data.category}
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            {data.title}
          </h2>

          <p className="mt-4 text-2xl font-bold text-cyan-400">
            ${data.price}
          </p>

          <div className="mt-4 flex items-center gap-2 text-yellow-400">
            <Star size={18} />
            <span>{data.rating} / 5</span>
          </div>

          <p className="mt-6 leading-7 text-slate-300">
            {data.description}
          </p>

          <p className="mt-5 text-sm text-slate-400">
            Brand: {data.brand || "Not specified"}
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Stock: {data.stock ?? "Not specified"}
          </p>
        </div>
      </div>
    </section>
  )
}

export default ProductDetails
