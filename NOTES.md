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

## 10. Week 9 · Day 4: Three Ways to Browse 194 Products

In this session, I implemented three different ways of browsing products using TanStack React Query.

The three approaches are:

1. Numbered Pagination
2. Load More
3. Infinite Scroll

The goal was to understand how each approach fetches data, manages multiple pages, and improves the user experience.

### 10.1 Numbered Pagination

Numbered Pagination divides products into separate pages. Each page displays 12 products.

**Features Implemented:**

- Displays 12 products per page.
- Uses `useQuery` to fetch products.
- Uses `keepPreviousData` to keep previous products visible while the next page is loading.
- Stores the current page in the URL using `useSearchParams`.
- Supports browser Back and Forward navigation.
- Automatically scrolls to the top when the page changes.
- Prefetches the next page using `queryClient.prefetchQuery`.
- Displays the product range, such as Showing 1–12 of 194.
- Includes View Details functionality.

**Important Code Concepts**

Offset calculation:

```jsx
const skip = (currentPage - 1) * LIMIT
```

Query key:

```jsx
queryKey: ["products", "numbered", currentPage, LIMIT]
```

Keeping previous data:

```jsx
placeholderData: keepPreviousData
```

Calculating total pages:

```jsx
const totalPages = Math.ceil(totalProducts / LIMIT)
```

**Advantages:**

- Users can navigate directly to a specific page.
- The current page can be shared through the URL.
- Browser Back and Forward navigation work.
- It is suitable for large product catalogs.

**Disadvantages:**

- Users must click to move between pages.
- Finding a product may require visiting several pages.
- Changing pages can interrupt the browsing experience.

### 10.2 Load More

Load More displays an initial group of products and allows users to request additional products by clicking a button.

**Features Implemented:**

- Initially displays 12 products.
- Loads another 12 products when the user clicks Load More.
- Keeps previously loaded products visible.
- Uses `useInfiniteQuery`.
- Uses `initialPageParam` to define the initial page parameter.
- Uses `getNextPageParam` to determine whether another page is available.
- Displays a loading indicator while fetching more products.
- Displays the number of loaded products.
- Includes View Details functionality.
- Displays a message when all products have been loaded.

**Important Code Concepts**

Initial page parameter:

```jsx
initialPageParam: 0
```

Fetching products:

```jsx
queryFn: ({ pageParam, signal }) =>
  fetchProducts({
    limit: LIMIT,
    skip: pageParam,
    signal,
  })
```

Getting the next page:

```jsx
getNextPageParam: (lastPage) => {
  const nextSkip = lastPage.skip + lastPage.limit

  if (nextSkip < lastPage.total) {
    return nextSkip
  }

  return undefined
}
```

Combining products from all pages:

```jsx
const products =
  data?.pages.flatMap((page) => page.products) ?? []
```

**Advantages:**

- Users control when additional products are loaded.
- Previously loaded products remain visible.
- It is simple to understand and use.
- It provides continuous browsing without changing pages.

**Disadvantages:**

- Users must repeatedly click the Load More button.
- Finding a particular product may require scrolling through many products.
- The page becomes longer as more products are loaded.

### 10.3 Infinite Scroll

Infinite Scroll automatically loads additional products when the user approaches the bottom of the page.

**Features Implemented:**

- Initially displays 12 products.
- Automatically fetches more products as the user scrolls down.
- Uses `useInfiniteQuery` to manage multiple pages.
- Uses `useInView` from `react-intersection-observer`.
- Uses the browser's `IntersectionObserver` API to detect when the loading sentinel becomes visible.
- Uses `rootMargin: "200px 0px"` to start loading before the user reaches the bottom.
- Includes a Load More button as an alternative for keyboard users.
- Announces newly loaded products using an accessible live region.
- Displays the number of loaded products.
- Includes View Details functionality.

**Important Code Concepts**

Detecting when an element enters the visible area:

```jsx
const { ref, inView } = useInView({
  rootMargin: "200px 0px",
})
```

Automatically fetching the next page:

```jsx
useEffect(() => {
  if (inView && hasNextPage && !isFetchingNextPage) {
    fetchNextPage()
  }
}, [inView, hasNextPage, isFetchingNextPage, fetchNextPage])
```

Combining products:

```jsx
const products =
  data?.pages.flatMap((page) => page.products) ?? []
```

**Advantages:**

- Users do not need to click a button to load more products.
- Browsing feels continuous.
- It is useful for product discovery and feeds.

**Disadvantages:**

- Users may find it difficult to return to a particular product.
- The page can become very long.
- Reaching footer content may be difficult.
- An alternative loading method is useful for accessibility.

### 10.4 Comparison of the Three Approaches

| Feature | Numbered Pagination | Load More | Infinite Scroll |
|---|---|---|---|
| Loading method | Page navigation | Button click | Automatic |
| Products per request | 12 | 12 | 12 |
| Previous products remain visible | No | Yes | Yes |
| URL page navigation | Yes | No | No |
| User interaction | Click page number | Click button | Scroll |
| React Query hook | `useQuery` | `useInfiniteQuery` | `useInfiniteQuery` |
| Best use case | Large catalogs | Shopping and browsing | Feeds and discovery |

### 10.5 Offset-Based vs Cursor-Based Pagination

**Offset-Based Pagination**

Offset pagination uses `skip` and `limit` to determine which products should be returned.

Example:

```jsx
const skip = (page - 1) * limit
```

With 12 products per page:

- Page 1: skip = 0
- Page 2: skip = 12
- Page 3: skip = 24

**Cursor-Based Pagination**

Cursor pagination uses a value or identifier from the last fetched item to determine where the next request should begin.

It can be useful when data changes frequently and stable navigation is important.

**Main Differences:**

- Offset pagination uses a numerical position.
- Cursor pagination uses a reference to a particular item or position.
- Offset pagination is simple to implement.
- Cursor pagination can be more reliable for continuously changing datasets.

In this project, I practiced offset-based pagination using the `skip` and `limit` parameters provided by DummyJSON.

### 10.6 Important React Query Concepts

**`useInfiniteQuery`**

Manages multiple pages of data in one query.

Important properties:

- `data.pages`
- `fetchNextPage`
- `hasNextPage`
- `isFetchingNextPage`
- `initialPageParam`
- `getNextPageParam`

**`pageParam`**

Represents the parameter used to fetch the current page. In this project, it represents the offset (`skip`).

**`data.pages`**

Contains the results of all successfully loaded pages.

**`getNextPageParam`**

Determines the parameter for the next page. Returning `undefined` means there are no more pages.

**IntersectionObserver**

Detects when an element enters or leaves the visible area of the screen. In this project, it detects when the user approaches the bottom of the product list.

It avoids manually calculating scroll positions with a scroll event listener.

### 10.7 Mobile Responsiveness Testing

The three browsing approaches should be tested using a phone-sized viewport.

Responsive grid implementation:

```jsx
className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
```

Expected mobile behavior:

- **Numbered Pagination:** Products should appear in one column, and pagination controls should remain accessible.
- **Load More:** The button should be easy to tap, and products should remain visible as more are loaded.
- **Infinite Scroll:** Products should load automatically while scrolling, without horizontal scrolling.

Mobile testing observations should be recorded after testing the three approaches using the browser's device toolbar.

### 10.8 Practical Results and Testing

The application successfully implemented all three product browsing approaches.

- [x] Numbered Pagination displays products in groups of 12.
- [x] The current page is stored in the URL.
- [x] Browser Back navigation works.
- [x] Previous data remains visible using `keepPreviousData`.
- [x] The next page is prefetched.
- [x] Load More adds products without removing previously loaded products.
- [x] Infinite Scroll automatically loads additional products.
- [x] Infinite Scroll successfully loads all 194 products.
- [x] View Details works in all three browsing approaches.
- [x] A keyboard-friendly Load More button is available in Infinite Scroll.
- [x] Accessible live announcements are implemented.
- [x] React Query Devtools displays the different query cache entries.
- [x] `npm run build` completes successfully.

**Production Build Verification**

The production build was tested successfully after implementing the three approaches.

```bash
npm run build
```

Numbered Pagination build:

```text
✓ 2335 modules transformed.
✓ built successfully
```

Load More build:

```text
✓ 2335 modules transformed.
✓ built successfully
```

Infinite Scroll build:

```text
✓ 2336 modules transformed.
✓ built successfully
```

The application successfully fetched and displayed all 194 products using Infinite Scroll.