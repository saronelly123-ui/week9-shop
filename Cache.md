
# Week 9 · Day 5: Caching, Refetching & Stale Data

## Step 1. Observe Defaults

### 1.1 Tests Performed

| Action | Observation | Refetch Confirmed? |
|---|---|---|
| Open Home page | Categories and Home products queries appeared | Initial fetch |
| Navigate to Numbered Pagination | Page 1 and Page 2 queries appeared | Initial fetch for these pages |
| Return to Home | Existing Home and Categories queries remained in cache | No new refetch confirmed |
| Switch browser tabs | Existing queries remained visible | No refetch observed |
| Go Offline | Existing cached queries remained visible | No refetch observed |
| Return Online and open Load More | Load More query appeared in Devtools | Initial fetch for this query |

### 1.2 Queries Observed in React Query Devtools

| No. | Query Name | Query Key |
|---|---|---|
| 1 | Categories | `["categories"]` |
| 2 | Home Products | `["products", {"category":"","limit":8,"query":"","skip":0}]` |
| 3 | Numbered Pagination – Page 1 | `["products","numbered",1,12]` |
| 4 | Numbered Pagination – Page 2 | `["products","numbered",2,12]` |
| 5 | Load More | `["products","load-more"]` |
| 6 | Infinite Scroll | `["products","infinite-scroll"]` |
| 7 | Product Details | `["products","detail",1]` |
| 8 | Order Status | `["order-status","ORD-1001"]` |
| 9 | Favorites | `["favorites"]` |

### 1.3 Current Query Configuration

| No. | Configuration | Value | Purpose |
|---|---|---|---|
| 1 | Default `staleTime` | 5 minutes | Keeps data fresh for five minutes by default |
| 2 | Default `gcTime` | 5 minutes | Keeps inactive queries in cache by default |
| 3 | `retry` | 1 | Retries a failed query once |
| 4 | `refetchOnWindowFocus` | false | Disables automatic refetch when returning to a browser tab |

### 1.4 Observations

1. React Query stores query results in its cache.
2. Different query keys create separate cache entries.
3. Numbered pagination stores different pages using different query keys.
4. Navigating back to a page can reuse cached data.
5. Existing cached queries can remain visible while the browser is offline.
6. A query appearing in Devtools does not automatically mean that it has refetched.

### 1.5 Conclusion

React Query helps reduce unnecessary network requests by caching server data. The freshness and garbage collection settings determine how long cached data remains fresh and how long unused data stays in memory.

---

## Step 2. Freshness Policy

### 2.1 Query Cache Configuration

| No. | Query | staleTime | gcTime | Reason |
|---|---|---|---|---|
| 1 | Categories | 30 minutes | 60 minutes | Categories do not change frequently. |
| 2 | Home Products | 5 minutes | 30 minutes | Product lists should refresh regularly. |
| 3 | Product Details | 10 minutes | 30 minutes | Product details are relatively stable. |
| 4 | Related Products | 10 minutes | 30 minutes | Related products do not change frequently. |
| 5 | Numbered Pagination | 5 minutes | 30 minutes | Each page can be reused while navigating. |
| 6 | Load More | 5 minutes | 30 minutes | Previously loaded products remain cached. |
| 7 | Infinite Scroll | 5 minutes | 30 minutes | Previously loaded products remain available. |
| 8 | Order Status | 0 minutes | 1 minute | Order status needs frequent updates. |
| 9 | Favorites | Infinity | Default | Favorites are stored locally and do not need automatic expiration. |

### 2.2 Understanding staleTime and gcTime

| No. | Option | Explanation |
|---|---|---|
| 1 | `staleTime` | Determines how long fetched data remains fresh before React Query considers it stale. |
| 2 | `gcTime` | Determines how long inactive cached data stays in memory before being removed. |

### 2.3 Query Configuration Improvements

| No. | File | Responsibility |
|---|---|---|
| 1 | `src/queries/queryKeys.js` | Centralizes query keys using query key factories. |
| 2 | `src/queries/productQueries.js` | Defines reusable product query options. |
| 3 | `src/queries/categoryQueries.js` | Defines category query options. |
| 4 | `src/queries/infiniteProductQueries.js` | Defines options for Load More and Infinite Scroll. |

I used `queryOptions()` and `infiniteQueryOptions()` to avoid repeating query configurations across components and pages.

### 2.4 Product Detail Cache Seeding

I improved `src/hooks/useProduct.js` to search for an existing product in the products cache before requesting its details again.

The cache seeding logic supports:

- Home product lists.
- Numbered pagination.
- Load More.
- Infinite Scroll pages.

The `initialDataUpdatedAt` option preserves the timestamp of the source query. This helps React Query determine whether the cached product data is still fresh.

### 2.5 Result

The mini-shop now uses different freshness policies depending on the type of data. Frequently changing data can refresh sooner, while stable data can remain fresh longer.

The application has successfully passed the production build test using `npm run build`.

---

## Step 3. Polling

### 3.1 Order Status Widget

I created an Order Status Widget in `src/components/OrderStatusWidget.jsx` that simulates order progress using React Query polling.

**Order ID:** ORD-1001

### 3.2 Order Status Progression

| No. | Order Status | Result |
|---|---|---|
| 1 | Processing | Completed |
| 2 | Shipped | Completed |
| 3 | Out for Delivery | Completed |
| 4 | Delivered | Final Status |

### 3.3 Polling Configuration

| Configuration | Value | Purpose |
|---|---|---|
| `queryKey` | `["order-status", "ORD-1001"]` | Identifies the order status query |
| `staleTime` | 0 | Order status is always considered stale |
| `gcTime` | 1 minute | Keeps inactive order data briefly |
| `refetchInterval` | 5000 ms | Checks for updates every 5 seconds |
| `refetchIntervalInBackground` | false | Disables polling in background tabs |
| Stop condition | `status === "delivered"` | Stops polling when the order is delivered |

### 3.4 Test Results

The widget successfully displayed all four order statuses. The status changed every five seconds and stopped automatically when it reached Delivered.

### 3.5 Result

Polling was successfully implemented using React Query's `refetchInterval`. This demonstrates how applications can automatically check for changing information without requiring users to refresh the page manually.

---

## Step 4. HTTP Caching Investigation

### 4.1 Axios Configuration

- Base URL: `https://dummyjson.com`
- Request timeout: 8000 ms
- Request and response interceptors enabled.

### 4.2 HTTP Response Inspection

I inspected a GET request in the browser Network tab:

**Request URL:**
`https://dummyjson.com/products?limit=8&skip=0`

**Observed response:**

| Item | Observed Value |
|---|---|
| Request method | GET |
| Status code | 304 Not Modified |
| ETag | `W/"2fda-1JQlwcyvepy104hORemOvctwxKQ"` |
| If-None-Match | `W/"2fda-1JQlwcyvepy104hORemOvctwxKQ"` |
| CF-Cache-Status | DYNAMIC |

### 4.3 Understanding the Results

1. **ETag:** The server provides an entity tag that identifies a version of the response.
2. **If-None-Match:** The browser sends the previously received ETag when checking whether its cached response is still valid.
3. **304 Not Modified:** The server indicates that the resource has not changed, allowing the browser to reuse its previously stored response instead of downloading the full response again.
4. **CF-Cache-Status: DYNAMIC:** Cloudflare indicates that this request was not served from its edge cache. This does not prevent browser-level cache validation.
5. **Axios response headers:** Some headers may not be exposed to JavaScript because of cross-origin access restrictions. The browser Network tab provides additional visibility into the HTTP exchange.

### 4.4 HTTP Caching vs React Query Caching

| Feature | React Query Cache | HTTP Cache |
|---|---|---|
| Managed by | TanStack React Query | Browser and server HTTP caching rules |
| Main purpose | Store and reuse application query data | Reuse HTTP responses and validate resources |
| Controlled through | `staleTime`, `gcTime`, query keys | HTTP headers such as ETag and Cache-Control |
| Observed example | Cached product queries in Devtools | `304 Not Modified` response |

### 4.5 Conclusion

- React Query manages application-level server data caching.
- HTTP caching uses browser and server mechanisms such as ETag and conditional requests.
- A `304 Not Modified` response confirms that HTTP cache validation occurred for the inspected request.
- Axios interceptors help inspect API requests and responses, but browser Network tools provide additional information about HTTP headers.
- The application does not control DummyJSON server caching policies.

---

## Step 5. Optimistic Favorites

### 5.1 Implementation

I created a reusable favorite mutation hook in:

`src/hooks/useFavoriteMutation.js`

The hook is shared by HomePage and ProductDetails.

### 5.2 Optimistic Update Process

1. Cancel relevant ongoing queries.
2. Save the previous favorites and product cache data.
3. Update the favorites cache immediately.
4. Update matching products in the product list and detail caches.
5. Save the updated favorites to localStorage after a successful mutation.
6. Restore the previous cache and localStorage values if the mutation fails.
7. Invalidate relevant queries after the mutation settles.

### 5.3 Offline Test

I tested the favorite functionality while offline.

- The mutation detects when the browser is offline.
- An error message is displayed.
- Previous favorite data is restored through rollback.

### 5.4 Result

Optimistic updates make the interface respond immediately while preserving the previous state when an update fails.

---

## Step 6. Final Verification

### 6.1 Production Build

Command:

`npm run build`

**Result:** Successful production build.

### 6.2 Main Features Verified

- React Query caching and query key organization.
- Query freshness policies.
- Product detail cache seeding.
- Numbered pagination, Load More and Infinite Scroll.
- Order status polling every five seconds.
- Automatic polling stop at Delivered.
- Optimistic favorite updates and rollback.
- HTTP cache validation using ETag and 304 Not Modified.

### 6.3 Final Conclusion

Day 5 improved the mini-shop's data management through caching, refetching, polling, cache seeding and optimistic updates.

The application now demonstrates how TanStack React Query can manage server data efficiently while HTTP caching reduces unnecessary response transfers.
