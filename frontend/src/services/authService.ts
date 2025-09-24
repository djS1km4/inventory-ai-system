import { apiRequest } from './api'

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
  user: {
    id: number
    email: string
    name: string
    role: string
    is_active: boolean
    created_at: string
  }
}

export interface User {
  id: number
  email: string
  name: string
  role: string
  is_active: boolean
  created_at: string
  first_name?: string
  last_name?: string
  phone?: string
  company?: string
  position?: string
}

export interface RegisterRequest {
  email: string
  password: string
  name: string
}

export interface ChangePasswordRequest {
  current_password: string
  new_password: string
}

export interface ResetPasswordRequest {
  email: string
}

// Demo credentials for testing
const DEMO_CREDENTIALS = {
  email: 'admin@example.com',
  password: 'password123'
}

const DEMO_USER = {
  id: 1,
  email: 'admin@example.com',
  name: 'Admin User',
  role: 'Administrator',
  is_active: true,
  created_at: '2024-01-01T00:00:00Z'
}

export const authService = {
  // Login user
  login: async (email: string, password: string): Promise<LoginResponse> => {
    try {
      // Use real API call
      return apiRequest.post('/auth/login', {
        email,
        password
      })
    } catch (error) {
      throw new Error('Invalid credentials. Please check your email and password.')
    }
  },

  // Register new user
  register: async (userData: RegisterRequest): Promise<User> => {
    return apiRequest.post('/auth/register', userData)
  },

  // Get current user profile
  getCurrentUser: async (): Promise<User> => {
    return apiRequest.get('/auth/me')
  },

  // Update user profile
  updateProfile: async (userData: Partial<User>): Promise<User> => {
    return apiRequest.put('/auth/me', userData)
  },

  // Change password
  changePassword: async (passwordData: ChangePasswordRequest): Promise<{ message: string }> => {
    return apiRequest.post('/auth/change-password', passwordData)
  },

  // Request password reset
  requestPasswordReset: async (email: string): Promise<{ message: string }> => {
    return apiRequest.post('/auth/reset-password', { email })
  },

  // Confirm password reset
  confirmPasswordReset: async (token: string, newPassword: string): Promise<{ message: string }> => {
    return apiRequest.post('/auth/reset-password/confirm', {
      token,
      new_password: newPassword,
    })
  },

  // Refresh access token
  refreshToken: async (): Promise<LoginResponse> => {
    return apiRequest.post('/auth/refresh')
  },

  // Logout (if backend supports it)
  logout: async (): Promise<{ message: string }> => {
    return apiRequest.post('/auth/logout')
  },

  // Verify email (if email verification is implemented)
  verifyEmail: async (token: string): Promise<{ message: string }> => {
    return apiRequest.post('/auth/verify-email', { token })
  },

  // Resend email verification
  resendEmailVerification: async (): Promise<{ message: string }> => {
    return apiRequest.post('/auth/resend-verification')
  },
}