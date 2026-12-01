
import { useEffect, useState } from "react"
import axios from "axios"
import {
  fetchCategories,
  createProduct,
  deleteProduct,
} from "../api/products"
import { useProducts } from "../hooks/useProducts"

function HomePage() {
  // Read initial values from URL
  const [category, setCategory] = useState(
    () => new URLSearchParams(window.location.search).get("category") || ""
  )

  const [page, setPage] = useState(
    () => Number(new URLSearchParams(window.location.search).get("page")) || 1
  )

  const limit = 8
  const skip = (page - 1) * limit

  // Fetch products
  const {
    data,
    status,
    error,
  } = useProducts({ category, limit, skip })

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
        ) return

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

      // Add returned product to the top
      setVisibleProducts((previous) => [
        newProduct,
        ...previous,
      ])

      setTitle("")
      setPrice("")
      setMutationMessage("Product added successfully!")
    } catch (error) {
      setMutationError(
        error.response?.data?.message || error.message
      )
    } finally {
      setAdding(false)
    }
  }

  // DELETE: Optimistic update with rollback
  async function handleDeleteProduct(id) {
    const previousProducts = [...visibleProducts]

    // Remove immediately before server responds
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
      // Restore previous products if deletion fails
      setVisibleProducts(previousProducts)

      setMutationError(
        error.response?.data?.message || error.message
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
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            className="rounded-lg bg-slate-900 px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-400"
          />

          <input
            type="number"
            placeholder="Product price"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            min="0.01"
            step="0.01"
            required
            className="rounded-lg bg-slate-900 px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-400"
          />

          <button
            type="submit"
            disabled={adding}
            className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
          >
            {adding ? "Adding..." : "Add Product"}
          </button>
        </form>

        {mutationMessage && (
          <p className="mt-4 text-sm text-green-400">
            {mutationMessage}
          </p>
        )}

        {mutationError && (
          <p className="mt-4 text-sm text-red-400">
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
          <p>Loading categories...</p>
        )}

        {categoriesStatus === "error" && (
          <p className="text-red-400">
            Failed to load categories.
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleCategoryChange("")}
            className={`rounded-full px-4 py-2 ${
              category === ""
                ? "bg-cyan-500 text-slate-950"
                : "bg-slate-800"
            }`}
          >
            All
          </button>

          {categories.map((item) => (
            <button
              key={item}
              onClick={() => handleCategoryChange(item)}
              className={`rounded-full px-4 py-2 transition ${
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
      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {category || "Featured"} Products
          </h2>

          <span className="text-sm text-slate-400">
            {total} products
          </span>
        </div>

        {status === "loading" && (
          <p className="py-10 text-center">
            Loading products...
          </p>
        )}

        {status === "error" && (
          <p className="text-center text-red-400">
            Error: {error}
          </p>
        )}

        {status === "success" && visibleProducts.length === 0 && (
          <p>No products found.</p>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <article
              key={product.id}
              className="rounded-xl bg-slate-800 p-4"
            >
              <img
                src={product.thumbnail || "https://placehold.co/400x300?text=New+Product"}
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
                onClick={() => handleDeleteProduct(product.id)}
                disabled={deletingId === product.id}
                className="mt-4 w-full rounded-lg bg-red-500/15 px-4 py-2 text-red-400 hover:bg-red-500 hover:text-white disabled:opacity-50"
              >
                {deletingId === product.id
                  ? "Deleting..."
                  : "Delete Product"}
              </button>
            </article>
          ))}
        </div>

        {/* Pagination */}
        {status === "success" && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-5">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg bg-slate-800 px-5 py-2 disabled:opacity-40"
            >
              Previous
            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg bg-cyan-500 px-5 py-2 text-slate-950 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

export default HomePage
