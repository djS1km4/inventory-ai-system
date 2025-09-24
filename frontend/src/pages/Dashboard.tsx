import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  CubeIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  ArrowTrendingUpIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from '@heroicons/react/24/outline'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/UI/Card'
import { analyticsService } from '../services/analyticsService'

interface StatCardProps {
  title: string
  value: string | number
  change?: number
  changeType?: 'increase' | 'decrease'
  icon: React.ReactNode
  description?: string
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  changeType,
  icon,
  description,
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="h-4 w-4 text-gray-600">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {change !== undefined && (
          <div className="flex items-center text-xs text-gray-600">
            {changeType === 'increase' ? (
              <ArrowUpIcon className="h-3 w-3 text-green-500 mr-1" />
            ) : (
              <ArrowDownIcon className="h-3 w-3 text-red-500 mr-1" />
            )}
            <span className={changeType === 'increase' ? 'text-green-600' : 'text-red-600'}>
              {Math.abs(change)}%
            </span>
            <span className="ml-1">from last month</span>
          </div>
        )}
        {description && (
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  )
}

export const Dashboard: React.FC = () => {
  const { t } = useTranslation()
  const { data: dashboardStats, isLoading, error } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => analyticsService.getDashboardStats(),
    retry: 3,
    retryDelay: 1000,
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    console.error('Dashboard error:', error)
    // Don't show error to user, just use default values
  }

  const stats = dashboardStats || {
    total_products: 0,
    total_stock_value: 0,
    low_stock_alerts: 0,
    weekly_sales: 0,
    monthly_sales: 0,
    top_products: [],
  }

  return (
    <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('dashboard.title')}</h1>
          <p className="text-gray-600">
            {t('dashboard.welcome')}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title={t('dashboard.totalProducts')}
            value={stats.total_products.toLocaleString()}
            icon={<CubeIcon />}
            description={t('dashboard.activeProducts')}
          />
          
          <StatCard
            title={t('dashboard.totalValue')}
            value={`$${stats.total_stock_value.toLocaleString()}`}
            icon={<CurrencyDollarIcon />}
            description={t('dashboard.inventoryValue')}
          />
          
          <StatCard
            title={t('dashboard.lowStockAlerts')}
            value={stats.low_stock_alerts}
            icon={<ExclamationTriangleIcon />}
            description={t('dashboard.productsBelowMinimum')}
          />
          
          <StatCard
            title={t('dashboard.weeklySales')}
            value={stats.weekly_sales}
            icon={<ArrowTrendingUpIcon />}
            description={t('dashboard.lastSevenDays')}
          />
        </div>

        {/* Charts and Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>{t('dashboard.topProducts')}</CardTitle>
              <CardDescription>
                {t('dashboard.bestSellingProducts')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.top_products.slice(0, 5).map((product, index) => (
                  <div key={product.product_name} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-600">
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {product.product_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {product.quantity_sold} sold
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Sales Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Sales Summary</CardTitle>
              <CardDescription>
                Sales performance overview
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Weekly Sales
                    </p>
                    <p className="text-xs text-gray-500">
                      Last 7 days
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      {stats.weekly_sales}
                    </p>
                    <p className="text-xs text-gray-500">units</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {t('dashboard.monthlySales')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {t('dashboard.lastThirtyDays')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      {stats.monthly_sales}
                    </p>
                    <p className="text-xs text-gray-500">{t('dashboard.units')}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts */}
        {stats.low_stock_alerts > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-yellow-800">{t('dashboard.inventoryAlerts')}</CardTitle>
              <CardDescription className="text-yellow-700">
                {t('dashboard.itemsRequiringAttention')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center text-sm text-yellow-800">
                  <ExclamationTriangleIcon className="h-4 w-4 mr-2" />
                  {t('dashboard.itemsRunningLow', { count: stats.low_stock_alerts })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
  )
}