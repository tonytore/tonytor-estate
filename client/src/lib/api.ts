import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import axios from 'axios'

import { AUTH_API_ENDPOINTS } from '@/lib/API_ENDPOINTS'
import { handleSessionExpired } from '@/lib/authSession'

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

// ==========================================
// Models & Interfaces synchronized with Backend
// ==========================================

export interface User {
  id: string
  email: string
  username: string
  photo?: string | null
  phone?: string | null
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
}

// ==========================================
// Storage Helpers
// ==========================================

const TOKEN_KEY = 'tonytor_admin_token'
const REFRESH_TOKEN_KEY = 'tonytor_admin_refresh_token'
const USER_KEY = 'tonytor_admin_user'

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

export function getStoredRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function setStoredRefreshToken(token: string | null) {
  if (token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token)
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  }
}

export function getStoredUser(): User | null {
  const data = localStorage.getItem(USER_KEY)
  if (!data) return null
  try {
    return JSON.parse(data)
  } catch {
    return null
  }
}

export function setStoredUser(user: User | null) {
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } else {
    localStorage.removeItem(USER_KEY)
  }
}

export function clearAuthStorage() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

// ==========================================
// Unified Axios Client with Interceptors
// ==========================================

export function createApiClient() {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      // 'Accept-Language': 'en',
    },
    withCredentials: true,
    timeout: 15000,
  })

  let isRefreshing = false
  let failedQueue: Array<{
    resolve: (value?: unknown) => void
    reject: (reason?: unknown) => void
    config: InternalAxiosRequestConfig
  }> = []

  const processQueue = (error: Error | null) => {
    failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error)
      } else {
        const token = getStoredToken()
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (token && prom.config.headers) {
          prom.config.headers.Authorization = `Bearer ${token}`
        }
        prom.resolve(instance(prom.config))
      }
    })
    failedQueue = []
  }

  // Request Interceptor: attach token and delete application/json for FormData
  instance.interceptors.request.use(
    (config) => {
      const token = getStoredToken()
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
      }
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (config.data instanceof FormData && config.headers) {
        delete config.headers['Content-Type']
      }
      return config
    },
    (error: AxiosError) => Promise.reject(error),
  )

  // Response Interceptor: auto-refresh on 401 & retry
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & {
        _retry?: boolean
      }
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (!originalRequest) {
        return Promise.reject(error)
      }

      const requestUrl = originalRequest.url?.split('?')[0]
      const noRefreshEndpoints = new Set<string>([
        AUTH_API_ENDPOINTS.LOGIN,
        AUTH_API_ENDPOINTS.REGISTER,
        AUTH_API_ENDPOINTS.LOGOUT,
      ])

      // If status is not 401, reject with standard error message
      if (error.response?.status !== 401) {
        const errorData: any = error.response?.data
        const message =
          errorData?.message ||
          errorData?.error ||
          error.message ||
          'Request failed'
        return Promise.reject(new Error(message))
      }

      // Do not attempt refresh for login, register, logout
      if (requestUrl && noRefreshEndpoints.has(requestUrl)) {
        const errorData: any = error.response.data
        return Promise.reject(
          new Error(errorData?.message || 'Authentication error'),
        )
      }

      // If refresh itself failed, expire session
      if (originalRequest.url === AUTH_API_ENDPOINTS.REFRESH) {
        clearAuthStorage()
        await handleSessionExpired()
        return Promise.reject(error)
      }

      // If already retried once, expire session
      if (originalRequest._retry) {
        clearAuthStorage()
        await handleSessionExpired()
        return Promise.reject(error)
      }

      // Token refresh queue
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, config: originalRequest })
        })
      } else {
        isRefreshing = true
        originalRequest._retry = true

        try {
          const refreshToken = getStoredRefreshToken()
          const res = await instance.post(AUTH_API_ENDPOINTS.REFRESH, {
            refreshToken,
          })

          const newAccessToken =
            res.data?.data?.accessToken || res.data?.accessToken
          const newRefreshToken =
            res.data?.data?.refreshToken || res.data?.refreshToken

          if (newAccessToken) {
            setStoredToken(newAccessToken)
          }
          if (newRefreshToken) {
            setStoredRefreshToken(newRefreshToken)
          }

          processQueue(null)
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

          return instance(originalRequest)
        } catch (refreshError: unknown) {
          processQueue(refreshError as Error)
          clearAuthStorage()
          await handleSessionExpired()
          return Promise.reject(refreshError)
        } finally {
          isRefreshing = false
        }
      }
    },
  )

  return instance
}

export const apiClient = createApiClient()
export default apiClient

// ==========================================
// Reusable Helper API Methods
// ==========================================

export async function apiRequest<T = any>(
  endpoint: string,
  options: {
    method?: string
    body?: string | FormData | any
    headers?: Record<string, string>
  } = {},
): Promise<T> {
  const method = (options.method || 'GET').toLowerCase()
  let data: any
  if (options.body instanceof FormData) {
    data = options.body
  } else if (typeof options.body === 'string') {
    try {
      data = JSON.parse(options.body)
    } catch {
      data = options.body
    }
  } else {
    data = options.body
  }

  const response = await apiClient.request<T>({
    url: endpoint,
    method,
    data,
    headers: options.headers,
  })

  return response.data
}
