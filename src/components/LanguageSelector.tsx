import React from 'react';
import { Code, ChevronDown } from 'lucide-react';
import { programmingLanguages, getLanguageById } from '../data/languages';

interface LanguageSelectorProps {
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
}

export function LanguageSelector({ selectedLanguage, onLanguageChange }: LanguageSelectorProps) {
  const currentLanguage = getLanguageById(selectedLanguage);

  return (
    <div className="relative">
      <div className="flex items-center space-x-2 text-sm">
        <Code className="w-4 h-4 text-gray-500" />
        <span className="text-gray-600 font-medium">Language:</span>
      </div>
      
      <div className="relative mt-1">
        <select
          value={selectedLanguage}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
        >
          {programmingLanguages.map((lang) => (
            <option key={lang.id} value={lang.id}>
              {lang.icon} {lang.name}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      </div>
      
      {currentLanguage && (
        <div className="mt-2">
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-white bg-gradient-to-r ${currentLanguage.color}`}>
            <span className="mr-1">{currentLanguage.icon}</span>
            {currentLanguage.name}
          </div>
        </div>
      )}
    </div>
  );
}