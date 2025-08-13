import { useState, useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { dsaTopics, getDSATopics } from '../data/dsaData';
import { Topic, UserProgress } from '../types';

export function useDSAProgress(userId?: string) {
  // Create user-specific keys for localStorage when userId is provided
  const getStorageKey = (key: string) => {
    return userId ? `${key}-${userId}` : key;
  };

  const [completedQuestions, setCompletedQuestions] = useLocalStorage<string[]>(getStorageKey('dsa-completed'), []);
  const [bookmarkedQuestions, setBookmarkedQuestions] = useLocalStorage<string[]>(getStorageKey('dsa-bookmarked'), []);
  const [preferredLanguage, setPreferredLanguage] = useLocalStorage<string>(getStorageKey('dsa-preferred-language'), 'cpp');
  const [currentStreak, setCurrentStreak] = useLocalStorage<number>(getStorageKey('dsa-current-streak'), 0);
  const [longestStreak, setLongestStreak] = useLocalStorage<number>(getStorageKey('dsa-longest-streak'), 0);
  const [lastCompletedDate, setLastCompletedDate] = useLocalStorage<string>(getStorageKey('dsa-last-completed'), '');

  const [topics, setTopics] = useState<Topic[]>([]);
  const [baseTopics, setBaseTopics] = useState<Topic[]>([]);

  // Initialize with fallback data first
  useEffect(() => {
    setBaseTopics(dsaTopics);
  }, []);

  // Load the complete CSV data
  useEffect(() => {
    let mounted = true;
    
    const loadData = async () => {
      try {
        const loadedTopics = await getDSATopics();
        if (mounted && loadedTopics.length > 0) {
          setBaseTopics(loadedTopics);
        }
      } catch (error) {
        console.error('Error loading topics:', error);
      }
    };

    // Small delay to ensure initial render happens
    const timer = setTimeout(loadData, 100);
    
    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, []);

  // Update topics with completion status whenever data changes
  useEffect(() => {
    const updatedTopics = baseTopics.map(topic => ({
      ...topic,
      questions: topic.questions.map(question => ({
        ...question,
        completed: completedQuestions.includes(question.id),
        bookmarked: bookmarkedQuestions.includes(question.id)
      })),
      progress: Math.round((topic.questions.filter(q => completedQuestions.includes(q.id)).length / topic.questions.length) * 100)
    }));
    
    setTopics(updatedTopics);
  }, [baseTopics, completedQuestions, bookmarkedQuestions]);

  const toggleCompleted = (questionId: string) => {
    const isCompleted = completedQuestions.includes(questionId);
    const today = new Date().toDateString();
    
    if (isCompleted) {
      setCompletedQuestions(prev => prev.filter(id => id !== questionId));
    } else {
      setCompletedQuestions(prev => [...prev, questionId]);
      
      // Update streak
      if (lastCompletedDate === today) {
        // Same day, no streak change
      } else if (lastCompletedDate === new Date(Date.now() - 86400000).toDateString()) {
        // Yesterday, continue streak
        const newStreak = currentStreak + 1;
        setCurrentStreak(newStreak);
        setLongestStreak(Math.max(longestStreak, newStreak));
      } else {
        // Reset streak
        setCurrentStreak(1);
        setLongestStreak(Math.max(longestStreak, 1));
      }
      
      setLastCompletedDate(today);
    }
  };

  const toggleBookmarked = (questionId: string) => {
    const isBookmarked = bookmarkedQuestions.includes(questionId);
    
    if (isBookmarked) {
      setBookmarkedQuestions(prev => prev.filter(id => id !== questionId));
    } else {
      setBookmarkedQuestions(prev => [...prev, questionId]);
    }
  };

  const userProgress: UserProgress = {
    totalQuestions: baseTopics.reduce((sum, topic) => sum + topic.questions.length, 0),
    completedQuestions: completedQuestions.length,
    bookmarkedQuestions: bookmarkedQuestions.length,
    currentStreak,
    longestStreak,
    preferredLanguage
  };

  return {
    topics,
    userProgress,
    preferredLanguage,
    setPreferredLanguage,
    toggleCompleted,
    toggleBookmarked
  };
}