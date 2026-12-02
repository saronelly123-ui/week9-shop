
import { CheckCircle } from "lucide-react"
import EmptyState from "./EmptyState"

function EmptyStateExamples() {
  return (
    <section className="mt-10 space-y-8">
      <h2 className="text-2xl font-bold text-cyan-400">
        Empty State Examples
      </h2>

      {/* First-use empty cart */}
      <EmptyState
        title="Your cart is empty"
        message="You haven't added any products to your cart yet. Start shopping to find something you love."
        actionLabel="Start Shopping"
        onAction={() =>
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          })
        }
      />

      {/* All orders delivered */}
      <div className="rounded-xl border border-green-500/20 bg-slate-800 p-8 text-center">
        <CheckCircle
          size={48}
          className="mx-auto mb-4 text-green-400"
        />

        <h3 className="text-xl font-semibold text-white">
          All orders delivered!
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Great job! You have no pending orders.
        </p>
      </div>
    </section>
  )
}

export default EmptyStateExamples
