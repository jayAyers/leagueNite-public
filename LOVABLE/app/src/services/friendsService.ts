import { configManager } from '@/lib/configManager';

export interface Friend {
  id: string;
  name: string;
  email: string;
  acceptedAt?: string;
}

export interface FriendRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  message?: string;
  createdAt: string;
}

export interface UserSearch {
  id: string;
  name: string;
  email: string;
}

export interface SendFriendRequestData {
  addresseeId: string;
  message?: string;
}

class FriendsService {
  private static instance: FriendsService;
  private baseUrl: string;

  private constructor() {
    try {
      this.baseUrl = configManager.getMainApiUrl();
    } catch (error) {
      console.warn('🔧 FriendsService: ConfigManager not initialized, using fallback URL');
      this.baseUrl = 'http://localhost:7003'; // Fallback URL
    }
  }

  public static getInstance(): FriendsService {
    if (!FriendsService.instance) {
      FriendsService.instance = new FriendsService();
    }
    return FriendsService.instance;
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const authToken = localStorage.getItem('authToken') || localStorage.getItem('accessToken');
    
    console.log('🔧 FriendsService: Making request to:', endpoint);
    console.log('🔧 FriendsService: Auth token available:', !!authToken);
    console.log('🔧 FriendsService: Auth token preview:', authToken ? `${authToken.substring(0, 20)}...` : 'None');
    
    // Try to get the current API URL, fallback to stored baseUrl
    let apiUrl: string;
    try {
      apiUrl = configManager.getMainApiUrl();
    } catch (error) {
      apiUrl = this.baseUrl; // Use fallback URL
    }
    
    console.log('🔧 FriendsService: Using API URL:', apiUrl);
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>
    };

    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    } else {
      console.warn('🔧 FriendsService: No auth token available for request');
    }

    const response = await fetch(`${apiUrl}/api/friends${endpoint}`, {
      ...options,
      headers
    });

    console.log('🔧 FriendsService: Response status:', response.status);
    console.log('🔧 FriendsService: Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      // Handle 401 Unauthorized - token is invalid/expired
      if (response.status === 401) {
        console.error('🔧 FriendsService: Authentication failed (401) - clearing auth data');
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('tokenExpiresAt');
        // Redirect to login or reload page to trigger auth check
        window.location.reload();
        throw new Error('Authentication required. Please log in again.');
      }

      const errorText = await response.text();
      console.error('🔧 FriendsService: API error response:', errorText);
      throw new Error(`Friends API error: ${response.status} ${errorText}`);
    }

    if (response.status === 204) {
      return {} as T; // No content response
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const text = await response.text();
      return text ? JSON.parse(text) : {} as T;
    }

    return {} as T;
  }

  // Test authentication
  public async testAuth(): Promise<any> {
    console.log('🔧 FriendsService: Testing authentication');
    return this.makeRequest<any>('/test');
  }

  // Get all friends
  public async getFriends(): Promise<Friend[]> {
    console.log('🔧 FriendsService: Getting friends list');
    return this.makeRequest<Friend[]>('');
  }

  // Get pending friend requests
  public async getFriendRequests(): Promise<FriendRequest[]> {
    console.log('🔧 FriendsService: Getting friend requests');
    return this.makeRequest<FriendRequest[]>('/requests');
  }

  // Send a friend request
  public async sendFriendRequest(data: SendFriendRequestData): Promise<void> {
    console.log('🔧 FriendsService: Sending friend request to:', data.addresseeId);
    return this.makeRequest<void>('/send', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Accept a friend request
  public async acceptFriendRequest(requestId: string): Promise<void> {
    console.log('🔧 FriendsService: Accepting friend request:', requestId);
    return this.makeRequest<void>(`/${requestId}/accept`, {
      method: 'POST'
    });
  }

  // Decline a friend request
  public async declineFriendRequest(requestId: string): Promise<void> {
    console.log('🔧 FriendsService: Declining friend request:', requestId);
    return this.makeRequest<void>(`/${requestId}/decline`, {
      method: 'POST'
    });
  }

  // Remove a friend
  public async removeFriend(friendId: string): Promise<void> {
    console.log('🔧 FriendsService: Removing friend:', friendId);
    return this.makeRequest<void>(`/${friendId}`, {
      method: 'DELETE'
    });
  }

  // Search for users to add as friends
  public async searchUsers(query: string): Promise<UserSearch[]> {
    console.log('🔧 FriendsService: Searching users with query:', query);
    return this.makeRequest<UserSearch[]>(`/search?query=${encodeURIComponent(query)}`);
  }

  // Debug method to see all users in database
  public async debugUsers(): Promise<any> {
    console.log('🔧 FriendsService: Debugging users in database');
    return this.makeRequest<any>('/debug/users');
  }

  // Check if two users are friends
  public async areFriends(userId1: string, userId2: string): Promise<boolean> {
    try {
      const friends = await this.getFriends();
      return friends.some(friend => friend.id === userId2);
    } catch (error) {
      console.error('🔧 FriendsService: Error checking friendship:', error);
      return false;
    }
  }

  // Get friend by ID
  public async getFriendById(friendId: string): Promise<Friend | null> {
    try {
      const friends = await this.getFriends();
      return friends.find(friend => friend.id === friendId) || null;
    } catch (error) {
      console.error('🔧 FriendsService: Error getting friend by ID:', error);
      return null;
    }
  }
}

export default FriendsService;