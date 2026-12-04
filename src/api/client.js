
import axios from "axios"

// Create a reusable Axios instance
export const api = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(
      "API Request:",
      config.method?.toUpperCase(),
      config.url
    )

    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log("API Response:", response.status)

    // Inspect HTTP caching headers
    console.log("HTTP Cache Headers:", {
      cacheControl: response.headers["cache-control"],
      etag: response.headers.etag,
      lastModified: response.headers["last-modified"],
      expires: response.headers.expires,
    })

    return response
  },
  (error) => {
    console.error("API Error:", error.message)

    return Promise.reject(error)
  }
)
