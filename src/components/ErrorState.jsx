
import { AlertCircle, RefreshCw } from "lucide-react"

function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load the products. Please try again.",
  onRetry,
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-red-500/20 bg-slate-800 p-10 text-center"
      role="alert"
    >
      <AlertCircle
        size={40}
        className="mb-4 text-red-400"
      />

      <h3 className="text-lg font-semibold text-white">
        {title}
      </h3>

      <p className="mt-2 max-w-md text-sm text-slate-400">
        {message}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-6 flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      )}
    </div>
  )
}

export default ErrorState
