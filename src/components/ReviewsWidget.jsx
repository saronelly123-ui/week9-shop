
import { useState } from "react"

function ReviewsWidget() {
  const [shouldCrash, setShouldCrash] = useState(false)

  // Test error: this intentionally crashes the widget
  if (shouldCrash) {
    throw new Error("boom")
  }

  return (
    <section className="mt-8 rounded-xl border border-slate-700 bg-slate-800 p-6">
      <h2 className="text-xl font-bold text-white">
        Customer Reviews
      </h2>

      <p className="mt-2 text-sm text-slate-400">
        Customer feedback will appear here.
      </p>

      <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-slate-300">
        <input
          type="checkbox"
          checked={shouldCrash}
          onChange={(event) => setShouldCrash(event.target.checked)}
          className="h-4 w-4 accent-cyan-500"
        />
        Simulate widget error (testing only)
      </label>
    </section>
  )
}

export default ReviewsWidget
