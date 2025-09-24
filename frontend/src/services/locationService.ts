import { apiRequest } from './api';

export interface Location {
  id: number;
  code: string;
  name: string;
  description?: string;
  address?: string;
  capacity?: number;
  is_active: boolean;
  location_type: string;
  manager_name?: string;
  manager_email?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface LocationCreate {
  code: string;
  name: string;
  description?: string;
  address?: string;
  capacity?: number;
  is_active?: boolean;
  location_type?: string;
  manager_name?: string;
  manager_email?: string;
  phone?: string;
}

export interface LocationUpdate {
  name?: string;
  description?: string;
  address?: string;
  capacity?: number;
  is_active?: boolean;
  location_type?: string;
  manager_name?: string;
  manager_email?: string;
  phone?: string;
}

export interface LocationSummary {
  id: number;
  code: string;
  name: string;
  location_type: string;
  is_active: boolean;
  total_products: number;
  total_stock: number;
  capacity_used?: number;
}

export const locationService = {
  // Get all locations
  getLocations: async (activeOnly: boolean = true, locationType?: string): Promise<Location[]> => {
    const params = new URLSearchParams();
    params.append('active_only', activeOnly.toString());
    if (locationType) {
      params.append('location_type', locationType);
    }
    return apiRequest.get(`/locations?${params.toString()}`);
  },

  // Get locations with summary data
  getLocationsSummary: async (activeOnly: boolean = true): Promise<LocationSummary[]> => {
    const params = new URLSearchParams();
    params.append('active_only', activeOnly.toString());
    return apiRequest.get(`/locations/summary?${params.toString()}`);
  },

  // Get location by ID
  getLocation: async (locationId: number): Promise<Location> => {
    return apiRequest.get(`/locations/${locationId}`);
  },

  // Get location by code
  getLocationByCode: async (locationCode: string): Promise<Location> => {
    return apiRequest.get(`/locations/code/${locationCode}`);
  },

  // Create new location
  createLocation: async (locationData: LocationCreate): Promise<Location> => {
    return apiRequest.post('/locations', locationData);
  },

  // Update location
  updateLocation: async (locationId: number, locationData: LocationUpdate): Promise<Location> => {
    return apiRequest.put(`/locations/${locationId}`, locationData);
  },

  // Delete location
  deleteLocation: async (locationId: number): Promise<{ message: string }> => {
    return apiRequest.delete(`/locations/${locationId}`);
  },

  // Activate location
  activateLocation: async (locationId: number): Promise<{ message: string }> => {
    return apiRequest.post(`/locations/${locationId}/activate`);
  },

  // Get inventory for a location
  getLocationInventory: async (locationId: number, skip: number = 0, limit: number = 100) => {
    const params = new URLSearchParams();
    params.append('skip', skip.toString());
    params.append('limit', limit.toString());
    return apiRequest.get(`/locations/${locationId}/inventory?${params.toString()}`);
  },

  // Get location types
  getLocationTypes: () => [
    { value: 'WAREHOUSE', label: 'Warehouse' },
    { value: 'STORE', label: 'Store' },
    { value: 'DISTRIBUTION_CENTER', label: 'Distribution Center' },
    { value: 'OFFICE', label: 'Office' },
    { value: 'OTHER', label: 'Other' }
  ]
};