import { apiRequest } from './api'

export interface Product {
  id: number
  name: string
  description?: string
  sku: string
  category: string
  price: number
  cost: number
  supplier?: string
  minimum_stock: number
  maximum_stock: number
  reorder_point: number
  is_active: boolean
  created_at: string
  updated_at: string
  current_stock?: number
}

export interface ProductCreate {
  name: string
  description?: string
  sku: string
  category: string
  price: number
  cost: number
  supplier?: string
  minimum_stock: number
  maximum_stock: number
  reorder_point: number
  is_active?: boolean
}

export interface ProductUpdate {
  name?: string
  description?: string
  category?: string
  price?: number
  cost?: number
  supplier?: string
  minimum_stock?: number
  maximum_stock?: number
  reorder_point?: number
  is_active?: boolean
}

export interface ProductFilters {
  category?: string
  search?: string
  is_active?: boolean
  min_price?: number
  max_price?: number
  low_stock?: boolean
  skip?: number
  limit?: number
}

export interface StockInfo {
  product_id: number
  current_stock: number
  reserved_stock: number
  available_stock: number
  last_updated: string
}

export interface InitialStock {
  quantity: number
  location: string
  notes?: string
}

export const productService = {
  // Get all products with optional filters
  getProducts: async (filters?: ProductFilters): Promise<Product[]> => {
    const params = new URLSearchParams()
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString())
        }
      })
    }
    
    const queryString = params.toString()
    return apiRequest.get(`/products${queryString ? `?${queryString}` : ''}`)
  },

  // Get product by ID
  getProduct: async (id: number): Promise<Product> => {
    return apiRequest.get(`/products/${id}`)
  },

  // Create new product
  createProduct: async (productData: ProductCreate): Promise<Product> => {
    return apiRequest.post('/products', productData)
  },

  // Update product
  updateProduct: async (id: number, productData: ProductUpdate): Promise<Product> => {
    return apiRequest.put(`/products/${id}`, productData)
  },

  // Delete product
  deleteProduct: async (id: number): Promise<{ message: string }> => {
    return apiRequest.delete(`/products/${id}`)
  },

  // Get product stock information
  getProductStock: async (id: number): Promise<StockInfo> => {
    return apiRequest.get(`/products/${id}/stock`)
  },

  // Set initial stock for a product
  setInitialStock: async (id: number, stockData: InitialStock): Promise<{ message: string }> => {
    return apiRequest.post(`/products/${id}/initial-stock`, stockData)
  },

  // Get unique categories
  getCategories: async (): Promise<string[]> => {
    return apiRequest.get('/products/categories/list')
  },

  // Create new category
  createCategory: async (categoryName: string): Promise<{ message: string }> => {
    return apiRequest.post('/products/categories', null, {
      params: { category_name: categoryName }
    })
  },

  // Search products
  searchProducts: async (query: string, limit?: number): Promise<Product[]> => {
    const params = new URLSearchParams()
    params.append('search', query)
    if (limit) {
      params.append('limit', limit.toString())
    }
    
    return apiRequest.get(`/products?${params.toString()}`)
  },

  // Get low stock products
  getLowStockProducts: async (): Promise<Product[]> => {
    return apiRequest.get('/products?low_stock=true')
  },

  // Get products by category
  getProductsByCategory: async (category: string): Promise<Product[]> => {
    return apiRequest.get(`/products?category=${encodeURIComponent(category)}`)
  },

  // Bulk update products
  bulkUpdateProducts: async (updates: Array<{ id: number; data: ProductUpdate }>): Promise<{ message: string; updated_count: number }> => {
    return apiRequest.put('/products/bulk-update', { updates })
  },

  // Export products to CSV
  exportProducts: async (filters?: ProductFilters): Promise<Blob> => {
    const params = new URLSearchParams()
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString())
        }
      })
    }
    
    const queryString = params.toString()
    return apiRequest.get(`/products/export${queryString ? `?${queryString}` : ''}`, {
      responseType: 'blob',
    })
  },

  // Import products from CSV
  importProducts: async (file: File): Promise<{ message: string; imported_count: number; errors: string[] }> => {
    const formData = new FormData()
    formData.append('file', file)
    
    return apiRequest.post('/products/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
}