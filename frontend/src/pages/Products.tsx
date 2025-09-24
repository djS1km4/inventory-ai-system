import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CubeIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { Button } from '../components/UI/Button'
import { Input } from '../components/UI/Input'
import { Card, CardContent, CardHeader, CardTitle } from '../components/UI/Card'
import { productService, type Product, type ProductFilters, type ProductCreate } from '../services/productService'
import toast from 'react-hot-toast'

export const Products: React.FC = () => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [filters, setFilters] = useState<ProductFilters>({
    search: '',
    category: '',
    is_active: true,
    low_stock: false,
    skip: 0,
    limit: 20,
  })

  const [showAddModal, setShowAddModal] = useState(false)
  const [showCreateCategory, setShowCreateCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newProduct, setNewProduct] = useState<ProductCreate>({
    name: '',
    description: '',
    sku: '',
    category: '',
    price: 0,
    cost: 0,
    supplier: '',
    minimum_stock: 0,
    maximum_stock: 0,
    reorder_point: 0,
    is_active: true,
  })

  const { data: products = [], isLoading, refetch } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productService.getProducts(filters),
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => productService.getCategories(),
  })

  const createProductMutation = useMutation({
    mutationFn: productService.createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setShowAddModal(false)
      setNewProduct({
        name: '',
        description: '',
        sku: '',
        category: '',
        price: 0,
        cost: 0,
        supplier: '',
        minimum_stock: 0,
        maximum_stock: 0,
        reorder_point: 0,
        is_active: true,
      })
      toast.success('Producto creado exitosamente')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al crear el producto')
    },
  })

  const createCategoryMutation = useMutation({
    mutationFn: productService.createCategory,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      // Seleccionar automáticamente la nueva categoría creada
      setNewProduct(prev => ({ ...prev, category: variables }))
      setShowCreateCategory(false)
      setNewCategoryName('')
      toast.success('Categoría creada exitosamente')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al crear la categoría')
    },
  })

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, search: e.target.value, skip: 0 }))
  }

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, category: e.target.value, skip: 0 }))
  }

  const handleAddProduct = () => {
    setShowAddModal(true)
  }

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Basic validation
    if (!newProduct.name || !newProduct.sku || !newProduct.category) {
      toast.error('Por favor complete los campos requeridos')
      return
    }

    createProductMutation.mutate(newProduct)
  }

  const handleInputChange = (field: keyof ProductCreate, value: string | number | boolean) => {
    setNewProduct(prev => ({ ...prev, [field]: value }))
  }

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newCategoryName.trim()) {
      toast.error('Por favor ingrese un nombre para la categoría')
      return
    }

    createCategoryMutation.mutate(newCategoryName.trim())
  }

  const toggleLowStock = () => {
    setFilters(prev => ({ ...prev, low_stock: !prev.low_stock, skip: 0 }))
  }

  const getStockStatus = (product: Product) => {
    const stock = product.current_stock || 0
    if (stock === 0) return { status: 'Out of Stock', color: 'text-red-600 bg-red-100' }
    if (stock <= product.min_stock_level) return { status: 'Low Stock', color: 'text-yellow-600 bg-yellow-100' }
    return { status: 'In Stock', color: 'text-green-600 bg-green-100' }
  }

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('pages.products.title')}</h1>
            <p className="text-gray-600">
              {t('pages.products.description')}
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <Button onClick={handleAddProduct}>
              <PlusIcon className="h-4 w-4 mr-2" />
              {t('pages.products.addProduct')}
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FunnelIcon className="h-5 w-5 mr-2" />
              {t('common.filters')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input
                placeholder={t('pages.products.searchPlaceholder')}
                value={filters.search}
                onChange={handleSearchChange}
                leftIcon={<MagnifyingGlassIcon />}
              />
              
              <select
                value={filters.category}
                onChange={handleCategoryChange}
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <Button
                variant={filters.low_stock ? 'default' : 'outline'}
                onClick={toggleLowStock}
                className="justify-start"
              >
                Low Stock Only
              </Button>

              <Button variant="outline" onClick={() => refetch()}>
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Products Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              {t('pages.products.productsCount', { count: products.length })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-16 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12">
                <CubeIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">{t('pages.products.noProductsFound')}</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {t('pages.products.getStarted')}
                </p>
                <div className="mt-6">
                  <Button onClick={handleAddProduct}>
                    <PlusIcon className="h-4 w-4 mr-2" />
                    {t('pages.products.addProduct')}
                  </Button>
                </div>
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
                        SKU
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Price
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stock
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {products.map((product) => {
                      const stockStatus = getStockStatus(product)
                      return (
                        <tr key={product.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {product.name}
                              </div>
                              {product.description && (
                                <div className="text-sm text-gray-500 truncate max-w-xs">
                                  {product.description}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {product.sku}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {product.category}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ${product.price.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {product.current_stock || 0} {product.unit}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${stockStatus.color}`}>
                              {stockStatus.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end space-x-2">
                              <Link
                                to={`/products/${product.id}`}
                                className="text-primary-600 hover:text-primary-900"
                              >
                                <EyeIcon className="h-4 w-4" />
                              </Link>
                              <button className="text-gray-600 hover:text-gray-900">
                                <PencilIcon className="h-4 w-4" />
                              </button>
                              <button className="text-red-600 hover:text-red-900">
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Agregar Nuevo Producto</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmitProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nombre del Producto *
                  </label>
                  <Input
                    type="text"
                    value={newProduct.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Ingrese el nombre del producto"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    SKU *
                  </label>
                  <Input
                    type="text"
                    value={newProduct.sku}
                    onChange={(e) => handleInputChange('sku', e.target.value)}
                    placeholder="Código único del producto"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Categoría *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowCreateCategory(true)}
                      className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      + Nueva categoría
                    </button>
                  </div>
                  <select
                    value={newProduct.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    required
                  >
                    <option value="">Seleccionar categoría</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Proveedor
                  </label>
                  <Input
                    type="text"
                    value={newProduct.supplier || ''}
                    onChange={(e) => handleInputChange('supplier', e.target.value)}
                    placeholder="Nombre del proveedor"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Precio de Venta
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newProduct.price}
                    onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Costo
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newProduct.cost}
                    onChange={(e) => handleInputChange('cost', parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Stock Mínimo
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={newProduct.minimum_stock}
                    onChange={(e) => handleInputChange('minimum_stock', parseInt(e.target.value) || 0)}
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Stock Máximo
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={newProduct.maximum_stock}
                    onChange={(e) => handleInputChange('maximum_stock', parseInt(e.target.value) || 0)}
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Punto de Reorden
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={newProduct.reorder_point}
                    onChange={(e) => handleInputChange('reorder_point', parseInt(e.target.value) || 0)}
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Descripción
                </label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Descripción del producto (opcional)"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={newProduct.is_active}
                  onChange={(e) => handleInputChange('is_active', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900 dark:text-white">
                  Producto activo
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={createProductMutation.isPending}
                >
                  {createProductMutation.isPending ? 'Creando...' : 'Crear Producto'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Category Modal */}
      {showCreateCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Nueva Categoría</h2>
              <button
                onClick={() => setShowCreateCategory(false)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nombre de la Categoría *
                </label>
                <Input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Ej: Electrónicos, Ropa, Hogar..."
                  className="w-full"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateCategory(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={createCategoryMutation.isPending}
                >
                  {createCategoryMutation.isPending ? 'Creando...' : 'Crear Categoría'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
  )
}