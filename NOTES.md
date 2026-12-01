
# Week 9 Mini Shop – Reflection

## Limitations of useEffect Fetching

1. **Caching:** Returning to a previously visited page can trigger another API request instead of using cached data.

2. **Deduplication:** Multiple components requesting the same data can create duplicate API requests.

3. **Background Refresh:** useEffect does not automatically refresh data when users return to the application.

4. **Retry:** We need additional logic to retry failed requests.

5. **Pagination:** We need to manage page state, loading and previous data manually.

6. **Mutations and Invalidation:** After adding or deleting products, we must manually update local state or refetch data.

## What I learned

- Separating API functions from React components.
- Using Axios interceptors.
- Creating custom hooks with useEffect.
- Using AbortController to cancel requests.
- Using Promise.all() for parallel requests.
- Synchronizing filters and pagination with URL parameters.
- Performing POST and DELETE requests.
- Implementing optimistic updates and rollback.

## Conclusion

useEffect is useful for data fetching, but managing caching,
deduplication, retries and synchronization manually becomes
difficult as an application grows. TanStack Query helps solve
these problems.
