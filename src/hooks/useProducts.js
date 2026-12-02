
import { useEffect, useState } from "react"
import axios from "axios"

import {
  fetchProducts,
  fetchProductsByCategory,
  searchProducts,
} from "../api/products"

export function useProducts({
  category = "",
  query = "",
  limit = 12,
  skip = 0,
} = {}) {
  const [state, setState] = useState({
    data: null,
    status: "loading",
    error: null,
  })

  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      setState((previous) => ({
        ...previous,
        status: "loading",
        error: null,
      }))

      try {
        let result

        if (query.trim()) {
          result = await searchProducts(query, {
            limit,
            skip,
            signal: controller.signal,
          })
        } else if (category) {
          result = await fetchProductsByCategory(category, {
            limit,
            skip,
            signal: controller.signal,
          })
        } else {
          result = await fetchProducts({
            limit,
            skip,
            signal: controller.signal,
          })
        }

        setState({
          data: result,
          status: "success",
          error: null,
        })
      } catch (error) {
        if (
          axios.isCancel(error) ||
          error.code === "ERR_CANCELED"
        ) {
          return
        }

        setState({
          data: null,
          status: "error",
          error: error.message,
        })
      }
    }

    loadProducts()

    return () => controller.abort()
  }, [category, query, limit, skip, retryCount])

  function refetch() {
    setRetryCount((previous) => previous + 1)
  }

  return {
    ...state,
    refetch,
  }
}
