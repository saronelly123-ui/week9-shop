
import { PackageOpen } from "lucide-react"

function EmptyState({
  title = "Nothing here yet",
  message = "There is no data to display.",
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-700 bg-slate-800 p-10 text-center">
      <PackageOpen
        size={48}
        className="mb-4 text-slate-500"
      />

      <h3 className="text-xl font-semibold text-white">
        {title}
      </h3>

      <p className="mt-2 max-w-md text-sm text-slate-400">
        {message}
      </p>

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-5 rounded-lg bg-cyan-500 px-5 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export default EmptyState
