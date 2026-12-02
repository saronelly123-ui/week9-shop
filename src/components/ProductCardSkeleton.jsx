
function ProductCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="rounded-xl bg-slate-800 p-4"
    >
      {/* Product image placeholder */}
      <div className="mb-4 h-44 w-full animate-pulse rounded-lg bg-slate-700" />

      {/* Product title placeholder */}
      <div className="h-5 w-3/4 animate-pulse rounded bg-slate-700" />

      {/* Product price placeholder */}
      <div className="mt-3 h-5 w-1/3 animate-pulse rounded bg-slate-700" />

      {/* Delete button placeholder */}
      <div className="mt-4 h-10 w-full animate-pulse rounded-lg bg-slate-700" />
    </article>
  )
}

export default ProductCardSkeleton
