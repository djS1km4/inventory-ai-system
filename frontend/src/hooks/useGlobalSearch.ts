import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { productService } from '../services/productService'
import { Product } from '../types/product'

export interface SearchResult {
  type: 'product'
  id: string
  title: string
  subtitle: string
  path: string
  data: Product
}

export const useGlobalSearch = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const navigate = useNavigate()

  // Debounced search query
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  // Search products
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['search-products', debouncedSearchTerm],
    queryFn: () => productService.searchProducts(debouncedSearchTerm, 8),
    enabled: debouncedSearchTerm.length >= 2,
  })

  // Format search results
  const searchResults: SearchResult[] = products.map((product: Product) => ({
    type: 'product' as const,
    id: product.id,
    title: product.name,
    subtitle: `SKU: ${product.sku} | ${product.category}`,
    path: `/products/${product.id}`,
    data: product,
  }))

  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term)
    setSelectedIndex(-1)
    if (term.length >= 2) {
      setIsSearchOpen(true)
    } else {
      setIsSearchOpen(false)
    }
  }, [])

  const handleSelectResult = useCallback((result: SearchResult) => {
    navigate(result.path)
    setSearchTerm('')
    setIsSearchOpen(false)
    setSelectedIndex(-1)
  }, [navigate])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isSearchOpen || searchResults.length === 0) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev < searchResults.length - 1 ? prev + 1 : 0
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : searchResults.length - 1
        )
        break
      case 'Enter':
        e.preventDefault()
        if (selectedIndex >= 0 && searchResults[selectedIndex]) {
          handleSelectResult(searchResults[selectedIndex])
        }
        break
      case 'Escape':
        e.preventDefault()
        setIsSearchOpen(false)
        setSelectedIndex(-1)
        break
    }
  }, [isSearchOpen, searchResults, selectedIndex, handleSelectResult])

  const clearSearch = useCallback(() => {
    setSearchTerm('')
    setIsSearchOpen(false)
    setSelectedIndex(-1)
  }, [])

  return {
    searchTerm,
    searchResults,
    isLoading,
    isSearchOpen,
    selectedIndex,
    handleSearch,
    handleSelectResult,
    handleKeyDown,
    clearSearch,
    setIsSearchOpen,
  }
}