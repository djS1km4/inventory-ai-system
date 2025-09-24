import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authService } from '@/services/authService'
import toast from 'react-hot-toast'

interface User {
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

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  checkAuth: () => Promise<void>
  updateUser: (userData: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true })
        
        try {
          const response = await authService.login(email, password)
          
          if (response.access_token) {
            set({
              user: response.user,
              token: response.access_token,
              isAuthenticated: true,
              isLoading: false,
            })
            
            // Store token in localStorage for API calls
            localStorage.setItem('auth_token', response.access_token)
            
            toast.success('Login successful!')
            return true
          } else {
            throw new Error('No access token received')
          }
        } catch (error: any) {
          set({ isLoading: false })
          
          const errorMessage = error.response?.data?.detail || 
                              error.message || 
                              'Login failed. Please try again.'
          
          toast.error(errorMessage)
          return false
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        })
        
        // Clear token from localStorage
        localStorage.removeItem('auth_token')
        
        toast.success('Logged out successfully')
      },

      checkAuth: async () => {
        const token = localStorage.getItem('auth_token')
        
        if (!token) {
          set({ isAuthenticated: false, isLoading: false })
          return
        }

        set({ isLoading: true })
        
        try {
          const user = await authService.getCurrentUser()
          
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          // Token is invalid or expired
          localStorage.removeItem('auth_token')
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          })
        }
      },

      updateUser: (userData: Partial<User>) => {
        const currentUser = get().user
        if (currentUser) {
          set({
            user: { ...currentUser, ...userData }
          })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)