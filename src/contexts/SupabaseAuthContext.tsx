import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { User, AuthState, LoginCredentials, RegisterCredentials } from '../types';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  register: (credentials: RegisterCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    isLoading: true,
  });

  // Convert Supabase user to our User type
  const mapSupabaseUser = async (supabaseUser: SupabaseUser): Promise<User | null> => {
    // Create a timeout promise to prevent hanging
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Database operation timeout')), 10000); // 10 second timeout
    });

    try {
      // Wrap the database operation with timeout
      const profileOperation = supabase
        .from('profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .single();

      const { data: profile, error } = await Promise.race([
        profileOperation,
        timeoutPromise
      ]);

      // Handle case where table doesn't exist or other database errors
      if (error) {
        console.warn('Database tables may not be set up yet or operation timed out:', error.message);
        
        // Return a basic user object based on Supabase auth data
        return {
          id: supabaseUser.id,
          email: supabaseUser.email || '',
          name: supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User',
          avatar: supabaseUser.user_metadata?.avatar_url,
          createdAt: supabaseUser.created_at,
          lastLoginAt: new Date().toISOString(),
        };
      }

      // If profile exists, return it
      if (profile) {
        return {
          id: profile.id,
          email: profile.email,
          name: profile.name,
          avatar: profile.avatar,
          createdAt: profile.created_at,
          lastLoginAt: new Date().toISOString(),
        };
      }

      // If no profile found but table exists, try to create one (with timeout)
      const newProfile = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        name: supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User',
        avatar: supabaseUser.user_metadata?.avatar_url,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const createOperation = supabase
        .from('profiles')
        .insert(newProfile)
        .select()
        .single();

      const { data: createdProfile, error: createError } = await Promise.race([
        createOperation,
        timeoutPromise
      ]);

      if (createError) {
        console.warn('Could not create profile, using basic user data:', createError.message);
        // Fallback to basic user object
        return {
          id: supabaseUser.id,
          email: supabaseUser.email || '',
          name: supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User',
          avatar: supabaseUser.user_metadata?.avatar_url,
          createdAt: supabaseUser.created_at,
          lastLoginAt: new Date().toISOString(),
        };
      }

      return {
        id: createdProfile.id,
        email: createdProfile.email,
        name: createdProfile.name,
        avatar: createdProfile.avatar,
        createdAt: createdProfile.created_at,
        lastLoginAt: new Date().toISOString(),
      };
    } catch (error) {
      console.warn('Error mapping Supabase user, using fallback:', error);
      // Fallback to basic user object
      return {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        name: supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User',
        avatar: supabaseUser.user_metadata?.avatar_url,
        createdAt: supabaseUser.created_at,
        lastLoginAt: new Date().toISOString(),
      };
    }
  };

  // Initialize auth state
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (mounted) {
          if (session?.user) {
            const user = await mapSupabaseUser(session.user);
            setAuthState({
              isAuthenticated: !!user,
              user,
              isLoading: false,
            });
          } else {
            setAuthState({
              isAuthenticated: false,
              user: null,
              isLoading: false,
            });
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        if (mounted) {
          setAuthState({
            isAuthenticated: false,
            user: null,
            isLoading: false,
          });
        }
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;

        if (session?.user) {
          const user = await mapSupabaseUser(session.user);
          setAuthState({
            isAuthenticated: !!user,
            user,
            isLoading: false,
          });
        } else {
          setAuthState({
            isAuthenticated: false,
            user: null,
            isLoading: false,
          });
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('Starting login process...');
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        console.warn('Login error:', error.message);
        return { success: false, error: error.message };
      }

      if (data.user) {
        console.log('User authenticated, mapping user data...');
        
        // Try to map user with timeout, but don't let it block login
        try {
          const user = await Promise.race([
            mapSupabaseUser(data.user),
            new Promise<User>((resolve) => {
              // Fallback after 5 seconds
              setTimeout(() => {
                console.warn('Database mapping timed out, using fallback user data');
                resolve({
                  id: data.user!.id,
                  email: data.user!.email || '',
                  name: data.user!.user_metadata?.name || data.user!.email?.split('@')[0] || 'User',
                  avatar: data.user!.user_metadata?.avatar_url,
                  createdAt: data.user!.created_at,
                  lastLoginAt: new Date().toISOString(),
                });
              }, 5000);
            })
          ]);

          setAuthState({
            isAuthenticated: true,
            user,
            isLoading: false,
          });
          
          console.log('Login successful');
        } catch (mappingError) {
          console.warn('User mapping failed, using basic user data:', mappingError);
          
          // Still set as authenticated with basic user data
          setAuthState({
            isAuthenticated: true,
            user: {
              id: data.user.id,
              email: data.user.email || '',
              name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
              avatar: data.user.user_metadata?.avatar_url,
              createdAt: data.user.created_at,
              lastLoginAt: new Date().toISOString(),
            },
            isLoading: false,
          });
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const register = async (credentials: RegisterCredentials): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('Starting registration process...');
      
      const { data, error } = await supabase.auth.signUp({
        email: credentials.email,
        password: credentials.password,
        options: {
          data: {
            name: credentials.name,
          },
        },
      });

      if (error) {
        console.warn('Registration error:', error.message);
        return { success: false, error: error.message };
      }

      if (data.user) {
        console.log('User registered, mapping user data...');
        
        // Try to map user with timeout, but don't let it block registration
        try {
          const user = await Promise.race([
            mapSupabaseUser(data.user),
            new Promise<User>((resolve) => {
              // Fallback after 5 seconds
              setTimeout(() => {
                console.warn('Database mapping timed out during registration, using fallback user data');
                resolve({
                  id: data.user!.id,
                  email: data.user!.email || '',
                  name: credentials.name || data.user!.email?.split('@')[0] || 'User',
                  avatar: data.user!.user_metadata?.avatar_url,
                  createdAt: data.user!.created_at,
                  lastLoginAt: new Date().toISOString(),
                });
              }, 5000);
            })
          ]);

          setAuthState({
            isAuthenticated: true,
            user,
            isLoading: false,
          });
          
          console.log('Registration successful');
        } catch (mappingError) {
          console.warn('User mapping failed during registration, using basic user data:', mappingError);
          
          // Still set as authenticated with basic user data
          setAuthState({
            isAuthenticated: true,
            user: {
              id: data.user.id,
              email: data.user.email || '',
              name: credentials.name || data.user.email?.split('@')[0] || 'User',
              avatar: data.user.user_metadata?.avatar_url,
              createdAt: data.user.created_at,
              lastLoginAt: new Date().toISOString(),
            },
            isLoading: false,
          });
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Logout error:', error);
      }
      
      setAuthState({
        isAuthenticated: false,
        user: null,
        isLoading: false,
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateProfile = async (updates: Partial<User>): Promise<boolean> => {
    if (!authState.user) return false;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: updates.name,
          avatar: updates.avatar,
          updated_at: new Date().toISOString(),
        })
        .eq('id', authState.user.id);

      if (error) {
        console.warn('Could not update profile in database:', error.message);
        // Still update local state even if database update fails
        setAuthState(prev => ({
          ...prev,
          user: prev.user ? { ...prev.user, ...updates } : null,
        }));
        return false;
      }

      // Update local state
      setAuthState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, ...updates } : null,
      }));

      return true;
    } catch (error) {
      console.warn('Error updating profile:', error);
      // Still update local state even if database update fails
      setAuthState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, ...updates } : null,
      }));
      return false;
    }
  };

  const value: AuthContextType = {
    isAuthenticated: authState.isAuthenticated,
    user: authState.user,
    isLoading: authState.isLoading,
    login,
    register,
    logout,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
