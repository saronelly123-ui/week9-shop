
import { useState } from "react"
import { ErrorBoundary } from "react-error-boundary"
import { NavLink, Route, Routes, Navigate } from "react-router-dom"

import HomePage from "./pages/HomePage"
import NumberedPagination from "./pages/NumberedPagination"
import LoadMore from "./pages/LoadMore"
import InfiniteScroll from "./pages/InfiniteScroll"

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
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navLinkClass = ({ isActive }) =>
    `block rounded-lg px-4 py-3 text-sm font-semibold transition ${
      isActive
        ? "bg-cyan-400 text-slate-950"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`

  return (
    <ErrorBoundary FallbackComponent={AppErrorFallback}>
      <div className="min-h-screen bg-slate-950 text-white">

        <nav className="border-b border-slate-800 bg-slate-900 px-4 py-4">
          <div className="mx-auto max-w-7xl">

            {/* Header and Hamburger */}
            <div className="flex items-center justify-between">

              <h1 className="text-xl font-bold text-cyan-400">
                Mini Shop
              </h1>

              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="rounded-lg border border-slate-700 p-2 text-2xl text-white hover:bg-slate-800 md:hidden"
                aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? "✕" : "☰"}
              </button>

            </div>

            {/* Navigation Links */}
            <div
              className={`${
                isMenuOpen ? "flex" : "hidden"
              } mt-4 flex-col gap-2 md:mt-0 md:flex md:flex-row md:items-center`}
            >

              <NavLink
                to="/"
                end
                className={navLinkClass}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </NavLink>

              <NavLink
                to="/numbered"
                className={navLinkClass}
                onClick={() => setIsMenuOpen(false)}
              >
                Numbered Pagination
              </NavLink>

              <NavLink
                to="/load-more"
                className={navLinkClass}
                onClick={() => setIsMenuOpen(false)}
              >
                Load More
              </NavLink>

              <NavLink
                to="/infinite-scroll"
                className={navLinkClass}
                onClick={() => setIsMenuOpen(false)}
              >
                Infinite Scroll
              </NavLink>

            </div>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route
            path="/numbered"
            element={<NumberedPagination />}
          />

          <Route
            path="/load-more"
            element={<LoadMore />}
          />

          <Route
            path="/infinite-scroll"
            element={<InfiniteScroll />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>

      </div>
    </ErrorBoundary>
  )
}

export default App
