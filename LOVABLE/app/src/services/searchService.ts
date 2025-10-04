import { getApiUrl } from '@/lib/apiConfig';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  city?: string;
  state?: string;
  usbcCard?: string;
}

export interface SearchResults {
  users: User[];
  totalCount: number;
  query: string;
}

export interface SearchFilters {
  skillLevel?: number;
  city?: string;
  state?: string;
  hasUsbcCard?: boolean;
  limit?: number;
}

class SearchService {
  private async getBaseUrl(): Promise<string> {
    return `${await getApiUrl('/api/search')}`;
  }

  async searchUsers(query: string, filters?: SearchFilters): Promise<SearchResults> {
    const baseUrl = await this.getBaseUrl();
    const params = new URLSearchParams();
    
    params.append('q', query);
    
    if (filters?.skillLevel) params.append('skillLevel', filters.skillLevel.toString());
    if (filters?.city) params.append('city', filters.city);
    if (filters?.state) params.append('state', filters.state);
    if (filters?.hasUsbcCard !== undefined) params.append('hasUsbcCard', filters.hasUsbcCard.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await fetch(`${baseUrl}/users?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to search users');
    }

    return response.json();
  }

  async getTrendingUsers(limit: number = 10): Promise<User[]> {
    const baseUrl = await this.getBaseUrl();
    const response = await fetch(`${baseUrl}/trending?limit=${limit}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch trending users');
    }

    return response.json();
  }

  async getNearbyUsers(latitude?: number, longitude?: number, radiusKm: number = 50): Promise<User[]> {
    const baseUrl = await this.getBaseUrl();
    const params = new URLSearchParams();
    
    if (latitude) params.append('latitude', latitude.toString());
    if (longitude) params.append('longitude', longitude.toString());
    params.append('radiusKm', radiusKm.toString());

    const response = await fetch(`${baseUrl}/nearby?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch nearby users');
    }

    return response.json();
  }
}

export const searchService = new SearchService();

