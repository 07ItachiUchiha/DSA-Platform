export interface DSAQuestion {
  id: string;
  topic: string;
  title: string;
  url?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  completed: boolean;
  bookmarked: boolean;
  languages?: string[];
}

export interface Topic {
  id: string;
  name: string;
  description?: string;
  questions: DSAQuestion[];
  progress: number;
}

export interface UserProgress {
  totalQuestions: number;
  completedQuestions: number;
  bookmarkedQuestions: number;
  currentStreak: number;
  longestStreak: number;
  preferredLanguage: string;
}

export interface ProgrammingLanguage {
  id: string;
  name: string;
  icon: string;
  color: string;
  extension: string;
}

// User and Authentication Types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  name: string;
  confirmPassword: string;
}