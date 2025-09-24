import { apiRequest } from './api'

export interface DashboardStats {
  total_products: number
  total_stock_value: number
  low_stock_alerts: number
  weekly_sales: number
  monthly_sales: number
  top_products: Array<{
    product_name: string
    quantity_sold: number
  }>
  last_updated: string
}

export interface SalesAnalytics {
  total_sales: number
  total_revenue: number
  average_order_value: number
  top_selling_products: Array<{
    product_id: number
    product_name: string
    sku: string
    quantity_sold: number
    revenue: number
  }>
  sales_by_category: Array<{
    category: string
    quantity: number
    revenue: number
  }>
  sales_trends: Array<{
    date: string
    sales: number
    revenue: number
  }>
}

export interface InventoryAnalytics {
  total_items: number
  total_value: number
  turnover_rate: number
  average_stock_level: number
  stock_distribution: Array<{
    location: string
    items: number
    value: number
  }>
  category_analysis: Array<{
    category: string
    items: number
    value: number
    turnover_rate: number
  }>
  movement_analysis: Array<{
    movement_type: string
    count: number
    total_quantity: number
  }>
}

export interface PredictiveAnalytics {
  demand_forecast: Array<{
    product_id: number
    product_name: string
    predicted_demand: number
    confidence_score: number
    recommended_stock: number
  }>
  reorder_recommendations: Array<{
    product_id: number
    product_name: string
    current_stock: number
    recommended_order: number
    urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  }>
  trend_analysis: Array<{
    product_id: number
    product_name: string
    trend: 'INCREASING' | 'DECREASING' | 'STABLE'
    growth_rate: number
  }>
}

export interface FinancialAnalytics {
  inventory_value: number
  cost_of_goods_sold: number
  gross_profit: number
  gross_margin: number
  inventory_turnover: number
  days_sales_inventory: number
  carrying_cost: number
  stockout_cost: number
  monthly_trends: Array<{
    month: string
    revenue: number
    cost: number
    profit: number
    margin: number
  }>
}

export interface PerformanceMetrics {
  order_fulfillment_rate: number
  average_fulfillment_time: number
  stockout_frequency: number
  inventory_accuracy: number
  supplier_performance: Array<{
    supplier: string
    on_time_delivery: number
    quality_score: number
    cost_efficiency: number
  }>
  location_performance: Array<{
    location: string
    throughput: number
    accuracy: number
    efficiency_score: number
  }>
}

export interface CustomReport {
  id: number
  name: string
  description: string
  report_type: string
  parameters: any
  schedule?: string
  created_by: number
  created_at: string
  last_run?: string
}

export interface ReportFilters {
  start_date?: string
  end_date?: string
  location?: string
  category?: string
  product_ids?: number[]
  include_inactive?: boolean
}

export const analyticsService = {
  // Get dashboard statistics
  getDashboardStats: async (filters?: ReportFilters): Promise<DashboardStats> => {
    const params = new URLSearchParams()
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v.toString()))
          } else {
            params.append(key, value.toString())
          }
        }
      })
    }
    
    const queryString = params.toString()
    return apiRequest.get(`/analytics/dashboard-metrics${queryString ? `?${queryString}` : ''}`)
  },

  // Get sales analytics
  getSalesAnalytics: async (filters?: ReportFilters): Promise<SalesAnalytics> => {
    const params = new URLSearchParams()
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v.toString()))
          } else {
            params.append(key, value.toString())
          }
        }
      })
    }
    
    const queryString = params.toString()
    return apiRequest.get(`/analytics/sales${queryString ? `?${queryString}` : ''}`)
  },

  // Get inventory analytics
  getInventoryAnalytics: async (filters?: ReportFilters): Promise<InventoryAnalytics> => {
    const params = new URLSearchParams()
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v.toString()))
          } else {
            params.append(key, value.toString())
          }
        }
      })
    }
    
    const queryString = params.toString()
    return apiRequest.get(`/analytics/inventory${queryString ? `?${queryString}` : ''}`)
  },

  // Get predictive analytics
  getPredictiveAnalytics: async (filters?: ReportFilters): Promise<PredictiveAnalytics> => {
    const params = new URLSearchParams()
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v.toString()))
          } else {
            params.append(key, value.toString())
          }
        }
      })
    }
    
    const queryString = params.toString()
    return apiRequest.get(`/analytics/predictive${queryString ? `?${queryString}` : ''}`)
  },

  // Get financial analytics
  getFinancialAnalytics: async (filters?: ReportFilters): Promise<FinancialAnalytics> => {
    const params = new URLSearchParams()
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v.toString()))
          } else {
            params.append(key, value.toString())
          }
        }
      })
    }
    
    const queryString = params.toString()
    return apiRequest.get(`/analytics/financial${queryString ? `?${queryString}` : ''}`)
  },

  // Get performance metrics
  getPerformanceMetrics: async (filters?: ReportFilters): Promise<PerformanceMetrics> => {
    const params = new URLSearchParams()
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v.toString()))
          } else {
            params.append(key, value.toString())
          }
        }
      })
    }
    
    const queryString = params.toString()
    return apiRequest.get(`/analytics/performance${queryString ? `?${queryString}` : ''}`)
  },

  // Get custom reports
  getCustomReports: async (): Promise<CustomReport[]> => {
    return apiRequest.get('/analytics/reports')
  },

  // Create custom report
  createCustomReport: async (reportData: Omit<CustomReport, 'id' | 'created_by' | 'created_at' | 'last_run'>): Promise<CustomReport> => {
    return apiRequest.post('/analytics/reports', reportData)
  },

  // Update custom report
  updateCustomReport: async (id: number, reportData: Partial<CustomReport>): Promise<CustomReport> => {
    return apiRequest.put(`/analytics/reports/${id}`, reportData)
  },

  // Delete custom report
  deleteCustomReport: async (id: number): Promise<{ message: string }> => {
    return apiRequest.delete(`/analytics/reports/${id}`)
  },

  // Run custom report
  runCustomReport: async (id: number): Promise<any> => {
    return apiRequest.post(`/analytics/reports/${id}/run`)
  },

  // Export analytics data
  exportAnalytics: async (reportType: string, filters?: ReportFilters, format: 'csv' | 'excel' | 'pdf' = 'csv'): Promise<Blob> => {
    const params = new URLSearchParams()
    params.append('format', format)
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v.toString()))
          } else {
            params.append(key, value.toString())
          }
        }
      })
    }
    
    return apiRequest.get(`/analytics/${reportType}/export?${params.toString()}`, {
      responseType: 'blob',
    })
  },

  // Get ABC analysis
  getABCAnalysis: async (filters?: ReportFilters): Promise<Array<{
    product_id: number
    product_name: string
    sku: string
    category: string
    abc_class: 'A' | 'B' | 'C'
    revenue_contribution: number
    cumulative_percentage: number
  }>> => {
    const params = new URLSearchParams()
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v.toString()))
          } else {
            params.append(key, value.toString())
          }
        }
      })
    }
    
    const queryString = params.toString()
    return apiRequest.get(`/analytics/abc-analysis${queryString ? `?${queryString}` : ''}`)
  },

  // Get seasonal analysis
  getSeasonalAnalysis: async (productId?: number): Promise<Array<{
    month: number
    average_demand: number
    seasonal_index: number
    trend: 'HIGH' | 'MEDIUM' | 'LOW'
  }>> => {
    const params = productId ? `?product_id=${productId}` : ''
    return apiRequest.get(`/analytics/seasonal${params}`)
  },
}