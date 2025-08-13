import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthState, User, LoginCredentials, RegisterCredentials } from '../types';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (credentials: RegisterCredentials) => Promise<boolean>;
  logout: () => void;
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

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const storedUser = localStorage.getItem('dsa-user');
        const authToken = localStorage.getItem('dsa-auth-token');
        
        if (storedUser && authToken) {
          const user = JSON.parse(storedUser);
          setAuthState({
            isAuthenticated: true,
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
      } catch (error) {
        console.error('Error initializing auth:', error);
        setAuthState({
          isAuthenticated: false,
          user: null,
          isLoading: false,
        });
      }
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check against stored users (simulate backend validation)
      const storedUsers = JSON.parse(localStorage.getItem('dsa-registered-users') || '[]');
      const user = storedUsers.find((u: User & { password: string }) => 
        u.email === credentials.email && u.password === credentials.password
      );
      
      if (user) {
        const userWithoutPassword = {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          createdAt: user.createdAt,
          lastLoginAt: new Date().toISOString(),
        };
        
        // Store auth data
        localStorage.setItem('dsa-user', JSON.stringify(userWithoutPassword));
        localStorage.setItem('dsa-auth-token', `token-${user.id}-${Date.now()}`);
        
        setAuthState({
          isAuthenticated: true,
          user: userWithoutPassword,
          isLoading: false,
        });
        
        return true;
      } else {
        throw new Error('Invalid email or password');
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const register = async (credentials: RegisterCredentials): Promise<boolean> => {
    try {
      // Validate passwords match
      if (credentials.password !== credentials.confirmPassword) {
        throw new Error('Passwords do not match');
      }
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if user already exists
      const storedUsers = JSON.parse(localStorage.getItem('dsa-registered-users') || '[]');
      const existingUser = storedUsers.find((u: User) => u.email === credentials.email);
      
      if (existingUser) {
        throw new Error('User with this email already exists');
      }
      
      // Create new user
      const newUser = {
        id: `user-${Date.now()}`,
        email: credentials.email,
        name: credentials.name,
        password: credentials.password, // In real app, this would be hashed
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${credentials.name}`,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      
      // Store user
      const updatedUsers = [...storedUsers, newUser];
      localStorage.setItem('dsa-registered-users', JSON.stringify(updatedUsers));
      
      // Auto-login after registration
      const userWithoutPassword = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        avatar: newUser.avatar,
        createdAt: newUser.createdAt,
        lastLoginAt: newUser.lastLoginAt,
      };
      
      localStorage.setItem('dsa-user', JSON.stringify(userWithoutPassword));
      localStorage.setItem('dsa-auth-token', `token-${newUser.id}-${Date.now()}`);
      
      setAuthState({
        isAuthenticated: true,
        user: userWithoutPassword,
        isLoading: false,
      });
      
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('dsa-user');
    localStorage.removeItem('dsa-auth-token');
    setAuthState({
      isAuthenticated: false,
      user: null,
      isLoading: false,
    });
  };

  const updateProfile = async (updates: Partial<User>): Promise<boolean> => {
    try {
      if (!authState.user) return false;
      
      const updatedUser = { ...authState.user, ...updates };
      
      // Update stored user data
      localStorage.setItem('dsa-user', JSON.stringify(updatedUser));
      
      // Update in registered users list
      const storedUsers = JSON.parse(localStorage.getItem('dsa-registered-users') || '[]');
      const updatedUsers = storedUsers.map((u: User) => 
        u.id === authState.user!.id ? { ...u, ...updates } : u
      );
      localStorage.setItem('dsa-registered-users', JSON.stringify(updatedUsers));
      
      setAuthState(prev => ({
        ...prev,
        user: updatedUser,
      }));
      
      return true;
    } catch (error) {
      console.error('Profile update error:', error);
      return false;
    }
  };

  const value: AuthContextType = {
    ...authState,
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
