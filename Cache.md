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

### 1.3 Current Query Configuration

| No. | Configuration | Value | Purpose |
|---|---|---|---|
| 1 | `staleTime` | 5 minutes | Keeps data fresh for five minutes by default |
| 2 | `gcTime` | 5 minutes (default) | Keeps inactive queries in cache |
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
| 6 | Load More | 5 minutes | 30 minutes | Previously loaded pages remain cached. |
| 7 | Infinite Scroll | 5 minutes | 30 minutes | Previously loaded products remain available. |
| 8 | Order Status | 0 minutes | 1 minute | Order status needs frequent updates. |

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

### 2.4 Result

The mini-shop now uses different freshness policies depending on the type of data. Frequently changing data can refresh sooner, while stable data can remain fresh longer.

The application has successfully passed the production build test using `npm run build`.

---

## Step 3. Polling

### 3.1 Order Status Widget

I created an Order Status Widget that simulates order progress using React Query polling.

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
| `refetchIntervalInBackground` | false | Stops polling in background tabs |
| Stop condition | `status === "delivered"` | Stops polling when the order is delivered |

### 3.4 Test Results

The widget successfully displayed all four order statuses. The status changed every five seconds and stopped automatically when it reached Delivered.

### 3.5 Result

Polling was successfully implemented using React Query's `refetchInterval`. This demonstrates how applications can automatically check for changing information without requiring users to refresh the page manually.


## Step 4 HTTP Caching Investigation

### Axios Configuration
- Base URL: https://dummyjson.com
- Request timeout: 8000ms
- Request and response interceptors enabled.

### HTTP Response Headers
Inspected the following response headers:
- Cache-Control
- ETag
- Expires
- Last-Modified

The inspected response returned undefined for these headers.

This means these headers were not available in the Axios response. ETag may also be hidden by cross-origin access restrictions.

### Conclusion
- React Query manages application-level caching.
- HTTP caching headers are controlled by the API server.
- Axios interceptors help inspect API requests and responses.
- The application does not control DummyJSON server caching policies.
