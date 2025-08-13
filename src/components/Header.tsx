import React from 'react';
import { Code2, Trophy, Bookmark, Target } from 'lucide-react';
import { UserProgress } from '../types';
import { LanguageSelector } from './LanguageSelector';

interface HeaderProps {
  userProgress: UserProgress;
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
}

export function Header({ userProgress, selectedLanguage, onLanguageChange }: HeaderProps) {
  const completionPercentage = Math.round((userProgress.completedQuestions / userProgress.totalQuestions) * 100);

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
              <Code2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">AlgoForge DSA</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Zero to Hero Journey</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-8">
            <LanguageSelector
              selectedLanguage={selectedLanguage}
              onLanguageChange={onLanguageChange}
            />
            
            <div className="flex items-center space-x-2 text-sm">
              <Target className="w-4 h-4 text-green-500" />
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {userProgress.completedQuestions}/{userProgress.totalQuestions}
              </span>
              <span className="text-gray-500 dark:text-gray-400">({completionPercentage}%)</span>
            </div>
            
            <div className="flex items-center space-x-2 text-sm">
              <Trophy className="w-4 h-4 text-orange-500" />
              <span className="font-medium text-gray-700 dark:text-gray-300">{userProgress.currentStreak}</span>
              <span className="text-gray-500 dark:text-gray-400">day streak</span>
            </div>
            
            <div className="flex items-center space-x-2 text-sm">
              <Bookmark className="w-4 h-4 text-blue-500" />
              <span className="font-medium text-gray-700 dark:text-gray-300">{userProgress.bookmarkedQuestions}</span>
              <span className="text-gray-500 dark:text-gray-400">bookmarked</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}