// Authentication service for League Nite API integration
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: 'player' | 'organizer' | 'admin';
  averageScore?: number;
  preferredHand?: string;
  bowlingStyle?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  tokenType: string;
  user: User;
  message: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
}

import { initializeConfig, getAuthApiUrl, isFeatureEnabled } from '../lib/configManager';

class AuthService {
  private baseURL: string;
  private token: string | null = null;
  private user: User | null = null;

  constructor() {
    // Initialize with placeholder; will be set by ensureBaseUrl()
    this.baseURL = 'PLACEHOLDER';
    // Load token from localStorage on initialization
    this.token = localStorage.getItem('authToken');
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      try {
        const parsed = JSON.parse(userStr);
        // Clear old mock user data
        if (parsed.email === 'admin@leaguenite.com') {
          localStorage.removeItem('currentUser');
          localStorage.removeItem('authToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('tokenExpiresAt');
          this.user = null;
          this.token = null;
        } else {
          this.user = parsed;
        }
      } catch (e) {
        localStorage.removeItem('currentUser');
        this.user = null;
      }
    } else {
      // No user data found, ensure we're in a clean state
      this.user = null;
      this.token = null;
    }
  }

  private async ensureBaseUrl(): Promise<void> {
    if (this.baseURL !== 'PLACEHOLDER') {
      return;
    }

    await initializeConfig();
    this.baseURL = getAuthApiUrl();
    console.log('🔧 AuthService: Using baseURL:', this.baseURL);
  }

  // Get current authentication state
  get isAuthenticated(): boolean {
    return !!this.token && !!this.user;
  }

  get currentUser(): User | null {
    return this.user;
  }

  get authToken(): string | null {
    return this.token;
  }

  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    await this.ensureBaseUrl();

    try {
      console.log('🔧 AuthService: Attempting login to:', `${this.baseURL}/auth/login`);
      let response = await fetch(`${this.baseURL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const data = await response.json();

      // Check if login was actually successful
      if (!data.accessToken) {
        throw new Error(data.message || 'Login failed');
      }

      // Transform user data to match our frontend interface
      const transformedUser: User = {
        id: data.user?.id || '', // Backend returns lowercase 'id'
        email: data.user?.email || credentials.email, // Backend returns lowercase 'email'
        firstName: data.user?.userName?.split(' ')[0] || '', // Backend returns lowercase 'userName'
        lastName: data.user?.userName?.split(' ').slice(1).join(' ') || '',
        fullName: data.user?.userName || credentials.email,
        role: data.user?.role || 'player' // Backend returns lowercase 'role'
      };

      // Store authentication data
      this.token = data.accessToken;
      this.user = transformedUser;
      localStorage.setItem('authToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('currentUser', JSON.stringify(transformedUser));
      localStorage.setItem('tokenExpiresAt', data.expiresAt);

      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Test API connectivity
  async testConnection(): Promise<boolean> {
    await this.ensureBaseUrl();
    try {
      let testResponse = await fetch(`${this.baseURL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return testResponse.ok;
    } catch (error) {
      return false;
    }
  }

  // Register new user
  async register(userData: RegisterData): Promise<AuthResponse> {
    await this.ensureBaseUrl();

    try {
      // Transform data to match our API
      const requestBody = {
        email: userData.email,
        password: userData.password,
        confirmPassword: userData.confirmPassword,
        firstName: userData.firstName,
        lastName: userData.lastName
      };

      const response = await fetch(`${this.baseURL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Registration failed');
      }

      const data = await response.json();
      
      // Transform user data to match our frontend interface
      const transformedUser: User = {
        id: data.user?.id || '',
        email: data.user?.email || userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        fullName: `${userData.firstName} ${userData.lastName}`,
        role: data.user?.role || 'player'
      };
      
      // Store authentication data
      this.token = data.accessToken;
      this.user = transformedUser;
      localStorage.setItem('authToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken || '');
      localStorage.setItem('currentUser', JSON.stringify(transformedUser));
      localStorage.setItem('tokenExpiresAt', data.expiresAt || '');

      return {
        ...data,
        user: transformedUser
      };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  // Logout user
  logout(): void {
    this.token = null;
    this.user = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('tokenExpiresAt');
  }

  // Refresh token
  async refreshToken(): Promise<boolean> {
    await this.ensureBaseUrl();
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        return false;
      }

      const response = await fetch(`${this.baseURL}/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        this.logout();
        return false;
      }

      const data: AuthResponse = await response.json();
      
      // Update stored tokens
      this.token = data.accessToken;
      localStorage.setItem('authToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('tokenExpiresAt', data.expiresAt);

      return true;
    } catch (error) {
      this.logout();
      return false;
    }
  }

  // Check if token is expired
  isTokenExpired(): boolean {
    const expiresAt = localStorage.getItem('tokenExpiresAt');
    if (!expiresAt) return true;
    
    return new Date(expiresAt) <= new Date();
  }

  // Get authorization header for API requests
  getAuthHeaders(): Record<string, string> {
    if (!this.token) {
      return {};
    }
    
    return {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };
  }

  // Make authenticated API request
  async authenticatedRequest<T>(
    url: string, 
    options: RequestInit = {}
  ): Promise<T> {
    // Check if token is expired and refresh if needed
    if (this.isTokenExpired()) {
      const refreshed = await this.refreshToken();
      if (!refreshed) {
        throw new Error('Authentication required');
      }
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers,
      },
    });

    if (response.status === 401) {
      // Token might be invalid, try to refresh
      const refreshed = await this.refreshToken();
      if (refreshed) {
        // Retry the request with new token
        return this.authenticatedRequest<T>(url, options);
      } else {
        this.logout();
        throw new Error('Authentication required');
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || 'Request failed');
    }

    return response.json();
  }

  // Update user profile
  async updateProfile(profileData: Partial<User>): Promise<User> {
    try {
      const response = await this.authenticatedRequest<User>(
        `${this.baseURL}/auth/update-profile`,
        {
          method: 'PUT',
          body: JSON.stringify(profileData),
        }
      );

      // Update local user data
      this.user = { ...this.user, ...response } as User;
      localStorage.setItem('currentUser', JSON.stringify(this.user));

      return response;
    } catch (error) {
      throw error;
    }
  }

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await this.authenticatedRequest(
        `${this.baseURL}/auth/change-password`,
        {
          method: 'POST',
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmNewPassword: newPassword,
          }),
        }
      );
    } catch (error) {
      throw error;
    }
  }

  // Forgot password
  async forgotPassword(email: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseURL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to send reset email');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  // Reset password
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseURL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          newPassword,
          confirmNewPassword: newPassword,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to reset password');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;


