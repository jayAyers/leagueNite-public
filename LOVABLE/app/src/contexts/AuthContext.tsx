import React, { createContext, useContext, useEffect, useState } from 'react';
import authService, { User } from '@/services/authService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (userData: any) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already authenticated on app load
    const initializeAuth = async () => {
      try {
        // Check for existing authentication
        
        // Check if we have a stored token
        if (authService.isAuthenticated) {
          // Check if token is expired and refresh if needed
          if (authService.isTokenExpired()) {
            const refreshed = await authService.refreshToken();
            if (refreshed) {
              setUser(authService.currentUser);
            } else {
              authService.logout();
              setUser(null);
            }
          } else {
            setUser(authService.currentUser);
          }
        } else {
          // Clear any old mock user data from localStorage
          const currentUser = localStorage.getItem('currentUser');
          if (currentUser) {
            try {
              const parsed = JSON.parse(currentUser);
              if (parsed.email === 'admin@leaguenite.com') {
                localStorage.removeItem('currentUser');
                localStorage.removeItem('authToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('tokenExpiresAt');
              }
            } catch (e) {
              localStorage.removeItem('currentUser');
            }
          }
          setUser(null);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        authService.logout();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authService.login({ email, password });

      if (!response.user && !response.accessToken) {
        throw new Error(response.message || 'Login failed');
      }

      const currentUser = authService.currentUser;
      setUser(currentUser);
      return response.user;
    } catch (error) {
      console.error('Login failed:', error);
      authService.logout();
      setUser(null);
      throw error;
    }
  };

  const register = async (userData: any) => {
    try {
      const response = await authService.register(userData);
      const currentUser = authService.currentUser;
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    try {
      // Proactively clear any settings that rely on auth-only features
      // Consumers can react (e.g., Settings page will see isAuthenticated=false)
      const evt = new Event('leaguenite:logout');
      window.dispatchEvent(evt);
    } catch {}
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
