import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle } from './UI/Card';
import { CheckIcon } from '@heroicons/react/24/solid';

export const ThemeSelector: React.FC = () => {
  const { colorTheme, setColorTheme, colorThemes } = useTheme();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="dark:text-white">Color Theme</CardTitle>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Choose your preferred color scheme for the application
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {Object.entries(colorThemes).map(([key, theme]) => (
            <button
              key={key}
              onClick={() => setColorTheme(key as any)}
              className={`relative p-4 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                colorTheme === key
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              {/* Color Preview */}
              <div className="flex space-x-1 mb-3">
                <div 
                  className="w-6 h-6 rounded-full"
                  style={{ backgroundColor: theme.colors[500] }}
                />
                <div 
                  className="w-6 h-6 rounded-full"
                  style={{ backgroundColor: theme.colors[400] }}
                />
                <div 
                  className="w-6 h-6 rounded-full"
                  style={{ backgroundColor: theme.colors[600] }}
                />
              </div>
              
              {/* Theme Name */}
              <div className="text-sm font-medium text-gray-900 dark:text-white">
                {theme.name}
              </div>
              
              {/* Selected Indicator */}
              {colorTheme === key && (
                <div className="absolute top-2 right-2">
                  <div className="bg-primary-500 rounded-full p-1">
                    <CheckIcon className="w-3 h-3 text-white" />
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
        
        {/* Preview Section */}
        <div className="mt-6 p-4 rounded-lg bg-gray-50 dark:bg-gray-800">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Preview
          </h4>
          <div className="flex space-x-2">
            <div className="bg-primary-500 text-white px-3 py-1 rounded text-sm">
              Primary Button
            </div>
            <div className="border border-primary-500 text-primary-500 px-3 py-1 rounded text-sm">
              Secondary Button
            </div>
            <div className="bg-primary-100 text-primary-700 px-3 py-1 rounded text-sm">
              Badge
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};