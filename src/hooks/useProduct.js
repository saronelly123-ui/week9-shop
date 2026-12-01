
import { useEffect, useState } from "react"
import axios from "axios"

import { fetchProduct } from "../api/products"

export function useProduct(id) {
  const [state, setState] = useState({
    data: null,
    status: "loading",
    error: null,
  })

  useEffect(() => {
    if (!id) {
      setState({
        data: null,
        status: "idle",
        error: null,
      })
      return
    }

    const controller = new AbortController()

    async function loadProduct() {
      setState({
        data: null,
        status: "loading",
        error: null,
      })

      try {
        const result = await fetchProduct(id, {
          signal: controller.signal,
        })

        setState({
          data: result,
          status: "success",
          error: null,
        })
      } catch (error) {
        if (axios.isCancel(error) || error.code === "ERR_CANCELED") {
          return
        }

        setState({
          data: null,
          status: "error",
          error: error.message,
        })
      }
    }

    loadProduct()

    return () => controller.abort()
  }, [id])

  return state
}
