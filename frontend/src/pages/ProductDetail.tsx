import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  CubeIcon,
  PlusIcon,
  MinusIcon,
  ArrowsRightLeftIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { Button } from '../components/UI/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/UI/Card'
import { Input } from '../components/UI/Input'
import { productService } from '../services/productService'
import { inventoryService } from '../services/inventoryService'
import { toast } from 'react-hot-toast'

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const productId = parseInt(id || '0')
  const queryClient = useQueryClient()

  // States for stock management modals
  const [showAddStockModal, setShowAddStockModal] = useState(false)
  const [showRemoveStockModal, setShowRemoveStockModal] = useState(false)
  const [showTransferModal, setShowTransferModal] = useState(false)
  const [stockForm, setStockForm] = useState({
    quantity: 0,
    location: 'MAIN_WAREHOUSE',
    notes: '',
    reference: ''
  })
  const [transferForm, setTransferForm] = useState({
    quantity: 0,
    fromLocation: 'MAIN_WAREHOUSE',
    toLocation: '',
    notes: ''
  })
  
  // States for edit/delete product
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    category: '',
    price: 0,
    cost: 0,
    min_stock_level: 0,
    max_stock_level: 0,
    is_active: true
  })

  const { data: product, isLoading: productLoading } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => productService.getProduct(productId),
    enabled: !!productId,
  })

  const { data: inventory = [], isLoading: inventoryLoading } = useQuery({
    queryKey: ['product-inventory', productId],
    queryFn: () => inventoryService.getProductInventory(productId),
    enabled: !!productId,
  })

  const { data: movements = [], isLoading: movementsLoading } = useQuery({
    queryKey: ['product-movements', productId],
    queryFn: () => inventoryService.getMovements({ product_id: productId, limit: 10 }),
    enabled: !!productId,
  })

  // Mutations for stock operations
  const addStockMutation = useMutation({
    mutationFn: (data: any) => inventoryService.createMovement({
      product_id: productId,
      movement_type: 'IN',
      quantity: data.quantity,
      location: data.location,
      reference_number: data.reference,
      notes: data.notes
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-inventory', productId] })
      queryClient.invalidateQueries({ queryKey: ['product-movements', productId] })
      setShowAddStockModal(false)
      setStockForm({ quantity: 0, location: 'MAIN_WAREHOUSE', notes: '', reference: '' })
      toast.success('Stock agregado exitosamente')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al agregar stock')
    }
  })

  const removeStockMutation = useMutation({
    mutationFn: (data: any) => inventoryService.createMovement({
      product_id: productId,
      movement_type: 'OUT',
      quantity: data.quantity,
      location: data.location,
      reference_number: data.reference,
      notes: data.notes
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-inventory', productId] })
      queryClient.invalidateQueries({ queryKey: ['product-movements', productId] })
      setShowRemoveStockModal(false)
      setStockForm({ quantity: 0, location: 'MAIN_WAREHOUSE', notes: '', reference: '' })
      toast.success('Stock removido exitosamente')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al remover stock')
    }
  })

  const transferStockMutation = useMutation({
    mutationFn: (data: any) => inventoryService.transferStock({
      product_id: productId,
      from_location: data.fromLocation,
      to_location: data.toLocation,
      quantity: data.quantity,
      notes: data.notes
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-inventory', productId] })
      queryClient.invalidateQueries({ queryKey: ['product-movements', productId] })
      setShowTransferModal(false)
      setTransferForm({ quantity: 0, fromLocation: 'MAIN_WAREHOUSE', toLocation: '', notes: '' })
      toast.success('Stock transferido exitosamente')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al transferir stock')
    }
  })

  // Mutations for edit/delete product
  const editProductMutation = useMutation({
    mutationFn: (data: any) => productService.updateProduct(productId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product', productId] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setShowEditModal(false)
      toast.success('Producto actualizado exitosamente')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al actualizar producto')
    }
  })

  const deleteProductMutation = useMutation({
    mutationFn: () => productService.deleteProduct(productId),
    onSuccess: () => {
      toast.success('Producto eliminado exitosamente')
      // Redirect to products page after deletion
      window.location.href = '/products'
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al eliminar producto')
    }
  })

  // Initialize edit form when product data is available
  React.useEffect(() => {
    if (product) {
      setEditForm({
        name: product.name || '',
        description: product.description || '',
        category: product.category || '',
        price: product.price || 0,
        cost: product.cost || 0,
        min_stock_level: product.min_stock_level || 0,
        max_stock_level: product.max_stock_level || 0,
        is_active: product.is_active ?? true
      })
    }
  }, [product])

  if (productLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Product not found</h2>
        <p className="mt-2 text-gray-600">The product you're looking for doesn't exist.</p>
        <Link to="/products" className="mt-4 inline-block">
          <Button>Back to Products</Button>
        </Link>
      </div>
    )
  }

  const totalStock = inventory.reduce((sum, inv) => sum + inv.quantity, 0)
  const getStockStatus = () => {
    if (totalStock === 0) return { status: 'Out of Stock', color: 'text-red-600 bg-red-100' }
    if (totalStock <= product.min_stock_level) return { status: 'Low Stock', color: 'text-yellow-600 bg-yellow-100' }
    return { status: 'In Stock', color: 'text-green-600 bg-green-100' }
  }

  const stockStatus = getStockStatus()

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link to="/products">
              <Button variant="outline" size="icon">
                <ArrowLeftIcon className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
              <p className="text-gray-600">SKU: {product.sku}</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="outline"
              onClick={() => setShowEditModal(true)}
            >
              <PencilIcon className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button 
              variant="destructive"
              onClick={() => setShowDeleteModal(true)}
            >
              <TrashIcon className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Product Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle>Product Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Name</label>
                    <p className="text-sm text-gray-900">{product.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">SKU</label>
                    <p className="text-sm text-gray-900">{product.sku}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Category</label>
                    <p className="text-sm text-gray-900">{product.category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Unit</label>
                    <p className="text-sm text-gray-900">{product.unit}</p>
                  </div>
                </div>
                {product.description && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Description</label>
                    <p className="text-sm text-gray-900">{product.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Selling Price</label>
                    <p className="text-lg font-semibold text-gray-900">${product.price.toFixed(2)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Cost</label>
                    <p className="text-lg font-semibold text-gray-900">${product.cost.toFixed(2)}</p>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-800">
                    Profit Margin: ${(product.price - product.cost).toFixed(2)} 
                    ({(((product.price - product.cost) / product.price) * 100).toFixed(1)}%)
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Stock Levels */}
            <Card>
              <CardHeader>
                <CardTitle>Stock Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Minimum Stock</label>
                    <p className="text-sm text-gray-900">{product.minimum_stock}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Maximum Stock</label>
                    <p className="text-sm text-gray-900">{product.maximum_stock}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Reorder Point</label>
                    <p className="text-sm text-gray-900">{product.reorder_point}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Movements */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Movements</CardTitle>
                <CardDescription>Last 10 inventory movements</CardDescription>
              </CardHeader>
              <CardContent>
                {movementsLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse h-12 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                ) : movements.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No movements found</p>
                ) : (
                  <div className="space-y-3">
                    {movements.map((movement) => (
                      <div key={movement.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-2 h-2 rounded-full ${
                            movement.movement_type === 'IN' ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {movement.movement_type} - {movement.quantity} {product.unit}
                            </p>
                            <p className="text-xs text-gray-500">
                              {movement.location} • {new Date(movement.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        {movement.notes && (
                          <p className="text-xs text-gray-500 max-w-xs truncate">{movement.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Stock Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CubeIcon className="h-5 w-5 mr-2" />
                  Stock Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">{totalStock}</p>
                  <p className="text-sm text-gray-500">Total Units</p>
                </div>
                <div className="flex justify-center">
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${stockStatus.color}`}>
                    {stockStatus.status}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Available</span>
                    <span className="font-medium">{totalStock}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Reserved</span>
                    <span className="font-medium">0</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stock by Location */}
            <Card>
              <CardHeader>
                <CardTitle>Stock by Location</CardTitle>
              </CardHeader>
              <CardContent>
                {inventoryLoading ? (
                  <div className="space-y-2">
                    {[...Array(2)].map((_, i) => (
                      <div key={i} className="animate-pulse h-8 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                ) : inventory.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No stock found</p>
                ) : (
                  <div className="space-y-3">
                    {inventory.map((inv) => (
                      <div key={inv.id} className="flex justify-between items-center">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{inv.location}</p>
                          <p className="text-xs text-gray-500">
                            Available: {inv.available_quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-900">{inv.quantity}</p>
                          {inv.reserved_quantity > 0 && (
                            <p className="text-xs text-yellow-600">
                              {inv.reserved_quantity} reserved
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setShowAddStockModal(true)}
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Add Stock
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setShowRemoveStockModal(true)}
                >
                  <MinusIcon className="h-4 w-4 mr-2" />
                  Remove Stock
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setShowTransferModal(true)}
                >
                  <ArrowsRightLeftIcon className="h-4 w-4 mr-2" />
                  Transfer Stock
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Add Stock Modal */}
        {showAddStockModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Stock</h3>
                <button
                  onClick={() => setShowAddStockModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Quantity
                  </label>
                  <Input
                    type="number"
                    value={stockForm.quantity}
                    onChange={(e) => setStockForm({ ...stockForm, quantity: parseInt(e.target.value) || 0 })}
                    placeholder="Enter quantity to add"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Location
                  </label>
                  <select
                    value={stockForm.location}
                    onChange={(e) => setStockForm({ ...stockForm, location: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="MAIN_WAREHOUSE">Main Warehouse</option>
                    <option value="SECONDARY_WAREHOUSE">Secondary Warehouse</option>
                    <option value="RETAIL_STORE">Retail Store</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Reference Number
                  </label>
                  <Input
                    value={stockForm.reference}
                    onChange={(e) => setStockForm({ ...stockForm, reference: e.target.value })}
                    placeholder="Purchase order, receipt, etc."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Notes
                  </label>
                  <Input
                    value={stockForm.notes}
                    onChange={(e) => setStockForm({ ...stockForm, notes: e.target.value })}
                    placeholder="Additional notes"
                  />
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowAddStockModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => addStockMutation.mutate(stockForm)}
                    disabled={stockForm.quantity <= 0 || addStockMutation.isPending}
                    className="flex-1"
                  >
                    {addStockMutation.isPending ? 'Adding...' : 'Add Stock'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Remove Stock Modal */}
        {showRemoveStockModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Remove Stock</h3>
                <button
                  onClick={() => setShowRemoveStockModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Quantity
                  </label>
                  <Input
                    type="number"
                    value={stockForm.quantity}
                    onChange={(e) => setStockForm({ ...stockForm, quantity: parseInt(e.target.value) || 0 })}
                    placeholder="Enter quantity to remove"
                    min="1"
                    max={totalStock}
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Available: {totalStock} units</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Location
                  </label>
                  <select
                    value={stockForm.location}
                    onChange={(e) => setStockForm({ ...stockForm, location: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="MAIN_WAREHOUSE">Main Warehouse</option>
                    <option value="SECONDARY_WAREHOUSE">Secondary Warehouse</option>
                    <option value="RETAIL_STORE">Retail Store</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Reference Number
                  </label>
                  <Input
                    value={stockForm.reference}
                    onChange={(e) => setStockForm({ ...stockForm, reference: e.target.value })}
                    placeholder="Sale order, transfer, etc."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Notes
                  </label>
                  <Input
                    value={stockForm.notes}
                    onChange={(e) => setStockForm({ ...stockForm, notes: e.target.value })}
                    placeholder="Reason for removal"
                  />
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowRemoveStockModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => removeStockMutation.mutate(stockForm)}
                    disabled={stockForm.quantity <= 0 || stockForm.quantity > totalStock || removeStockMutation.isPending}
                    className="flex-1"
                    variant="destructive"
                  >
                    {removeStockMutation.isPending ? 'Removing...' : 'Remove Stock'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Transfer Stock Modal */}
        {showTransferModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Transfer Stock</h3>
                <button
                  onClick={() => setShowTransferModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Quantity
                  </label>
                  <Input
                    type="number"
                    value={transferForm.quantity}
                    onChange={(e) => setTransferForm({ ...transferForm, quantity: parseInt(e.target.value) || 0 })}
                    placeholder="Enter quantity to transfer"
                    min="1"
                    max={totalStock}
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Available: {totalStock} units</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    From Location
                  </label>
                  <select
                    value={transferForm.fromLocation}
                    onChange={(e) => setTransferForm({ ...transferForm, fromLocation: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="MAIN_WAREHOUSE">Main Warehouse</option>
                    <option value="SECONDARY_WAREHOUSE">Secondary Warehouse</option>
                    <option value="RETAIL_STORE">Retail Store</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    To Location
                  </label>
                  <select
                    value={transferForm.toLocation}
                    onChange={(e) => setTransferForm({ ...transferForm, toLocation: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Select destination</option>
                    <option value="MAIN_WAREHOUSE">Main Warehouse</option>
                    <option value="SECONDARY_WAREHOUSE">Secondary Warehouse</option>
                    <option value="RETAIL_STORE">Retail Store</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Notes
                  </label>
                  <Input
                    value={transferForm.notes}
                    onChange={(e) => setTransferForm({ ...transferForm, notes: e.target.value })}
                    placeholder="Transfer reason"
                  />
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowTransferModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => transferStockMutation.mutate(transferForm)}
                    disabled={
                      transferForm.quantity <= 0 || 
                      transferForm.quantity > totalStock || 
                      !transferForm.toLocation ||
                      transferForm.fromLocation === transferForm.toLocation ||
                      transferStockMutation.isPending
                    }
                    className="flex-1"
                  >
                    {transferStockMutation.isPending ? 'Transferring...' : 'Transfer Stock'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Product Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Edit Product</h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Product Name *
                    </label>
                    <Input
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      placeholder="Enter product name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Category *
                    </label>
                    <Input
                      value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                      placeholder="Enter category"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    placeholder="Enter product description"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Price ($) *
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      value={editForm.price}
                      onChange={(e) => setEditForm({ ...editForm, price: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                      min="0"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Cost ($) *
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      value={editForm.cost}
                      onChange={(e) => setEditForm({ ...editForm, cost: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                      min="0"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Min Stock Level
                    </label>
                    <Input
                      type="number"
                      value={editForm.min_stock_level}
                      onChange={(e) => setEditForm({ ...editForm, min_stock_level: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Max Stock Level
                    </label>
                    <Input
                      type="number"
                      value={editForm.max_stock_level}
                      onChange={(e) => setEditForm({ ...editForm, max_stock_level: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={editForm.is_active}
                    onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                    Product is active
                  </label>
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowEditModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => editProductMutation.mutate(editForm)}
                    disabled={!editForm.name || editForm.price <= 0 || editForm.cost <= 0 || editProductMutation.isPending}
                    className="flex-1"
                  >
                    {editProductMutation.isPending ? 'Updating...' : 'Update Product'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Product Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-red-600 dark:text-red-400">Delete Product</h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
                    <TrashIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
                  </div>
                  <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Are you sure you want to delete this product?
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <strong>{product?.name}</strong>
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    This action cannot be undone. All associated inventory and movement history will be permanently deleted.
                  </p>
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => deleteProductMutation.mutate()}
                    disabled={deleteProductMutation.isPending}
                    className="flex-1"
                    variant="destructive"
                  >
                    {deleteProductMutation.isPending ? 'Deleting...' : 'Delete Product'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }