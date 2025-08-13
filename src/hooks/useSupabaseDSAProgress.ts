import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { dsaTopics, getDSATopics } from '../data/dsaData';
import { Topic, UserProgress } from '../types';
import { useAuth } from '../contexts/SupabaseAuthContext';

export function useSupabaseDSAProgress() {
  const { user, isAuthenticated } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [baseTopics, setBaseTopics] = useState<Topic[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress>({
    completedQuestions: 0,
    totalQuestions: 0,
    bookmarkedQuestions: 0,
    currentStreak: 0,
    longestStreak: 0,
    preferredLanguage: 'cpp',
  });
  const [isLoading, setIsLoading] = useState(true);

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
        console.error('Error loading CSV data:', error);
      }
    };

    loadData();
    return () => { mounted = false; };
  }, []);

  const updateTopicsWithProgress = useCallback((completed: string[], bookmarked: string[]) => {
    const updatedTopics = baseTopics.map(topic => ({
      ...topic,
      questions: topic.questions.map(question => ({
        ...question,
        completed: completed.includes(question.id),
        bookmarked: bookmarked.includes(question.id),
      })),
    }));
    setTopics(updatedTopics);
  }, [baseTopics]);

  const calculateTotalQuestions = useCallback((topics: Topic[]) => {
    return topics.reduce((sum, topic) => sum + topic.questions.length, 0);
  }, []);

  // Load user progress from Supabase when user is authenticated
  useEffect(() => {
    const loadLocalProgress = () => {
      try {
        const completed = JSON.parse(localStorage.getItem('dsa-completed') || '[]');
        const bookmarked = JSON.parse(localStorage.getItem('dsa-bookmarked') || '[]');
        const preferredLanguage = localStorage.getItem('dsa-preferred-language') || 'cpp';
        const currentStreak = parseInt(localStorage.getItem('dsa-current-streak') || '0');
        const longestStreak = parseInt(localStorage.getItem('dsa-longest-streak') || '0');

        updateTopicsWithProgress(completed, bookmarked);
        setUserProgress({
          completedQuestions: completed.length,
          totalQuestions: calculateTotalQuestions(baseTopics),
          bookmarkedQuestions: bookmarked.length,
          currentStreak,
          longestStreak,
          preferredLanguage,
        });
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading local progress:', error);
        setIsLoading(false);
      }
    };

    const loadUserProgressFromSupabase = async () => {
      if (!user) return;

      try {
        setIsLoading(true);

        // Load user progress - handle case where table doesn't exist
        const { data: progressData, error: progressError } = await supabase
          .from('user_progress')
          .select('*')
          .eq('user_id', user.id);

        if (progressError) {
          console.warn('Could not load user progress from database:', progressError.message);
          console.info('Database tables may not be set up yet. Using local storage fallback.');
          loadLocalProgress();
          return;
        }

        // Load user stats - handle case where table doesn't exist
        const { data: statsData, error: statsError } = await supabase
          .from('user_stats')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (statsError && statsError.code !== 'PGRST116') {
          console.warn('Could not load user stats from database:', statsError.message);
        }

        const completed = progressData?.filter(p => p.completed).map(p => p.question_id) || [];
        const bookmarked = progressData?.filter(p => p.bookmarked).map(p => p.question_id) || [];
        const preferredLanguage = progressData?.[0]?.preferred_language || 'cpp';

        updateTopicsWithProgress(completed, bookmarked);
        setUserProgress({
          completedQuestions: completed.length,
          totalQuestions: calculateTotalQuestions(baseTopics),
          bookmarkedQuestions: bookmarked.length,
          currentStreak: statsData?.current_streak || 0,
          longestStreak: statsData?.longest_streak || 0,
          preferredLanguage,
        });
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading user progress from Supabase:', error);
        loadLocalProgress();
      }
    };

    if (!user || !isAuthenticated) {
      // Use localStorage for anonymous users
      loadLocalProgress();
      return;
    }

    loadUserProgressFromSupabase();
  }, [user, isAuthenticated, baseTopics, updateTopicsWithProgress, calculateTotalQuestions]);

  const saveProgressToSupabase = async (questionId: string, updates: { completed?: boolean; bookmarked?: boolean }) => {
    if (!user) return;

    try {
      const { data: existing, error: fetchError } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user.id)
        .eq('question_id', questionId)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        console.warn('Could not fetch progress from database:', fetchError.message);
        console.info('Database tables may not be set up yet. Progress will be saved locally.');
        return;
      }

      if (existing) {
        // Update existing record
        const { error: updateError } = await supabase
          .from('user_progress')
          .update({
            ...updates,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (updateError) {
          console.warn('Could not update progress in database:', updateError.message);
        }
      } else {
        // Create new record
        const { error: insertError } = await supabase
          .from('user_progress')
          .insert({
            user_id: user.id,
            question_id: questionId,
            completed: updates.completed || false,
            bookmarked: updates.bookmarked || false,
            preferred_language: userProgress.preferredLanguage,
          });

        if (insertError) {
          console.warn('Could not insert progress to database:', insertError.message);
        }
      }

      // Update user stats if question was completed
      if (updates.completed !== undefined) {
        await updateUserStats();
      }
    } catch (error) {
      console.warn('Error saving progress to Supabase:', error);
    }
  };

  const updateUserStats = async () => {
    if (!user) return;

    try {
      const completedCount = topics.reduce((sum, topic) => 
        sum + topic.questions.filter(q => q.completed).length, 0);
      
      const bookmarkedCount = topics.reduce((sum, topic) => 
        sum + topic.questions.filter(q => q.bookmarked).length, 0);

      const { data: existingStats, error: fetchError } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        console.warn('Could not fetch user stats from database:', fetchError.message);
        console.info('Database tables may not be set up yet. Stats will be calculated locally.');
        return;
      }

      const statsUpdate = {
        user_id: user.id,
        total_completed: completedCount,
        total_bookmarked: bookmarkedCount,
        updated_at: new Date().toISOString(),
      };

      if (fetchError && fetchError.code === 'PGRST116') {
        // Create new stats record
        const { error: insertError } = await supabase.from('user_stats').insert({
          ...statsUpdate,
          current_streak: 1,
          longest_streak: 1,
          last_completed_date: new Date().toISOString(),
        });

        if (insertError) {
          console.warn('Could not create user stats in database:', insertError.message);
        }
      } else if (!fetchError && existingStats) {
        // Update existing stats
        const { error: updateError } = await supabase
          .from('user_stats')
          .update(statsUpdate)
          .eq('user_id', user.id);

        if (updateError) {
          console.warn('Could not update user stats in database:', updateError.message);
        }
      }
    } catch (error) {
      console.warn('Error updating user stats:', error);
    }
  };

  const toggleCompleted = async (questionId: string) => {
    const question = topics
      .flatMap(topic => topic.questions)
      .find(q => q.id === questionId);

    if (!question) return;

    const newCompleted = !question.completed;
    
    // Update local state immediately
    const updatedTopics = topics.map(topic => ({
      ...topic,
      questions: topic.questions.map(q =>
        q.id === questionId ? { ...q, completed: newCompleted } : q
      ),
    }));
    setTopics(updatedTopics);

    const newCompletedCount = updatedTopics
      .flatMap(topic => topic.questions)
      .filter(q => q.completed).length;

    setUserProgress(prev => ({
      ...prev,
      completedQuestions: newCompletedCount,
    }));

    // Save to backend
    if (isAuthenticated && user) {
      await saveProgressToSupabase(questionId, { completed: newCompleted });
    } else {
      // Save to localStorage for anonymous users
      const completed = updatedTopics
        .flatMap(topic => topic.questions)
        .filter(q => q.completed)
        .map(q => q.id);
      localStorage.setItem('dsa-completed', JSON.stringify(completed));
    }
  };

  const toggleBookmarked = async (questionId: string) => {
    const question = topics
      .flatMap(topic => topic.questions)
      .find(q => q.id === questionId);

    if (!question) return;

    const newBookmarked = !question.bookmarked;
    
    // Update local state immediately
    const updatedTopics = topics.map(topic => ({
      ...topic,
      questions: topic.questions.map(q =>
        q.id === questionId ? { ...q, bookmarked: newBookmarked } : q
      ),
    }));
    setTopics(updatedTopics);

    const newBookmarkedCount = updatedTopics
      .flatMap(topic => topic.questions)
      .filter(q => q.bookmarked).length;

    setUserProgress(prev => ({
      ...prev,
      bookmarkedQuestions: newBookmarkedCount,
    }));

    // Save to backend
    if (isAuthenticated && user) {
      await saveProgressToSupabase(questionId, { bookmarked: newBookmarked });
    } else {
      // Save to localStorage for anonymous users
      const bookmarked = updatedTopics
        .flatMap(topic => topic.questions)
        .filter(q => q.bookmarked)
        .map(q => q.id);
      localStorage.setItem('dsa-bookmarked', JSON.stringify(bookmarked));
    }
  };

  const setPreferredLanguage = async (language: string) => {
    setUserProgress(prev => ({ ...prev, preferredLanguage: language }));

    if (isAuthenticated && user) {
      // Update all user progress records with new preferred language
      try {
        const { error } = await supabase
          .from('user_progress')
          .update({ preferred_language: language })
          .eq('user_id', user.id);

        if (error) {
          console.warn('Could not update preferred language in database:', error.message);
          console.info('Database tables may not be set up yet. Language preference will be saved locally.');
        }
      } catch (error) {
        console.warn('Error updating preferred language:', error);
      }
    } else {
      localStorage.setItem('dsa-preferred-language', language);
    }
  };

  return {
    topics,
    userProgress,
    preferredLanguage: userProgress.preferredLanguage,
    setPreferredLanguage,
    toggleCompleted,
    toggleBookmarked,
    isLoading,
  };
}
