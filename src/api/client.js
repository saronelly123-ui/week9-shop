
import axios from "axios"

// Create a reusable Axios instance
export const api = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log("API Request:", config.method?.toUpperCase(), config.url)

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log("API Response:", response.status)

    return response
  },
  (error) => {
    console.error("API Error:", error.message)

    return Promise.reject(error)
  }
)
