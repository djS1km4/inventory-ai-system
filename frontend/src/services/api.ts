import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import toast from 'react-hot-toast'

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  (error) => {
    // Only show toasts for critical errors that need immediate user attention
    // Let React Query handle retries and error states for data fetching
    if (error.response) {
      const { status, data } = error.response
      
      switch (status) {
        case 401:
          // Unauthorized - clear auth and redirect to login
          localStorage.removeItem('auth_token')
          window.location.href = '/login'
          toast.error('Session expired. Please login again.')
          break
          
        case 403:
          // Only show for non-GET requests (mutations)
          if (error.config?.method !== 'get') {
            toast.error('Access denied. You don\'t have permission to perform this action.')
          }
          break
          
        case 422:
          // Only show validation errors for mutations
          if (error.config?.method !== 'get') {
            if (data.detail && Array.isArray(data.detail)) {
              const errorMessages = data.detail.map((err: any) => err.msg).join(', ')
              toast.error(`Validation error: ${errorMessages}`)
            } else {
              toast.error(data.detail || 'Validation error occurred.')
            }
          }
          break
          
        case 429:
          toast.error('Too many requests. Please try again later.')
          break
          
        case 500:
          // Only show for mutations, not queries
          if (error.config?.method !== 'get') {
            toast.error('Internal server error. Please try again later.')
          }
          break
          
        // Don't show toasts for 404 or other errors on GET requests
        // Let React Query handle these gracefully
        default:
          if (error.config?.method !== 'get') {
            toast.error(data.detail || 'An unexpected error occurred.')
          }
      }
    } else if (error.request) {
      // Don't show network error toasts for GET requests
      // React Query will handle retries and error states
      if (error.config?.method !== 'get') {
        toast.error('Network error. Please check your connection.')
      }
    } else {
      // Other error - only for mutations
      if (error.config?.method !== 'get') {
        toast.error('An unexpected error occurred.')
      }
    }
    
    return Promise.reject(error)
  }
)

// API helper functions
export const apiRequest = {
  get: <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> =>
    api.get(url, config).then((response) => response.data),
    
  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> =>
    api.post(url, data, config).then((response) => response.data),
    
  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> =>
    api.put(url, data, config).then((response) => response.data),
    
  patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> =>
    api.patch(url, data, config).then((response) => response.data),
    
  delete: <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> =>
    api.delete(url, config).then((response) => response.data),
}

// File upload helper
export const uploadFile = async (
  url: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<any> => {
  const formData = new FormData()
  formData.append('file', file)
  
  return api.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        onProgress(progress)
      }
    },
  }).then((response) => response.data)
}

// Download file helper
export const downloadFile = async (url: string, filename?: string): Promise<void> => {
  try {
    const response = await api.get(url, {
      responseType: 'blob',
    })
    
    const blob = new Blob([response.data])
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = filename || 'download'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(downloadUrl)
  } catch (error) {
    toast.error('Failed to download file')
    throw error
  }
}

export default api