import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-hot-toast';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArchiveBoxIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { locationService, Location, LocationCreate, LocationUpdate, LocationSummary } from '@/services/locationService';

interface LocationFormData {
  code: string;
  name: string;
  description: string;
  address: string;
  capacity: string;
  location_type: string;
  manager_name: string;
  manager_email: string;
  phone: string;
}

export const Locations: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  
  const [formData, setFormData] = useState<LocationFormData>({
    code: '',
    name: '',
    description: '',
    address: '',
    capacity: '',
    location_type: 'WAREHOUSE',
    manager_name: '',
    manager_email: '',
    phone: ''
  });

  // Queries
  const { data: locationsSummary, isLoading } = useQuery({
    queryKey: ['locations-summary', !showInactive],
    queryFn: () => locationService.getLocationsSummary(!showInactive)
  });

  const { data: locations } = useQuery({
    queryKey: ['locations', !showInactive, filterType],
    queryFn: () => locationService.getLocations(!showInactive, filterType || undefined)
  });

  // Mutations
  const createLocationMutation = useMutation({
    mutationFn: (data: LocationCreate) => locationService.createLocation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['locations-summary'] });
      toast.success('Location created successfully');
      setShowCreateModal(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create location');
    }
  });

  const updateLocationMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: LocationUpdate }) => 
      locationService.updateLocation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['locations-summary'] });
      toast.success('Location updated successfully');
      setShowEditModal(false);
      setSelectedLocation(null);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update location');
    }
  });

  const deleteLocationMutation = useMutation({
    mutationFn: (locationId: number) => locationService.deleteLocation(locationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['locations-summary'] });
      toast.success('Location deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete location');
    }
  });

  const activateLocationMutation = useMutation({
    mutationFn: (locationId: number) => locationService.activateLocation(locationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['locations-summary'] });
      toast.success('Location activated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to activate location');
    }
  });

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      description: '',
      address: '',
      capacity: '',
      location_type: 'WAREHOUSE',
      manager_name: '',
      manager_email: '',
      phone: ''
    });
  };

  const handleCreate = () => {
    const createData: LocationCreate = {
      code: formData.code,
      name: formData.name,
      description: formData.description || undefined,
      address: formData.address || undefined,
      capacity: formData.capacity ? parseFloat(formData.capacity) : undefined,
      location_type: formData.location_type,
      manager_name: formData.manager_name || undefined,
      manager_email: formData.manager_email || undefined,
      phone: formData.phone || undefined
    };
    createLocationMutation.mutate(createData);
  };

  const handleEdit = (location: Location) => {
    setSelectedLocation(location);
    setFormData({
      code: location.code,
      name: location.name,
      description: location.description || '',
      address: location.address || '',
      capacity: location.capacity?.toString() || '',
      location_type: location.location_type,
      manager_name: location.manager_name || '',
      manager_email: location.manager_email || '',
      phone: location.phone || ''
    });
    setShowEditModal(true);
  };

  const handleUpdate = () => {
    if (!selectedLocation) return;
    
    const updateData: LocationUpdate = {
      name: formData.name,
      description: formData.description || undefined,
      address: formData.address || undefined,
      capacity: formData.capacity ? parseFloat(formData.capacity) : undefined,
      location_type: formData.location_type,
      manager_name: formData.manager_name || undefined,
      manager_email: formData.manager_email || undefined,
      phone: formData.phone || undefined
    };
    updateLocationMutation.mutate({ id: selectedLocation.id, data: updateData });
  };

  const handleDelete = (locationId: number) => {
    if (window.confirm('Are you sure you want to delete this location?')) {
      deleteLocationMutation.mutate(locationId);
    }
  };

  const handleActivate = (locationId: number) => {
    activateLocationMutation.mutate(locationId);
  };

  const filteredSummary = locationsSummary?.filter(location => {
    const matchesSearch = location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         location.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !filterType || location.location_type === filterType;
    return matchesSearch && matchesType;
  });

  const getLocationTypeIcon = (type: string) => {
    switch (type) {
      case 'WAREHOUSE':
        return <ArchiveBoxIcon className="h-5 w-5" />;
      case 'STORE':
        return <BuildingOfficeIcon className="h-5 w-5" />;
      case 'DISTRIBUTION_CENTER':
        return <MapPinIcon className="h-5 w-5" />;
      default:
        return <BuildingOfficeIcon className="h-5 w-5" />;
    }
  };

  const getLocationTypeColor = (type: string) => {
    switch (type) {
      case 'WAREHOUSE':
        return 'bg-blue-100 text-blue-800';
      case 'STORE':
        return 'bg-green-100 text-green-800';
      case 'DISTRIBUTION_CENTER':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Location Management</h1>
            <p className="text-gray-600">Manage warehouse locations and storage facilities</p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            leftIcon={<PlusIcon className="h-4 w-4" />}
          >
            Add Location
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="flex-1">
                <Input
                  placeholder="Search locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="sm:w-48">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  <option value="">All Types</option>
                  <option value="WAREHOUSE">Warehouse</option>
                  <option value="STORE">Store</option>
                  <option value="DISTRIBUTION_CENTER">Distribution Center</option>
                </select>
              </div>
              <div className="flex items-center">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={showInactive}
                    onChange={(e) => setShowInactive(e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Show inactive</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Locations Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSummary?.map((location) => (
              <Card key={location.id} className={`${!location.is_active ? 'opacity-60' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getLocationTypeIcon(location.location_type)}
                      <CardTitle className="text-lg">{location.name}</CardTitle>
                    </div>
                    <div className="flex items-center space-x-1">
                      {location.is_active ? (
                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                      ) : (
                        <XCircleIcon className="h-5 w-5 text-red-500" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLocationTypeColor(location.location_type)}`}>
                      {location.location_type.replace('_', ' ')}
                    </span>
                    <span className="text-sm text-gray-500">({location.code})</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Products:</span>
                      <span className="font-medium">{location.total_products}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total Stock:</span>
                      <span className="font-medium">{location.total_stock}</span>
                    </div>
                    {location.capacity_used !== null && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Capacity:</span>
                          <span className="font-medium">{location.capacity_used?.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              location.capacity_used > 90 ? 'bg-red-500' :
                              location.capacity_used > 70 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(100, location.capacity_used)}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-end space-x-2 mt-4 pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const fullLocation = locations?.find(l => l.id === location.id);
                        if (fullLocation) handleEdit(fullLocation);
                      }}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    {!location.is_active ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleActivate(location.id)}
                        className="text-green-600 hover:text-green-700"
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(location.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create Location Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Create New Location</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Location Code *"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g., MAIN_WAREHOUSE"
                  required
                />
                <Input
                  label="Location Name *"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Main Warehouse"
                  required
                />
                <div className="md:col-span-2">
                  <Input
                    label="Description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description of the location"
                  />
                </div>
                <div className="md:col-span-2">
                  <Input
                    label="Address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Physical address"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Location Type
                  </label>
                  <select
                    value={formData.location_type}
                    onChange={(e) => setFormData({ ...formData, location_type: e.target.value })}
                    className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="WAREHOUSE">Warehouse</option>
                    <option value="STORE">Store</option>
                    <option value="DISTRIBUTION_CENTER">Distribution Center</option>
                    <option value="OFFICE">Office</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <Input
                  label="Capacity (cubic meters)"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  placeholder="Storage capacity"
                />
                <Input
                  label="Manager Name"
                  value={formData.manager_name}
                  onChange={(e) => setFormData({ ...formData, manager_name: e.target.value })}
                  placeholder="Location manager"
                />
                <Input
                  label="Manager Email"
                  type="email"
                  value={formData.manager_email}
                  onChange={(e) => setFormData({ ...formData, manager_email: e.target.value })}
                  placeholder="manager@company.com"
                />
                <Input
                  label="Phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+1-555-0123"
                />
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreate}
                  loading={createLocationMutation.isPending}
                  disabled={!formData.code || !formData.name}
                >
                  Create Location
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Location Modal */}
      {showEditModal && selectedLocation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Edit Location</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Location Code"
                  value={formData.code}
                  disabled
                  className="bg-gray-50"
                />
                <Input
                  label="Location Name *"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                <div className="md:col-span-2">
                  <Input
                    label="Description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Input
                    label="Address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Location Type
                  </label>
                  <select
                    value={formData.location_type}
                    onChange={(e) => setFormData({ ...formData, location_type: e.target.value })}
                    className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="WAREHOUSE">Warehouse</option>
                    <option value="STORE">Store</option>
                    <option value="DISTRIBUTION_CENTER">Distribution Center</option>
                    <option value="OFFICE">Office</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <Input
                  label="Capacity (cubic meters)"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                />
                <Input
                  label="Manager Name"
                  value={formData.manager_name}
                  onChange={(e) => setFormData({ ...formData, manager_name: e.target.value })}
                />
                <Input
                  label="Manager Email"
                  type="email"
                  value={formData.manager_email}
                  onChange={(e) => setFormData({ ...formData, manager_email: e.target.value })}
                />
                <Input
                  label="Phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedLocation(null);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdate}
                  loading={updateLocationMutation.isPending}
                  disabled={!formData.name}
                >
                  Update Location
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};