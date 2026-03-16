import axios, { AxiosError } from 'axios'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/financialai',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('fin_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: string }>) => {
    const status = error.response?.status

    // Redirect to login on 401 — token expired or missing
    if (status === 401 && typeof window !== 'undefined') {
      // Clear all stored credentials before redirecting
      localStorage.removeItem('fin_token')
      localStorage.removeItem('fin_userId')
      localStorage.removeItem('fin_email')
      localStorage.removeItem('fin_name')
      window.location.replace('/financialai')
      return Promise.reject(error)
    }

    // Extract the backend's structured error message when available
    const backendMessage = error.response?.data?.message
    const fallbackMessage = HTTP_MESSAGES[status ?? 0] ?? 'An unexpected error occurred'
    const message = backendMessage || fallbackMessage

    // Replace the error message so callers can always use err.message
    const normalized = new Error(message)
    normalized.name = `ApiError ${status ?? 'NETWORK'}`
    return Promise.reject(normalized)
  }
)

const HTTP_MESSAGES: Record<number, string> = {
  400: 'Bad request. Please check your input.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  422: 'The request could not be processed.',
  500: 'A server error occurred. Please try again later.',
  502: 'Server is temporarily unavailable.',
  503: 'Service unavailable. Please try again later.',
}

export default api
