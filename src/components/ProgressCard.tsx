import React from 'react';
import { TrendingUp, Award, Calendar, Star } from 'lucide-react';
import { UserProgress } from '../types';

interface ProgressCardProps {
  userProgress: UserProgress;
}

export function ProgressCard({ userProgress }: ProgressCardProps) {
  const completionPercentage = Math.round((userProgress.completedQuestions / userProgress.totalQuestions) * 100);

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/30 rounded-xl p-6 mb-8 border border-blue-200 dark:border-blue-700/50">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Your Progress</h2>
        <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
          <TrendingUp className="w-5 h-5" />
          <span className="font-semibold">{completionPercentage}% Complete</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-center w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg mx-auto mb-2">
            <Award className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{userProgress.completedQuestions}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Completed</div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg mx-auto mb-2">
            <Star className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{userProgress.bookmarkedQuestions}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Bookmarked</div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-center w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg mx-auto mb-2">
            <Calendar className="w-6 h-6 text-orange-600 dark:text-orange-400" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{userProgress.currentStreak}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Current Streak</div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-center w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg mx-auto mb-2">
            <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{userProgress.longestStreak}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Best Streak</div>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Progress</span>
          <span className="text-sm text-gray-500 dark:text-gray-400">{userProgress.completedQuestions} of {userProgress.totalQuestions}</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}