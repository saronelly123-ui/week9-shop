
import { queryOptions } from "@tanstack/react-query"

import { fetchCategories } from "../api/products"
import { queryKeys } from "./queryKeys"

export function categoriesOptions() {
  return queryOptions({
    queryKey: queryKeys.categories,

    queryFn: ({ signal }) => fetchCategories({ signal }),

    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
  })
}
