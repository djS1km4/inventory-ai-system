import React from 'react'
import { 
  CubeIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { SearchResult } from '../hooks/useGlobalSearch'
import { useTranslation } from '../hooks/useTranslation'

interface SearchDropdownProps {
  searchTerm: string
  searchResults: SearchResult[]
  isLoading: boolean
  isOpen: boolean
  selectedIndex: number
  onSelectResult: (result: SearchResult) => void
  onClose: () => void
}

export const SearchDropdown: React.FC<SearchDropdownProps> = ({
  searchTerm,
  searchResults,
  isLoading,
  isOpen,
  selectedIndex,
  onSelectResult,
  onClose,
}) => {
  const { t } = useTranslation()

  if (!isOpen) return null

  return (
    <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
          <MagnifyingGlassIcon className="h-4 w-4 mr-2" />
          {searchTerm && (
            <span>
              {t('common.searchResults')} "{searchTerm}"
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="p-4 text-center">
          <div className="inline-flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-primary-600 mr-2"></div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {t('common.searching')}...
            </span>
          </div>
        </div>
      )}

      {/* No results */}
      {!isLoading && searchTerm.length >= 2 && searchResults.length === 0 && (
        <div className="p-4 text-center">
          <div className="text-gray-500 dark:text-gray-400">
            <MagnifyingGlassIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">
              {t('common.noResults')}
            </p>
            <p className="text-xs mt-1">
              {t('common.tryDifferentSearch')}
            </p>
          </div>
        </div>
      )}

      {/* Search results */}
      {!isLoading && searchResults.length > 0 && (
        <div className="py-2">
          {searchResults.map((result, index) => (
            <button
              key={`${result.type}-${result.id}`}
              onClick={() => onSelectResult(result)}
              className={`w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                index === selectedIndex 
                  ? 'bg-primary-50 dark:bg-primary-900/20 border-r-2 border-primary-500' 
                  : ''
              }`}
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 mr-3">
                  {result.type === 'product' && (
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                      <CubeIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {result.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {result.subtitle}
                  </p>
                </div>
                <div className="flex-shrink-0 ml-2">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 capitalize">
                    {result.type}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Search tips */}
      {searchTerm.length < 2 && (
        <div className="p-4 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t('common.searchTip')}
          </p>
        </div>
      )}
    </div>
  )
}