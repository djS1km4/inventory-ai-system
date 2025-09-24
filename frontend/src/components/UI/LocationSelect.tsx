import React from 'react';
import { Location } from '../../services/locationService';
import {
  BuildingOfficeIcon,
  BuildingStorefrontIcon,
  HomeIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';

interface LocationSelectProps {
  locations?: Location[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  showAllOption?: boolean;
  className?: string;
  disabled?: boolean;
  required?: boolean;
}

const getLocationIcon = (locationType: string) => {
  switch (locationType.toLowerCase()) {
    case 'warehouse':
      return <BuildingOfficeIcon className="h-4 w-4 text-gray-500" />;
    case 'store':
    case 'retail':
      return <BuildingStorefrontIcon className="h-4 w-4 text-gray-500" />;
    case 'office':
      return <HomeIcon className="h-4 w-4 text-gray-500" />;
    default:
      return <MapPinIcon className="h-4 w-4 text-gray-500" />;
  }
};

const getLocationTypeLabel = (locationType: string) => {
  switch (locationType.toLowerCase()) {
    case 'warehouse':
      return 'Warehouse';
    case 'store':
    case 'retail':
      return 'Store';
    case 'office':
      return 'Office';
    case 'distribution_center':
      return 'Distribution Center';
    default:
      return 'Location';
  }
};

export const LocationSelect: React.FC<LocationSelectProps> = ({
  locations = [],
  value,
  onChange,
  placeholder = "Select Location",
  showAllOption = false,
  className = "",
  disabled = false,
  required = false
}) => {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 ${className}`}
        disabled={disabled}
        required={required}
      >
        <option value="">{placeholder}</option>
        {showAllOption && (
          <option value="">All Locations</option>
        )}
        {locations.map((location: Location) => (
          <option key={location.id} value={location.id}>
            {location.name} ({location.code}) - {getLocationTypeLabel(location.location_type)}
          </option>
        ))}
      </select>
    </div>
  );
};

// Enhanced version with custom dropdown for better styling
export const LocationSelectEnhanced: React.FC<LocationSelectProps> = ({
  locations = [],
  value,
  onChange,
  placeholder = "Select Location",
  showAllOption = false,
  className = "",
  disabled = false,
  required = false
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const selectedLocation = locations.find(loc => loc.id === value);

  const handleSelect = (locationId: string) => {
    onChange(locationId);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-left focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 ${
          disabled ? 'bg-gray-50 text-gray-500' : 'bg-white'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {selectedLocation ? (
              <>
                {getLocationIcon(selectedLocation.location_type)}
                <span className="font-medium">{selectedLocation.name}</span>
                <span className="text-gray-500">({selectedLocation.code})</span>
              </>
            ) : (
              <span className="text-gray-500">{placeholder}</span>
            )}
          </div>
          <svg
            className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          {showAllOption && (
            <button
              type="button"
              onClick={() => handleSelect('')}
              className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center space-x-2"
            >
              <MapPinIcon className="h-4 w-4 text-gray-500" />
              <span>All Locations</span>
            </button>
          )}
          {locations.map((location: Location) => (
            <button
              key={location.id}
              type="button"
              onClick={() => handleSelect(location.id)}
              className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between ${
                value === location.id ? 'bg-primary-50 text-primary-700' : ''
              }`}
            >
              <div className="flex items-center space-x-2">
                {getLocationIcon(location.location_type)}
                <div>
                  <div className="font-medium">{location.name}</div>
                  <div className="text-xs text-gray-500">
                    {location.code} • {getLocationTypeLabel(location.location_type)}
                    {location.capacity && ` • Capacity: ${location.capacity}`}
                  </div>
                </div>
              </div>
              {!location.is_active && (
                <span className="text-xs text-red-500 bg-red-100 px-2 py-1 rounded">
                  Inactive
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LocationSelect;