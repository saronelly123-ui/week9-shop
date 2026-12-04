
import { useQuery } from "@tanstack/react-query"

const ORDER_ID = "ORD-1001"

const statuses = [
  "processing",
  "shipped",
  "out-for-delivery",
  "delivered",
]

// Simulate order progress
let currentStatusIndex = 0

async function fetchOrderStatus() {
  const status = statuses[currentStatusIndex]

  // Move to the next status for the next request
  if (currentStatusIndex < statuses.length - 1) {
    currentStatusIndex += 1
  }

  return {
    orderId: ORDER_ID,
    status,
    updatedAt: new Date().toLocaleTimeString(),
  }
}

function OrderStatusWidget() {
  const {
    data: order,
    isPending,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ["order-status", ORDER_ID],
    queryFn: fetchOrderStatus,
    refetchOnWindowFocus: false,

    staleTime: 0,
    gcTime: 1000 * 60,

    // Poll every 5 seconds until delivered
    refetchInterval: (query) =>
      query.state.data?.status === "delivered"
        ? false
        : 5000,

    refetchIntervalInBackground: false,
  })

  const statusLabels = {
    processing: "Processing",
    shipped: "Shipped",
    "out-for-delivery": "Out for Delivery",
    delivered: "Delivered",
  }

  const currentIndex = statuses.indexOf(order?.status)

  if (isPending) {
    return (
      <div className="rounded-xl bg-slate-800 p-5 text-white">
        Loading order status...
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-xl bg-red-950 p-5 text-red-300">
        <p>Failed to load order status.</p>
        <p className="text-sm">{error.message}</p>
      </div>
    )
  }

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-800 p-5 text-white">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            Order Status
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Order #{order.orderId}
          </p>
        </div>

        <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm text-cyan-400">
          {statusLabels[order.status]}
        </span>
      </div>

      <div className="mt-6 space-y-4">
        {statuses.map((status, index) => {
          const completed = index <= currentIndex

          return (
            <div key={status} className="flex items-center gap-3">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  completed
                    ? "bg-cyan-500 text-slate-950"
                    : "bg-slate-700 text-slate-400"
                }`}
              >
                {completed ? "✓" : index + 1}
              </div>

              <span
                className={
                  completed
                    ? "font-medium text-white"
                    : "text-slate-400"
                }
              >
                {statusLabels[status]}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-5 border-t border-slate-700 pt-4">
        <p className="text-sm text-slate-400">
          Last updated: {order.updatedAt}
        </p>

        {order.status === "delivered" ? (
          <p className="mt-2 text-sm font-medium text-green-400">
            Your order has been delivered!
          </p>
        ) : (
          <p className="mt-2 text-sm text-cyan-400">
            {isFetching
              ? "Checking for updates..."
              : "Checking again in 5 seconds..."}
          </p>
        )}
      </div>
    </section>
  )
}

export default OrderStatusWidget
