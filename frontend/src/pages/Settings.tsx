import React, { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Input } from '../components/UI/Input';
import { ThemeSelector } from '../components/ThemeSelector';
import { authService } from "../services/authService";
import { locationService, Location } from '../services/locationService';
import { useApp } from '../contexts/AppContext';
import { useTranslation } from '../hooks/useTranslation';
import { useAuthStore } from '../stores/authStore';
import { toast } from 'react-hot-toast';
import {
  UserIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  BellIcon,
  CogIcon,
  EyeIcon,
  EyeSlashIcon,
  MapPinIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  SwatchIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import UserManagement from '../components/UserManagement';

interface ProfileForm {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  company?: string;
  position?: string;
}

interface PasswordForm {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

interface NotificationSettings {
  email_notifications: boolean;
  push_notifications: boolean;
  low_stock_alerts: boolean;
  order_updates: boolean;
  system_updates: boolean;
}

interface SystemSettings {
  timezone: string;
  date_format: string;
  currency: string;
  language: string;
  items_per_page: number;
}

export const Settings: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const { settings, updateSettings, changeLanguage } = useApp();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState<ProfileForm>({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    company: user?.company || '',
    position: user?.position || '',
  });
  
  const [passwordForm, setPasswordForm] = useState<PasswordForm>({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    email_notifications: true,
    push_notifications: true,
    low_stock_alerts: true,
    order_updates: true,
    system_updates: false,
  });

  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    timezone: 'UTC',
    date_format: 'MM/DD/YYYY',
    currency: settings.currency,
    language: settings.language,
    items_per_page: 25,
  });

  // Location management state
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [locationForm, setLocationForm] = useState({
    name: '',
    code: '',
    location_type: 'warehouse' as const,
    address: '',
    capacity: '',
    manager_name: '',
    manager_email: '',
    phone: '',
    is_active: true,
  });

  // Fetch locations
  const { data: locations, isLoading: locationsLoading } = useQuery({
    queryKey: ['locations'],
    queryFn: () => locationService.getLocations(),
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data: ProfileForm) => authService.updateProfile(data),
    onSuccess: (updatedUser) => {
      toast.success('Profile updated successfully');
      // Update the global user state immediately
      updateUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: (data: PasswordForm) => authService.changePassword({
      current_password: data.current_password,
      new_password: data.new_password,
    }),
    onSuccess: () => {
      toast.success('Password changed successfully');
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: '',
      });
    },
    onError: () => {
      toast.error('Failed to change password');
    },
  });

  // Location mutations
  const createLocationMutation = useMutation({
    mutationFn: (data: any) => locationService.createLocation(data),
    onSuccess: () => {
      toast.success('Location created successfully');
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      setShowLocationModal(false);
      resetLocationForm();
    },
    onError: () => {
      toast.error('Failed to create location');
    },
  });

  const updateLocationMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => locationService.updateLocation(id, data),
    onSuccess: () => {
      toast.success('Location updated successfully');
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      setShowLocationModal(false);
      resetLocationForm();
    },
    onError: () => {
      toast.error('Failed to update location');
    },
  });

  const deleteLocationMutation = useMutation({
    mutationFn: (id: string) => locationService.deleteLocation(id),
    onSuccess: () => {
      toast.success('Location deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['locations'] });
    },
    onError: () => {
      toast.error('Failed to delete location');
    },
  });

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(profileForm);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('New passwords do not match');
      return;
    }
    
    if (passwordForm.new_password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }
    
    changePasswordMutation.mutate(passwordForm);
  };

  const handleNotificationSave = () => {
    // In a real app, this would save to the backend
    toast.success('Notification settings saved');
  };

  const handleSystemSave = () => {
    // In a real app, this would save to the backend
    toast.success('System settings saved');
  };

  // Location management functions
  const resetLocationForm = () => {
    setLocationForm({
      name: '',
      code: '',
      location_type: 'warehouse',
      address: '',
      capacity: '',
      manager_name: '',
      manager_email: '',
      phone: '',
      is_active: true,
    });
    setEditingLocation(null);
  };

  const handleCreateLocation = () => {
    setEditingLocation(null);
    resetLocationForm();
    setShowLocationModal(true);
  };

  const handleEditLocation = (location: Location) => {
    setEditingLocation(location);
    setLocationForm({
      name: location.name,
      code: location.code,
      location_type: location.location_type,
      address: location.address || '',
      capacity: location.capacity?.toString() || '',
      manager_name: location.manager_name || '',
      manager_email: location.manager_email || '',
      phone: location.phone || '',
      is_active: location.is_active,
    });
    setShowLocationModal(true);
  };

  const handleLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const data = {
      ...locationForm,
      capacity: locationForm.capacity ? parseInt(locationForm.capacity) : null,
    };

    if (editingLocation) {
      updateLocationMutation.mutate({ id: editingLocation.id, data });
    } else {
      createLocationMutation.mutate(data);
    }
  };

  const handleDeleteLocation = (id: string) => {
    if (window.confirm('Are you sure you want to delete this location?')) {
      deleteLocationMutation.mutate(id);
    }
  };

  const tabs = [
    { id: 'profile', name: t('settings.profile'), icon: UserIcon },
    { id: 'security', name: t('settings.password'), icon: ShieldCheckIcon },
    { id: 'notifications', name: t('settings.notifications'), icon: BellIcon },
    { id: 'locations', name: 'Locations', icon: MapPinIcon },
    { id: 'users', name: 'Gestión de Usuarios', icon: UsersIcon },
    { id: 'themes', name: 'Themes', icon: SwatchIcon },
    { id: 'system', name: t('settings.system'), icon: CogIcon },
  ];

  return (
    <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('settings.title')}</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="flex flex-col lg:flex-row lg:space-x-6">
          {/* Sidebar */}
          <div className="lg:w-64">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                      activeTab === tab.id
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 mt-6 lg:mt-0">
            {activeTab === 'profile' && (
              <Card>
                <CardHeader>
                  <CardTitle>Profile Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <Input
                        label="First Name"
                        value={profileForm.first_name}
                        onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                        required
                      />
                      <Input
                        label="Last Name"
                        value={profileForm.last_name}
                        onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })}
                        required
                      />
                    </div>
                    
                    <Input
                      label="Email"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      required
                    />
                    
                    <Input
                      label="Phone"
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    />
                    
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <Input
                        label="Company"
                        value={profileForm.company}
                        onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                      />
                      <Input
                        label="Position"
                        value={profileForm.position}
                        onChange={(e) => setProfileForm({ ...profileForm, position: e.target.value })}
                      />
                    </div>

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        loading={updateProfileMutation.isLoading}
                      >
                        Save Changes
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Change Password</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handlePasswordSubmit} className="space-y-6">
                      <Input
                        label="Current Password"
                        type="password"
                        value={passwordForm.current_password}
                        onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                        required
                      />
                      
                      <Input
                        label="New Password"
                        type="password"
                        value={passwordForm.new_password}
                        onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                        required
                        helperText="Password must be at least 8 characters long"
                      />
                      
                      <Input
                        label="Confirm New Password"
                        type="password"
                        value={passwordForm.confirm_password}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                        required
                      />

                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          loading={changePasswordMutation.isLoading}
                        >
                          Change Password
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Two-Factor Authentication</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          Two-factor authentication
                        </p>
                        <p className="text-sm text-gray-500">
                          Add an extra layer of security to your account
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        Enable 2FA
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === 'notifications' && (
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-gray-900">Email Notifications</h4>
                      
                      <div className="space-y-3">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={notificationSettings.email_notifications}
                            onChange={(e) => setNotificationSettings({
                              ...notificationSettings,
                              email_notifications: e.target.checked
                            })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                          />
                          <span className="ml-3 text-sm text-gray-700">
                            General email notifications
                          </span>
                        </label>
                        
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={notificationSettings.low_stock_alerts}
                            onChange={(e) => setNotificationSettings({
                              ...notificationSettings,
                              low_stock_alerts: e.target.checked
                            })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                          />
                          <span className="ml-3 text-sm text-gray-700">
                            Low stock alerts
                          </span>
                        </label>
                        
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={notificationSettings.order_updates}
                            onChange={(e) => setNotificationSettings({
                              ...notificationSettings,
                              order_updates: e.target.checked
                            })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                          />
                          <span className="ml-3 text-sm text-gray-700">
                            Order updates
                          </span>
                        </label>
                        
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={notificationSettings.system_updates}
                            onChange={(e) => setNotificationSettings({
                              ...notificationSettings,
                              system_updates: e.target.checked
                            })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                          />
                          <span className="ml-3 text-sm text-gray-700">
                            System updates and maintenance
                          </span>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-gray-900">Push Notifications</h4>
                      
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={notificationSettings.push_notifications}
                          onChange={(e) => setNotificationSettings({
                            ...notificationSettings,
                            push_notifications: e.target.checked
                          })}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <span className="ml-3 text-sm text-gray-700">
                          Enable push notifications
                        </span>
                      </label>
                    </div>

                    <div className="flex justify-end">
                      <Button onClick={handleNotificationSave}>
                        Save Preferences
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'locations' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Location Management</CardTitle>
                      <Button onClick={handleCreateLocation} size="sm">
                        <PlusIcon className="h-4 w-4 mr-2" />
                        Add Location
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {locationsLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="text-gray-500">Loading locations...</div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {locations && locations.length > 0 ? (
                          locations.map((location) => (
                            <div
                              key={location.id}
                              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                            >
                              <div className="flex-1">
                                <div className="flex items-center space-x-3">
                                  <div className="flex-shrink-0">
                                    <MapPinIcon className="h-8 w-8 text-blue-600" />
                                  </div>
                                  <div>
                                    <h4 className="text-lg font-medium text-gray-900">
                                      {location.name}
                                    </h4>
                                    <p className="text-sm text-gray-500">
                                      {location.code} • {location.location_type.replace('_', ' ')}
                                    </p>
                                    {location.address && (
                                      <p className="text-sm text-gray-500">{location.address}</p>
                                    )}
                                  </div>
                                </div>
                                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                                  {location.manager_name && (
                                    <span>Manager: {location.manager_name}</span>
                                  )}
                                  {location.capacity && (
                                    <span>Capacity: {location.capacity}</span>
                                  )}
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    location.is_active 
                                      ? 'bg-green-100 text-green-800' 
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    {location.is_active ? 'Active' : 'Inactive'}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditLocation(location)}
                                >
                                  <PencilIcon className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteLocation(location.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8">
                            <MapPinIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No locations found</h3>
                            <p className="text-gray-500 mb-4">Get started by creating your first location.</p>
                            <Button onClick={handleCreateLocation}>
                              <PlusIcon className="h-4 w-4 mr-2" />
                              Add Location
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Location Modal */}
                {showLocationModal && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                            {editingLocation ? 'Edit Location' : 'Create New Location'}
                          </h3>
                          <button
                            onClick={() => setShowLocationModal(false)}
                            className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100"
                          >
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>

                        <form onSubmit={handleLocationSubmit} className="space-y-6">
                          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <Input
                              label="Location Name"
                              value={locationForm.name}
                              onChange={(e) => setLocationForm({ ...locationForm, name: e.target.value })}
                              required
                            />
                            
                            <Input
                              label="Location Code"
                              value={locationForm.code}
                              onChange={(e) => setLocationForm({ ...locationForm, code: e.target.value })}
                              required
                            />
                          </div>

                          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Location Type
                              </label>
                              <select
                                value={locationForm.location_type}
                                onChange={(e) => setLocationForm({ ...locationForm, location_type: e.target.value as any })}
                                className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                required
                              >
                                <option value="warehouse">Warehouse</option>
                                <option value="store">Store</option>
                                <option value="distribution_center">Distribution Center</option>
                                <option value="supplier">Supplier</option>
                                <option value="customer">Customer</option>
                              </select>
                            </div>

                            <Input
                              label="Capacity"
                              type="number"
                              value={locationForm.capacity}
                              onChange={(e) => setLocationForm({ ...locationForm, capacity: e.target.value })}
                              placeholder="Optional"
                            />
                          </div>

                          <Input
                            label="Address"
                            value={locationForm.address}
                            onChange={(e) => setLocationForm({ ...locationForm, address: e.target.value })}
                            placeholder="Optional"
                          />

                          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <Input
                              label="Manager Name"
                              value={locationForm.manager_name}
                              onChange={(e) => setLocationForm({ ...locationForm, manager_name: e.target.value })}
                              placeholder="Optional"
                            />
                            
                            <Input
                              label="Manager Email"
                              type="email"
                              value={locationForm.manager_email}
                              onChange={(e) => setLocationForm({ ...locationForm, manager_email: e.target.value })}
                              placeholder="Optional"
                            />
                          </div>

                          <Input
                            label="Phone"
                            value={locationForm.phone}
                            onChange={(e) => setLocationForm({ ...locationForm, phone: e.target.value })}
                            placeholder="Optional"
                          />

                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              id="is_active"
                              checked={locationForm.is_active}
                              onChange={(e) => setLocationForm({ ...locationForm, is_active: e.target.checked })}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                            />
                            <label htmlFor="is_active" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                              Active location
                            </label>
                          </div>

                          <div className="flex justify-end space-x-3">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setShowLocationModal(false)}
                            >
                              Cancel
                            </Button>
                            <Button
                              type="submit"
                              loading={createLocationMutation.isLoading || updateLocationMutation.isLoading}
                            >
                              {editingLocation ? 'Update Location' : 'Create Location'}
                            </Button>
                          </div>
                        </form>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'users' && (
              <UserManagement />
            )}

            {activeTab === 'themes' && (
              <ThemeSelector />
            )}

            {activeTab === 'system' && (
              <Card>
                <CardHeader>
                  <CardTitle>System Preferences</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Timezone
                        </label>
                        <select
                          value={systemSettings.timezone}
                          onChange={(e) => setSystemSettings({ ...systemSettings, timezone: e.target.value })}
                          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                        >
                          <option value="UTC">UTC</option>
                          <option value="America/New_York">Eastern Time</option>
                          <option value="America/Chicago">Central Time</option>
                          <option value="America/Denver">Mountain Time</option>
                          <option value="America/Los_Angeles">Pacific Time</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Date Format
                        </label>
                        <select
                          value={systemSettings.date_format}
                          onChange={(e) => setSystemSettings({ ...systemSettings, date_format: e.target.value })}
                          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                        >
                          <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                          <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                          <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Currency
                        </label>
                        <select
                          value={systemSettings.currency}
                          onChange={(e) => {
                            const newCurrency = e.target.value;
                            setSystemSettings({ ...systemSettings, currency: newCurrency });
                            updateSettings({ currency: newCurrency });
                          }}
                          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                        >
                          <option value="USD">USD - US Dollar</option>
                          <option value="EUR">EUR - Euro</option>
                          <option value="GBP">GBP - British Pound</option>
                          <option value="CAD">CAD - Canadian Dollar</option>
                          <option value="COP">COP - Peso Colombiano</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {t('settings.language')}
                        </label>
                        <select
                          value={systemSettings.language}
                          onChange={(e) => {
                            const newLanguage = e.target.value;
                            setSystemSettings({ ...systemSettings, language: newLanguage });
                            changeLanguage(newLanguage);
                          }}
                          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                        >
                          <option value="en">English</option>
                          <option value="es">Español</option>
                          <option value="fr">Français</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Items per page
                      </label>
                      <select
                        value={systemSettings.items_per_page}
                        onChange={(e) => setSystemSettings({ ...systemSettings, items_per_page: parseInt(e.target.value) })}
                        className="w-full sm:w-32 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                      >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                      </select>
                    </div>

                    <div className="flex justify-end">
                      <Button onClick={handleSystemSave}>
                        Save Settings
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  };