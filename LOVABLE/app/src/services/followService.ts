import { getApiUrl } from '@/lib/apiConfig';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  city?: string;
  state?: string;
}

export interface FollowCounts {
  followerCount: number;
  followingCount: number;
}

class FollowService {
  private async getBaseUrl(): Promise<string> {
    return `${await getApiUrl('/api/follow')}`;
  }

  async getFollowers(): Promise<User[]> {
    const baseUrl = await this.getBaseUrl();
    const response = await fetch(`${baseUrl}/followers`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch followers');
    }

    return response.json();
  }

  async getFollowing(): Promise<User[]> {
    const baseUrl = await this.getBaseUrl();
    const response = await fetch(`${baseUrl}/following`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch following');
    }

    return response.json();
  }

  async getMutualFollows(): Promise<User[]> {
    const baseUrl = await this.getBaseUrl();
    const response = await fetch(`${baseUrl}/mutual`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch mutual follows');
    }

    return response.json();
  }

  async followUser(userId: string): Promise<void> {
    const baseUrl = await this.getBaseUrl();
    const response = await fetch(`${baseUrl}/${userId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to follow user');
    }
  }

  async unfollowUser(userId: string): Promise<void> {
    const baseUrl = await this.getBaseUrl();
    const response = await fetch(`${baseUrl}/${userId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to unfollow user');
    }
  }

  async checkFollowing(userId: string): Promise<boolean> {
    const baseUrl = await this.getBaseUrl();
    const response = await fetch(`${baseUrl}/check/${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to check following status');
    }

    return response.json();
  }

  async getCounts(): Promise<FollowCounts> {
    const baseUrl = await this.getBaseUrl();
    const response = await fetch(`${baseUrl}/counts`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch follow counts');
    }

    return response.json();
  }

  async getSuggestedUsers(limit: number = 10): Promise<User[]> {
    const baseUrl = await this.getBaseUrl();
    const response = await fetch(`${baseUrl}/suggested?limit=${limit}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch suggested users');
    }

    return response.json();
  }
}

export const followService = new FollowService();

