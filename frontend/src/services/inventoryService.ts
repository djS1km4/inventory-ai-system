import { apiRequest } from './api'

export interface InventoryMovement {
  id: number
  product_id: number
  movement_type: 'IN' | 'OUT' | 'ADJUSTMENT' | 'TRANSFER'
  quantity: number
  location: string
  reference_number?: string
  notes?: string
  created_by: number
  created_at: string
  product?: {
    id: number
    name: string
    sku: string
  }
  user?: {
    id: number
    name: string
  }
}

export interface InventoryMovementCreate {
  product_id: number
  movement_type: 'IN' | 'OUT' | 'ADJUSTMENT' | 'TRANSFER'
  quantity: number
  location: string
  reference_number?: string
  notes?: string
}

export interface InventoryLevel {
  id: number
  product_id: number
  location: string
  quantity: number
  reserved_quantity: number
  available_quantity: number
  last_updated: string
  product?: {
    id: number
    name: string
    sku: string
    minimum_stock: number
    maximum_stock: number
    reorder_point: number
  }
}

export interface StockAdjustment {
  product_id: number
  location: string
  new_quantity: number
  reason: string
  notes?: string
}

export interface StockTransfer {
  product_id: number
  from_location: string
  to_location: string
  quantity: number
  notes?: string
}

export interface InventoryFilters {
  product_id?: number
  location?: string
  movement_type?: string
  start_date?: string
  end_date?: string
  skip?: number
  limit?: number
}

export interface LocationStock {
  location: string
  total_products: number
  total_value: number
  low_stock_items: number
}

export interface InventoryAlert {
  id: number
  product_id: number
  alert_type: 'LOW_STOCK' | 'OUT_OF_STOCK' | 'OVERSTOCK' | 'EXPIRING'
  message: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  is_resolved: boolean
  created_at: string
  product?: {
    id: number
    name: string
    sku: string
  }
}

export const inventoryService = {
  // Get inventory movements with filters
  getMovements: async (filters?: InventoryFilters): Promise<InventoryMovement[]> => {
    const params = new URLSearchParams()
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString())
        }
      })
    }
    
    const queryString = params.toString()
    return apiRequest.get(`/inventory/movements${queryString ? `?${queryString}` : ''}`)
  },

  // Get movement by ID
  getMovement: async (id: number): Promise<InventoryMovement> => {
    return apiRequest.get(`/inventory/movements/${id}`)
  },

  // Create new inventory movement
  createMovement: async (movementData: InventoryMovementCreate): Promise<InventoryMovement> => {
    return apiRequest.post('/inventory/movements', movementData)
  },

  // Get current inventory levels
  getInventoryLevels: async (location?: string): Promise<InventoryLevel[]> => {
    const params = location ? `?location=${encodeURIComponent(location)}` : ''
    return apiRequest.get(`/inventory/stock${params}`)
  },

  // Get inventory level for specific product and location
  getProductInventory: async (productId: number, location?: string): Promise<InventoryLevel[]> => {
    const params = location ? `?location=${encodeURIComponent(location)}` : ''
    return apiRequest.get(`/inventory/products/${productId}${params}`)
  },

  // Adjust stock quantity
  adjustStock: async (adjustmentData: StockAdjustment): Promise<InventoryMovement> => {
    return apiRequest.post('/inventory/adjust', adjustmentData)
  },

  // Transfer stock between locations
  transferStock: async (transferData: StockTransfer): Promise<InventoryMovement> => {
    return apiRequest.post('/inventory/transfer', transferData)
  },

  // Receive stock (IN movement)
  receiveStock: async (productId: number, quantity: number, location: string, referenceNumber?: string, notes?: string): Promise<InventoryMovement> => {
    return apiRequest.post('/inventory/receive', {
      product_id: productId,
      quantity,
      location,
      reference_number: referenceNumber,
      notes,
    })
  },

  // Issue stock (OUT movement)
  issueStock: async (productId: number, quantity: number, location: string, referenceNumber?: string, notes?: string): Promise<InventoryMovement> => {
    return apiRequest.post('/inventory/issue', {
      product_id: productId,
      quantity,
      location,
      reference_number: referenceNumber,
      notes,
    })
  },

  // Get available locations
  getLocations: async (): Promise<string[]> => {
    return apiRequest.get('/inventory/locations')
  },

  // Get stock summary by location
  getLocationSummary: async (): Promise<LocationStock[]> => {
    return apiRequest.get('/inventory/locations/summary')
  },

  // Get inventory alerts
  getAlerts: async (resolved?: boolean): Promise<InventoryAlert[]> => {
    const params = resolved !== undefined ? `?resolved=${resolved}` : ''
    return apiRequest.get(`/inventory/alerts${params}`)
  },

  // Resolve inventory alert
  resolveAlert: async (alertId: number): Promise<{ message: string }> => {
    return apiRequest.put(`/inventory/alerts/${alertId}/resolve`)
  },

  // Get low stock items
  getLowStockItems: async (location?: string): Promise<InventoryLevel[]> => {
    const params = location ? `?location=${encodeURIComponent(location)}` : ''
    return apiRequest.get(`/inventory/low-stock${params}`)
  },

  // Get out of stock items
  getOutOfStockItems: async (location?: string): Promise<InventoryLevel[]> => {
    const params = location ? `?location=${encodeURIComponent(location)}` : ''
    return apiRequest.get(`/inventory/out-of-stock${params}`)
  },

  // Get inventory valuation
  getInventoryValuation: async (location?: string): Promise<{ total_value: number; total_cost: number; total_items: number; by_category: any[] }> => {
    const params = location ? `?location=${encodeURIComponent(location)}` : ''
    return apiRequest.get(`/inventory/valuation${params}`)
  },

  // Get inventory turnover report
  getTurnoverReport: async (startDate: string, endDate: string, location?: string): Promise<any[]> => {
    const params = new URLSearchParams()
    params.append('start_date', startDate)
    params.append('end_date', endDate)
    if (location) {
      params.append('location', location)
    }
    
    return apiRequest.get(`/inventory/turnover?${params.toString()}`)
  },

  // Export inventory report
  exportInventoryReport: async (location?: string, format: 'csv' | 'excel' = 'csv'): Promise<Blob> => {
    const params = new URLSearchParams()
    params.append('format', format)
    if (location) {
      params.append('location', location)
    }
    
    return apiRequest.get(`/inventory/export?${params.toString()}`, {
      responseType: 'blob',
    })
  },

  // Bulk stock adjustment
  bulkAdjustStock: async (adjustments: StockAdjustment[]): Promise<{ message: string; processed_count: number; errors: string[] }> => {
    return apiRequest.post('/inventory/bulk-adjust', { adjustments })
  },
}