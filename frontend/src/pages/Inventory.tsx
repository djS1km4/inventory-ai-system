import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Input } from '../components/UI/Input';
import { LocationSelect, LocationSelectEnhanced } from '../components/UI/LocationSelect';
import { inventoryService, InventoryMovement } from '../services/inventoryService';
import { productService, Product } from '../services/productService';
import { locationService, Location } from '../services/locationService';
import {
  CubeIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ArrowRightIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

interface StockAdjustmentForm {
  productId: string;
  locationId: string;
  quantity: number;
  reason: string;
  notes?: string;
}

interface StockTransferForm {
  productId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  notes?: string;
}

export const Inventory: React.FC = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [adjustmentForm, setAdjustmentForm] = useState<StockAdjustmentForm>({
    productId: '',
    locationId: '',
    quantity: 0,
    reason: '',
    notes: '',
  });
  const [transferForm, setTransferForm] = useState<StockTransferForm>({
    productId: '',
    fromLocationId: '',
    toLocationId: '',
    quantity: 0,
    notes: '',
  });

  const queryClient = useQueryClient();

  // Fetch inventory levels
  const { data: inventoryLevels, isLoading: levelsLoading } = useQuery({
    queryKey: ['inventory-levels', selectedLocation],
    queryFn: () => inventoryService.getInventoryLevels(selectedLocation || undefined)
  });

  // Fetch recent movements
  const { data: recentMovements, isLoading: movementsLoading } = useQuery({
    queryKey: ['inventory-movements', { limit: 10 }],
    queryFn: () => inventoryService.getMovements({ limit: 10 })
  });

  // Fetch locations
  const { data: locations } = useQuery({
    queryKey: ['locations'],
    queryFn: () => locationService.getLocations(true) // Only active locations
  });

  // Fetch products for dropdowns
  const { data: products } = useQuery({
    queryKey: ['products-list'],
    queryFn: () => productService.getProducts({ limit: 1000 })
  });

  // Fetch alerts
  const { data: alerts } = useQuery({
    queryKey: ['inventory-alerts'],
    queryFn: () => inventoryService.getAlerts()
  });

  // Stock adjustment mutation
  const adjustStockMutation = useMutation({
    mutationFn: (data: StockAdjustmentForm) => inventoryService.adjustStock({
      product_id: parseInt(data.productId),
      location: data.locationId,
      new_quantity: data.quantity,
      reason: data.reason,
      notes: data.notes,
    }),
    onSuccess: () => {
      toast.success('Stock adjustment completed successfully');
      queryClient.invalidateQueries({ queryKey: ['inventory-levels'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
      setShowAdjustmentModal(false);
      setAdjustmentForm({
        productId: '',
        locationId: '',
        quantity: 0,
        reason: '',
        notes: '',
      });
    },
    onError: () => {
      toast.error('Failed to adjust stock');
    },
  });

  // Stock transfer mutation
  const transferStockMutation = useMutation({
    mutationFn: (data: StockTransferForm) => inventoryService.transferStock({
      product_id: parseInt(data.productId),
      from_location: data.fromLocationId,
      to_location: data.toLocationId,
      quantity: data.quantity,
      notes: data.notes,
    }),
    onSuccess: () => {
      toast.success('Stock transfer completed successfully');
      queryClient.invalidateQueries({ queryKey: ['inventory-levels'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
      setShowTransferModal(false);
      setTransferForm({
        productId: '',
        fromLocationId: '',
        toLocationId: '',
        quantity: 0,
        notes: '',
      });
    },
    onError: () => {
      toast.error('Failed to transfer stock');
    },
  });

  const handleAdjustment = () => {
    if (!adjustmentForm.productId || !adjustmentForm.locationId || !adjustmentForm.reason) {
      toast.error('Please fill in all required fields');
      return;
    }
    adjustStockMutation.mutate(adjustmentForm);
  };

  const handleTransfer = () => {
    if (!transferForm.productId || !transferForm.fromLocationId || !transferForm.toLocationId) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (transferForm.fromLocationId === transferForm.toLocationId) {
      toast.error('Source and destination locations must be different');
      return;
    }
    transferStockMutation.mutate(transferForm);
  };

  const getStockStatusColor = (currentStock: number, minStock: number) => {
    if (currentStock === 0) return 'text-red-600';
    if (currentStock <= minStock) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'IN':
        return <ArrowUpIcon className="h-4 w-4 text-green-600" />;
      case 'OUT':
        return <ArrowDownIcon className="h-4 w-4 text-red-600" />;
      case 'TRANSFER':
        return <ArrowRightIcon className="h-4 w-4 text-blue-600" />;
      default:
        return <CubeIcon className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('inventory.title')}</h1>
            <p className="mt-1 text-sm text-gray-500">
              {t('inventory.subtitle')}
            </p>
          </div>
          <div className="mt-4 flex space-x-3 sm:mt-0">
            <Button
              onClick={() => setShowAdjustmentModal(true)}
              leftIcon={<AdjustmentsHorizontalIcon className="h-4 w-4" />}
            >
              {t('inventory.adjustStock')}
            </Button>
            <Button
              onClick={() => setShowTransferModal(true)}
              leftIcon={<ArrowRightIcon className="h-4 w-4" />}
              variant="outline"
            >
              {t('inventory.transferStock')}
            </Button>
          </div>
        </div>

        {/* Alerts */}
        {alerts && alerts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-yellow-600">
                <ExclamationTriangleIcon className="mr-2 h-5 w-5" />
                {t('inventory.alerts')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {alerts.slice(0, 5).map((alert, index) => (
                  <div key={index} className="flex items-center justify-between rounded-lg bg-yellow-50 p-3">
                    <div>
                      <p className="font-medium text-yellow-800">{alert.message}</p>
                      <p className="text-sm text-yellow-600">{alert.product?.name}</p>
                    </div>
                    <span className="text-sm text-yellow-600">{alert.severity}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="flex-1">
                <Input
                  placeholder={t('inventory.searchProducts')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  leftIcon={<MagnifyingGlassIcon className="h-4 w-4" />}
                />
              </div>
              <div className="sm:w-64">
                <LocationSelectEnhanced
                  locations={locations}
                  value={selectedLocation}
                  onChange={setSelectedLocation}
                  placeholder="Filter by location"
                  showAllOption={true}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Inventory Levels */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Current Stock Levels</CardTitle>
              </CardHeader>
              <CardContent>
                {levelsLoading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Product
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Location
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Current Stock
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Min Stock
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {inventoryLevels?.map((level) => (
                          <tr key={`${level.product_id}-${level.location}`}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {level.product?.name || 'Unknown Product'}
                              </div>
                              <div className="text-sm text-gray-500">
                                SKU: {level.product?.sku || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {level.location}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`text-sm font-medium ${getStockStatusColor(level.quantity, level.product?.min_stock_level || 0)}`}>
                                {level.quantity}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {level.product?.min_stock_level || 0}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                level.quantity === 0
                                  ? 'bg-red-100 text-red-800'
                                  : level.quantity <= (level.product?.min_stock_level || 0)
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {level.quantity === 0
                                  ? 'Out of Stock'
                                  : level.quantity <= (level.product?.min_stock_level || 0)
                                  ? 'Low Stock'
                                  : 'In Stock'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Movements */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Recent Movements</CardTitle>
              </CardHeader>
              <CardContent>
                {movementsLoading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentMovements?.slice(0, 10).map((movement: InventoryMovement) => (
                      <div key={movement.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        {getMovementIcon(movement.movement_type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {movement.product?.name || 'Unknown Product'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {movement.movement_type} • {movement.quantity} units
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(movement.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Stock Adjustment Modal */}
        {showAdjustmentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Stock Adjustment</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Product
                  </label>
                  <select
                    value={adjustmentForm.productId}
                    onChange={(e) => setAdjustmentForm({ ...adjustmentForm, productId: e.target.value })}
                    className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Select Product</option>
                    {products?.map((product: Product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - {product.sku}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Location
                  </label>
                  <LocationSelect
                    locations={locations}
                    value={adjustmentForm.locationId}
                    onChange={(value) => setAdjustmentForm({ ...adjustmentForm, locationId: value })}
                    placeholder="Select Location"
                    required
                  />
                </div>
                <Input
                  label="Quantity Adjustment"
                  type="number"
                  value={adjustmentForm.quantity}
                  onChange={(e) => setAdjustmentForm({ ...adjustmentForm, quantity: parseInt(e.target.value) || 0 })}
                  placeholder="Enter positive or negative number"
                />
                <Input
                  label="Reason"
                  value={adjustmentForm.reason}
                  onChange={(e) => setAdjustmentForm({ ...adjustmentForm, reason: e.target.value })}
                  placeholder="e.g., Damaged goods, Count correction"
                />
                <Input
                  label="Notes (Optional)"
                  value={adjustmentForm.notes}
                  onChange={(e) => setAdjustmentForm({ ...adjustmentForm, notes: e.target.value })}
                  placeholder="Additional notes"
                />
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowAdjustmentModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAdjustment}
                  loading={adjustStockMutation.isLoading}
                >
                  Adjust Stock
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Stock Transfer Modal */}
        {showTransferModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Stock Transfer</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Product
                  </label>
                  <select
                    value={transferForm.productId}
                    onChange={(e) => setTransferForm({ ...transferForm, productId: e.target.value })}
                    className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Select Product</option>
                    {products?.map((product: Product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - {product.sku}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    From Location
                  </label>
                  <LocationSelect
                    locations={locations}
                    value={transferForm.fromLocationId}
                    onChange={(value) => setTransferForm({ ...transferForm, fromLocationId: value })}
                    placeholder="Select Source Location"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    To Location
                  </label>
                  <LocationSelect
                    locations={locations}
                    value={transferForm.toLocationId}
                    onChange={(value) => setTransferForm({ ...transferForm, toLocationId: value })}
                    placeholder="Select Destination Location"
                    required
                  />
                </div>
                <Input
                  label="Quantity"
                  type="number"
                  value={transferForm.quantity}
                  onChange={(e) => setTransferForm({ ...transferForm, quantity: parseInt(e.target.value) || 0 })}
                  placeholder="Enter quantity to transfer"
                />
                <Input
                  label="Notes (Optional)"
                  value={transferForm.notes}
                  onChange={(e) => setTransferForm({ ...transferForm, notes: e.target.value })}
                  placeholder="Additional notes"
                />
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowTransferModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleTransfer}
                  loading={transferStockMutation.isLoading}
                >
                  Transfer Stock
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};