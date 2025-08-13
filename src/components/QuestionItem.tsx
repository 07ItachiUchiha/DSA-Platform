import React from 'react';
import { ExternalLink, Bookmark, BookmarkCheck, CheckCircle2, Circle, Code2, Book } from 'lucide-react';
import { DSAQuestion } from '../types';
import { getLanguageById, getLanguageResources } from '../data/languages';

interface QuestionItemProps {
  question: DSAQuestion;
  selectedLanguage: string;
  onToggleCompleted: (questionId: string) => void;
  onToggleBookmarked: (questionId: string) => void;
}

export function QuestionItem({ question, selectedLanguage, onToggleCompleted, onToggleBookmarked }: QuestionItemProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      case 'Medium': return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
      case 'Hard': return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800';
    }
  };

  const currentLanguage = getLanguageById(selectedLanguage);
  const languageResources = getLanguageResources(selectedLanguage, question.title);
  const isLanguageSupported = question.languages?.includes(selectedLanguage) ?? true;

  return (
    <div className={`p-4 rounded-lg border transition-all duration-200 hover:shadow-sm ${
      question.completed 
        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700' 
        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 flex-1">
          <button
            onClick={() => onToggleCompleted(question.id)}
            className="flex-shrink-0 hover:scale-110 transition-transform duration-150"
          >
            {question.completed ? (
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            ) : (
              <Circle className="w-5 h-5 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400" />
            )}
          </button>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <h4 className={`font-medium truncate ${
                question.completed ? 'text-green-800 dark:text-green-400 line-through' : 'text-gray-900 dark:text-white'
              }`}>
                {question.title}
              </h4>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getDifficultyColor(question.difficulty || 'Medium')}`}>
                {question.difficulty}
              </span>
              {currentLanguage && (
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  isLanguageSupported 
                    ? `text-white bg-gradient-to-r ${currentLanguage.color}` 
                    : 'text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700'
                }`}>
                  {currentLanguage.icon} {currentLanguage.name}
                </span>
              )}
            </div>
            {!isLanguageSupported && (
              <p className="text-xs text-orange-600 mt-1">
                ⚠️ Limited support for {currentLanguage?.name}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-1 ml-4">
          <button
            onClick={() => onToggleBookmarked(question.id)}
            className="p-2 hover:scale-110 transition-transform duration-150 rounded-lg hover:bg-gray-100"
          >
            {question.bookmarked ? (
              <BookmarkCheck className="w-4 h-4 text-blue-500" />
            ) : (
              <Bookmark className="w-4 h-4 text-gray-400 hover:text-gray-600" />
            )}
          </button>
          
          {/* Language-specific tutorial link */}
          <a
            href={languageResources.tutorial}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-gray-400 hover:text-purple-500 transition-colors duration-150 rounded-lg hover:bg-gray-100"
            title={`${currentLanguage?.name} Tutorial`}
          >
            <Book className="w-4 h-4" />
          </a>
          
          {/* Practice link */}
          <a
            href={languageResources.practice}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-gray-400 hover:text-green-500 transition-colors duration-150 rounded-lg hover:bg-gray-100"
            title="Practice Problems"
          >
            <Code2 className="w-4 h-4" />
          </a>
          
          {/* Original URL link */}
          {question.url && (
            <a
              href={question.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-400 hover:text-blue-500 transition-colors duration-150 rounded-lg hover:bg-gray-100"
              title="Original Resource"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}