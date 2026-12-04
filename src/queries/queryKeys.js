
export const queryKeys = {
  categories: ["categories"],

  products: {
    all: ["products"],

    list: (filters) => ["products", filters],

    detail: (id) => ["products", "detail", id],

    category: (category) => ["products", "category", category],

    numbered: (page, limit) => [
      "products",
      "numbered",
      page,
      limit,
    ],

    loadMore: () => ["products", "load-more"],

    infiniteScroll: () => ["products", "infinite-scroll"],
  },
}
