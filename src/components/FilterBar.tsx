import React from 'react';
import { Search, Filter, BookmarkCheck, CheckCircle2, Clock } from 'lucide-react';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  filter: 'all' | 'completed' | 'bookmarked' | 'pending';
  onFilterChange: (filter: 'all' | 'completed' | 'bookmarked' | 'pending') => void;
}

export function FilterBar({ searchTerm, onSearchChange, filter, onFilterChange }: FilterBarProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Search topics or questions..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          <div className="flex space-x-1">
            <button
              onClick={() => onFilterChange('all')}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                filter === 'all'
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              All
            </button>
            <button
              onClick={() => onFilterChange('completed')}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 flex items-center space-x-1 ${
                filter === 'completed'
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>Completed</span>
            </button>
            <button
              onClick={() => onFilterChange('bookmarked')}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 flex items-center space-x-1 ${
                filter === 'bookmarked'
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <BookmarkCheck className="w-3 h-3" />
              <span>Bookmarked</span>
            </button>
            <button
              onClick={() => onFilterChange('pending')}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 flex items-center space-x-1 ${
                filter === 'pending'
                  ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <Clock className="w-3 h-3" />
              <span>Pending</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}