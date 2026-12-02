
function ProductDetailsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="grid animate-pulse gap-8 rounded-xl bg-slate-800 p-6 md:grid-cols-2"
    >
      {/* Product image */}
      <div className="h-80 w-full rounded-xl bg-slate-700" />

      {/* Product information */}
      <div className="flex flex-col justify-center">
        <div className="h-7 w-3/4 rounded bg-slate-700" />

        <div className="mt-5 h-5 w-1/3 rounded bg-slate-700" />

        <div className="mt-8 h-4 w-full rounded bg-slate-700" />
        <div className="mt-3 h-4 w-5/6 rounded bg-slate-700" />
        <div className="mt-3 h-4 w-2/3 rounded bg-slate-700" />

        <div className="mt-8 h-12 w-40 rounded-lg bg-slate-700" />
      </div>
    </section>
  )
}

export default ProductDetailsSkeleton
