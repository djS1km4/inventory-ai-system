import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { analyticsService } from '../services/analyticsService';
import { locationService, Location } from '../services/locationService';
import { LocationSelectEnhanced } from '../components/UI/LocationSelect';
import { useApp } from '../contexts/AppContext';
import {
  ArrowTrendingUpIcon,
  CurrencyDollarIcon,
  CubeIcon,
  ExclamationTriangleIcon,
  DocumentArrowDownIcon,
  CalendarIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

interface DateRange {
  start: string;
  end: string;
}

export const Analytics: React.FC = () => {
  const { t } = useTranslation();
  const { formatCurrency } = useApp();
  const [dateRange, setDateRange] = useState<DateRange>({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    end: new Date().toISOString().split('T')[0], // today
  });
  const [selectedLocation, setSelectedLocation] = useState<string>('');

  // Fetch locations
  const { data: locations } = useQuery({
    queryKey: ['locations'],
    queryFn: () => locationService.getLocations(true), // Only active locations
    retry: 2,
    retryDelay: 1000,
    onError: (error) => console.error('Locations error:', error)
  });

  // Fetch dashboard stats
  const { data: dashboardStats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats', dateRange],
    queryFn: () => analyticsService.getDashboardStats({
      start_date: dateRange.start,
      end_date: dateRange.end,
    }),
    retry: 2,
    retryDelay: 1000,
    onError: (error) => console.error('Dashboard stats error:', error)
  });

  // Fetch sales analytics
  const { data: salesAnalytics, isLoading: salesLoading } = useQuery({
    queryKey: ['sales-analytics', dateRange],
    queryFn: () => analyticsService.getSalesAnalytics({
      start_date: dateRange.start,
      end_date: dateRange.end,
    }),
    retry: 2,
    retryDelay: 1000,
    onError: (error) => console.error('Sales analytics error:', error)
  });

  // Fetch inventory analytics
  const { data: inventoryAnalytics, isLoading: inventoryLoading } = useQuery({
    queryKey: ['inventory-analytics', dateRange],
    queryFn: () => analyticsService.getInventoryAnalytics({
      start_date: dateRange.start,
      end_date: dateRange.end,
    }),
    retry: 2,
    retryDelay: 1000,
    onError: (error) => console.error('Inventory analytics error:', error)
  });

  // Fetch predictive analytics
  const { data: predictiveAnalytics, isLoading: predictiveLoading } = useQuery({
    queryKey: ['predictive-analytics'],
    queryFn: () => analyticsService.getPredictiveAnalytics(),
    retry: 2,
    retryDelay: 1000,
    onError: (error) => console.error('Predictive analytics error:', error)
  });

  // Fetch financial analytics
  const { data: financialAnalytics, isLoading: financialLoading } = useQuery({
    queryKey: ['financial-analytics', dateRange],
    queryFn: () => analyticsService.getFinancialAnalytics({
      start_date: dateRange.start,
      end_date: dateRange.end,
    }),
    retry: 2,
    retryDelay: 1000,
    onError: (error) => console.error('Financial analytics error:', error)
  });





  const exportReport = async (type: 'sales' | 'inventory' | 'financial') => {
    try {
      await analyticsService.exportAnalytics(type, {
        start_date: dateRange.start,
        end_date: dateRange.end,
      });
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('analytics.title')}</h1>
            <p className="mt-1 text-sm text-gray-500">
              {t('analytics.subtitle')}
            </p>
          </div>
          <div className="mt-4 flex flex-col space-y-3 sm:mt-0 sm:flex-row sm:space-y-0 sm:space-x-3">
            <div className="flex items-center space-x-2">
              <CalendarIcon className="h-4 w-4 text-gray-500" />
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="rounded-md border border-gray-300 px-3 py-1 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <span className="text-gray-500">{t('common.to')}</span>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="rounded-md border border-gray-300 px-3 py-1 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <div className="sm:w-64">
              <LocationSelectEnhanced
                locations={locations}
                value={selectedLocation}
                onChange={setSelectedLocation}
                placeholder="All Locations"
                showAllOption={true}
              />
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        {statsLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">{t('analytics.totalProducts')}</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dashboardStats?.total_products || 0}
                    </p>
                    <p className="text-sm text-gray-500">
                      {t('analytics.activeProducts')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CubeIcon className="h-8 w-8 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">{t('analytics.totalProducts')}</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dashboardStats?.total_products || 0}
                    </p>

                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ArrowTrendingUpIcon className="h-8 w-8 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">{t('analytics.inventoryValue')}</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(dashboardStats?.total_value || 0)}
                    </p>

                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ExclamationTriangleIcon className="h-8 w-8 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Low Stock Items</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dashboardStats?.low_stock_items || 0}
                    </p>
                    <p className="text-sm text-yellow-600">Requires attention</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Sales Analytics */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{t('analytics.salesAnalytics')}</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => exportReport('sales')}
                leftIcon={<DocumentArrowDownIcon className="h-4 w-4" />}
              >
                {t('analytics.export')}
              </Button>
            </CardHeader>
            <CardContent>
              {salesLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-32 bg-gray-200 rounded"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">{t('analytics.totalSales')}</p>
                      <p className="text-lg font-semibold">
                        {formatCurrency(salesAnalytics?.total_sales || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">{t('analytics.averageOrderValue')}</p>
                      <p className="text-lg font-semibold">
                        {formatCurrency(salesAnalytics?.average_order_value || 0)}
                      </p>
                    </div>
                  </div>
                  
                  {/* Top Products */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Top Selling Products</h4>
                    <div className="space-y-2">
                      {salesAnalytics?.top_selling_products?.slice(0, 5).map((product: any, index: number) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">{product.product_name}</span>
                          <span className="text-sm font-medium">{product.quantity_sold} sold</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Inventory Analytics */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Inventory Analytics</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => exportReport('inventory')}
                leftIcon={<DocumentArrowDownIcon className="h-4 w-4" />}
              >
                Export
              </Button>
            </CardHeader>
            <CardContent>
              {inventoryLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-32 bg-gray-200 rounded"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Turnover Rate</p>
                      <p className="text-lg font-semibold">
                        {inventoryAnalytics?.turnover_rate?.toFixed(2) || 0}x
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Turnover Rate</p>
                      <p className="text-lg font-semibold">
                        {inventoryAnalytics?.turnover_rate?.toFixed(2) || 0}
                      </p>
                    </div>
                  </div>

                  {/* Stock Distribution */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Stock Distribution</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Total Items</span>
                        <span className="text-sm font-medium text-green-600">
                          {inventoryAnalytics?.total_items || 0}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Average Stock Level</span>
                        <span className="text-sm font-medium text-blue-600">
                          {inventoryAnalytics?.average_stock_level?.toFixed(2) || 0}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Total Value</span>
                        <span className="text-sm font-medium text-purple-600">
                          {formatCurrency(inventoryAnalytics?.total_value || 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Financial Analytics */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Financial Analytics</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => exportReport('financial')}
                leftIcon={<DocumentArrowDownIcon className="h-4 w-4" />}
              >
                Export
              </Button>
            </CardHeader>
            <CardContent>
              {financialLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-32 bg-gray-200 rounded"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Gross Profit</p>
                      <p className="text-lg font-semibold">
                        {formatCurrency(financialAnalytics?.gross_profit || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Gross Margin</p>
                      <p className="text-lg font-semibold">
                        {financialAnalytics?.gross_margin?.toFixed(1) || 0}%
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">COGS</p>
                      <p className="text-lg font-semibold">
                        {formatCurrency(financialAnalytics?.cost_of_goods_sold || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Inventory Value</p>
                      <p className="text-lg font-semibold">
                        {formatCurrency(financialAnalytics?.inventory_value || 0)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Predictive Analytics */}
          <Card>
            <CardHeader>
              <CardTitle>Predictive Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              {predictiveLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-32 bg-gray-200 rounded"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Demand Forecast */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Demand Forecast (Next 30 Days)</h4>
                    <div className="space-y-2">
                      {predictiveAnalytics?.demand_forecast?.slice(0, 5).map((forecast, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">{forecast.product_name}</span>
                          <div className="text-right">
                            <span className="text-sm font-medium">{forecast.predicted_demand}</span>
                            <span className="text-xs text-gray-500 ml-1">units</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Reorder Recommendations */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Reorder Recommendations</h4>
                    <div className="space-y-2">
                      {predictiveAnalytics?.reorder_recommendations?.slice(0, 3).map((recommendation, index) => (
                        <div key={index} className="p-2 bg-yellow-50 rounded-lg">
                          <p className="text-sm font-medium text-yellow-800">
                            {recommendation.product_name}
                          </p>
                          <p className="text-xs text-yellow-600">
                            Reorder {recommendation.recommended_order} units - Urgency: {recommendation.urgency}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Category Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Category Performance</CardTitle>
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <div className="animate-pulse">
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Revenue
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Units Sold
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Avg. Price
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Growth
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {salesAnalytics?.sales_by_category?.map((category: any, index: number) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {category.category}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(category.revenue)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {category.quantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(category.revenue / category.quantity || 0)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className="text-gray-500">
                            N/A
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

        {/* Location-Specific Analytics */}
        {selectedLocation && (
          <div className="space-y-6">
            <div className="border-t pt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Location Analytics: {locations?.find(loc => loc.id === selectedLocation)?.name}
              </h2>
            </div>

            {/* Location Overview Cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <CubeIcon className="h-8 w-8 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Total Products</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {/* This would come from location-specific API */}
                        --
                      </p>
                      <p className="text-sm text-gray-500">At this location</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Inventory Value</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {/* This would come from location-specific API */}
                        --
                      </p>
                      <p className="text-sm text-gray-500">Current value</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ArrowTrendingUpIcon className="h-8 w-8 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Capacity Usage</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {(() => {
                          const location = locations?.find(loc => loc.id === selectedLocation);
                          if (location?.capacity) {
                            // Mock calculation - in real app this would come from API
                            const usage = Math.floor(Math.random() * 100);
                            return `${usage}%`;
                          }
                          return '--';
                        })()}
                      </p>
                      <p className="text-sm text-gray-500">
                        {(() => {
                          const location = locations?.find(loc => loc.id === selectedLocation);
                          return location?.capacity ? `of ${location.capacity} capacity` : 'No capacity limit';
                        })()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ExclamationTriangleIcon className="h-8 w-8 text-yellow-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Low Stock Items</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {/* This would come from location-specific API */}
                        --
                      </p>
                      <p className="text-sm text-yellow-600">Requires attention</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Location Performance Chart */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Stock Movement Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <CubeIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Stock movement chart would be displayed here</p>
                      <p className="text-sm text-gray-400">Integration with charting library needed</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top Products at Location</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Mock data - in real app this would come from API */}
                    {[
                      { name: 'Product A', quantity: 150, value: 15000 },
                      { name: 'Product B', quantity: 120, value: 12000 },
                      { name: 'Product C', quantity: 95, value: 9500 },
                      { name: 'Product D', quantity: 80, value: 8000 },
                      { name: 'Product E', quantity: 65, value: 6500 }
                    ].map((product, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-500">{product.quantity} units</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">{formatCurrency(product.value)}</p>
                          <p className="text-sm text-gray-500">Total value</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Location Details */}
            <Card>
              <CardHeader>
                <CardTitle>Location Information</CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const location = locations?.find(loc => loc.id === selectedLocation);
                  if (!location) return <p className="text-gray-500">Location not found</p>;
                  
                  return (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Location Code</label>
                          <p className="text-gray-900">{location.code}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Type</label>
                          <p className="text-gray-900 capitalize">{location.location_type.replace('_', ' ')}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Address</label>
                          <p className="text-gray-900">{location.address || 'Not specified'}</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Manager</label>
                          <p className="text-gray-900">{location.manager_name || 'Not assigned'}</p>
                          {location.manager_email && (
                            <p className="text-sm text-gray-500">{location.manager_email}</p>
                          )}
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Contact</label>
                          <p className="text-gray-900">{location.phone || 'Not specified'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Status</label>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            location.is_active 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {location.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </div>
        )}
    </div>
  );
};