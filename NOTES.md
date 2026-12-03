# Week 9 Mini Shop – Learning Notes & Reflection

## 1. Limitations of useEffect Fetching

Fetching data with `useEffect` works, but it has some limitations:

1. **Caching:** Returning to a previously visited page can trigger another API request instead of using cached data.
2. **Deduplication:** Multiple components requesting the same data can create duplicate API requests.
3. **Background Refresh:** `useEffect` does not automatically refresh data when users return to the application.
4. **Retry:** We need additional logic to retry failed requests.
5. **Pagination:** We need to manage page state, loading and previous data manually.
6. **Mutations and Invalidation:** After adding or deleting products, we must manually update local state or refetch data.

## 2. What I Learned About Data Fetching

- Separating API functions from React components.
- Using Axios interceptors.
- Creating custom hooks with `useEffect`.
- Using `AbortController` to cancel requests.
- Using `Promise.all()` for parallel requests.
- Synchronizing filters and pagination with URL parameters.
- Performing POST and DELETE requests.
- Understanding optimistic updates and rollback.
- Implementing loading, error and empty states.
- Using skeleton loading components.
- Creating error boundaries and retry mechanisms.

## 3. Loading, Error and Empty State Patterns

I learned how to improve the user experience during different application states.

### Loading State
- Display skeleton loaders while data is loading.
- Use delayed loading indicators for background refreshing.
- Avoid showing unnecessary loading indicators for very short requests.

### Error State
- Display meaningful error messages.
- Provide retry buttons.
- Use Error Boundaries to handle component errors.

### Empty State
- Display helpful messages when no products are available.
- Provide guidance when search results are empty.

## 4. Introduction to TanStack React Query v5

TanStack React Query helps manage server state in React applications.

I installed:

- `@tanstack/react-query`
- `@tanstack/react-query-devtools`

I configured `QueryClient` and `QueryClientProvider` in `main.jsx`.

### useQuery

`useQuery` is used to fetch and manage server data.

Example:

```jsx
const { data, isPending, isError } = useQuery({
  queryKey: ["products"],
  queryFn: fetchProducts,
})
```

React Query manages loading states, errors and caching.

### Query Keys

A query key uniquely identifies a query in the cache.

Example:

```jsx
queryKey: [
  "products",
  {
    category,
    query,
    limit,
    skip,
  },
]
```

Every variable that affects the query result should be included in the query key.

### isPending vs isFetching

- `isPending`: The query does not have successful data yet.
- `isFetching`: The query function is currently executing, including background refetching.

### Query Caching

React Query stores fetched data in its cache.

When the same query is requested again, cached data can be reused instead of immediately making another API request.

### Dependent Queries

A dependent query runs only when the required data is available.

Example:

```jsx
const { data: moreProducts } = useQuery({
  queryKey: ["products", "category", product?.category],

  queryFn: ({ signal }) =>
    fetchProductsByCategory(product.category, {
      limit: 4,
      skip: 0,
      signal,
    }),

  enabled: Boolean(product?.category),
})
```

The `enabled` option prevents the query from running before the product category is available.

## 5. Mutations

Mutations are used to create, update or delete server data.

I practiced using `useMutation` for adding and deleting products.

### Adding Products

```jsx
const addProductMutation = useMutation({
  mutationFn: (newProduct) => createProduct(newProduct),
})
```

### Updating Cache with setQueryData

```jsx
queryClient.setQueryData(queryKey, (oldData) => {
  if (!oldData) return oldData

  return {
    ...oldData,
    products: [newProduct, ...oldData.products],
    total: oldData.total + 1,
  }
})
```

This updates cached product data immediately without waiting for another fetch.

### Invalidating Queries

```jsx
queryClient.invalidateQueries({
  queryKey: ["products"],
})
```

This marks matching queries as stale and can trigger refetching for active queries.

I tested this after deleting a product.

**Note:** DummyJSON simulates adding and deleting products. These changes are not permanently saved on its server.

## 6. Why Not Copy useQuery Data into useState?

React Query already manages server data and its cache.

Copying the same server data into `useState` can create duplicate sources of truth and synchronization problems.

It is better to use the data returned directly by `useQuery`.

## 7. React Query vs SWR

Both libraries help manage server state.

Two differences I learned:

1. TanStack Query provides built-in mutation management and query invalidation workflows.
2. TanStack Query provides detailed query management and Devtools for inspecting query status and cache.

## 8. Before and After React Query

### Before React Query

I manually managed:
- `useState` for API data.
- `useEffect` for fetching.
- Loading and error states.
- Request cancellation.
- Refetching and synchronization.

### After React Query

I use:
- `useQuery` for fetching data.
- Query keys for identifying cached data.
- Automatic caching and refetching.
- `useMutation` for modifying data.
- `setQueryData` for updating cached data.
- `invalidateQueries` for refreshing stale data.
- React Query Devtools for debugging.

## 9. Practical Testing

I tested the following features in the Mini Shop:

- [x] Fetching products with `useQuery`.
- [x] Fetching product details with `useProduct`.
- [x] Category filtering and caching.
- [x] Dependent queries.
- [x] Loading and error states.
- [x] Adding products with `useMutation`.
- [x] Updating cache with `setQueryData`.
- [x] Deleting products with `useMutation`.
- [x] Refreshing product queries with `invalidateQueries`.
- [x] Inspecting queries using React Query Devtools.
- [x] Running `npm run build` successfully.

