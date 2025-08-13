import React, { useState } from 'react';
import { ChevronDown, ChevronRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { Topic } from '../types';
import { QuestionItem } from './QuestionItem';

interface TopicCardProps {
  topic: Topic;
  selectedLanguage: string;
  onToggleCompleted: (questionId: string) => void;
  onToggleBookmarked: (questionId: string) => void;
}

export function TopicCard({ topic, selectedLanguage, onToggleCompleted, onToggleBookmarked }: TopicCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const completedCount = topic.questions.filter(q => q.completed).length;
  const totalCount = topic.questions.length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div 
        className="p-6 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{topic.name}</h3>
              <div className="flex items-center space-x-4 mt-1">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {completedCount}/{totalCount} completed
                </span>
                <div className="flex items-center space-x-1">
                  <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${topic.progress}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{topic.progress}%</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {completedCount === totalCount && (
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            )}
            {isExpanded ? (
              <ChevronDown className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            ) : (
              <ChevronRight className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            )}
          </div>
        </div>
      </div>
      
      {isExpanded && (
        <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <div className="p-4 space-y-2">
            {topic.questions.map((question) => (
              <QuestionItem
                key={question.id}
                question={question}
                selectedLanguage={selectedLanguage}
                onToggleCompleted={onToggleCompleted}
                onToggleBookmarked={onToggleBookmarked}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}