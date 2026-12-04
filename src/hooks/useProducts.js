
import { useQuery } from "@tanstack/react-query"
import { productsListOptions } from "../queries/productQueries"

export function useProducts(filters = {}) {
  return useQuery(productsListOptions(filters))
}
