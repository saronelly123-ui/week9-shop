
import ProductCardSkeleton from "./ProductCardSkeleton"

function ProductGridSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
      aria-label="Loading products"
      role="status"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}

      <span className="sr-only">Loading products...</span>
    </div>
  )
}

export default ProductGridSkeleton
