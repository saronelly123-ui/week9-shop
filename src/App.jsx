
import { ErrorBoundary } from "react-error-boundary"
import HomePage from "./pages/HomePage"

function AppErrorFallback({ resetErrorBoundary }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
      <h1 className="text-2xl font-bold text-red-400">
        Something went wrong!
      </h1>

      <p className="mt-3 text-slate-400">
        The application encountered an unexpected error.
        Please try again.
      </p>

      <button
        onClick={resetErrorBoundary}
        className="mt-6 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
      >
        Reload App
      </button>
    </main>
  )
}

function App() {
  return (
    <ErrorBoundary FallbackComponent={AppErrorFallback}>
      <HomePage />
    </ErrorBoundary>
  )
}

export default App
