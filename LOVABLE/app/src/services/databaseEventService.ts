// Database Event Service
// Simplified service that focuses purely on database events (no local storage complexity)
// This is our "database-first" approach for the new Event system

import { configManager } from '@/lib/configManager';

interface DatabaseEvent {
  id: string;
  name: string;
  description: string;
  eventType: number; // 0=Scheduled, 1=Live, 2=Completed, 3=Cancelled
  category: string;
  status: number; // 0=Scheduled, 1=Live, 2=Completed, 3=Cancelled
  startDate: string;
  endDate: string;
  location: string;
  maxPlayers: number;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  players?: any[];
}

interface CreateEventRequest {
  name: string;
  description: string;
  eventType: number;
  category: string;
  status: number;
  startDate: string;
  endDate: string;
  location: string;
  maxPlayers: number;
  isPublic: boolean;
}

export class DatabaseEventService {
  private static instance: DatabaseEventService;

  private constructor() {}

  public static getInstance(): DatabaseEventService {
    if (!DatabaseEventService.instance) {
      DatabaseEventService.instance = new DatabaseEventService();
    }
    return DatabaseEventService.instance;
  }

  // Get all events from database
  public async getAllEvents(): Promise<DatabaseEvent[]> {
    console.log('🔧 DatabaseEventService: ========== LOADING ALL EVENTS FROM DATABASE ==========');
    
    try {
      const authToken = localStorage.getItem('authToken');
      console.log('🔧 DatabaseEventService: Auth token available:', !!authToken);

      let apiUrl: string;
      try {
        apiUrl = configManager.getMainApiUrl();
        console.log('🔧 DatabaseEventService: API URL:', apiUrl);
      } catch (error) {
        console.warn('🔧 DatabaseEventService: ConfigManager not initialized, using fallback URL');
        apiUrl = 'http://localhost:7003'; // Fallback URL
        console.log('🔧 DatabaseEventService: Using fallback API URL:', apiUrl);
      }

      // Build headers - make auth optional for public events
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${apiUrl}/api/events`, {
        headers
      });

      console.log('🔧 DatabaseEventService: API Response Status:', response.status);
      console.log('🔧 DatabaseEventService: API Response OK:', response.ok);

      if (response.ok) {
        const events = await response.json();
        console.log('🔧 DatabaseEventService: Loaded events from database:', events.length);
        return events;
      } else {
        console.warn('🔧 DatabaseEventService: Failed to load events from database:', response.status);
        return [];
      }
    } catch (error) {
      console.error('🔧 DatabaseEventService: Error loading events from database:', error);
      return [];
    }
  }

  // Get Quick Events from database (filtered)
  public async getQuickEvents(): Promise<DatabaseEvent[]> {
    console.log('🔧 DatabaseEventService: ========== LOADING QUICK EVENTS FROM DATABASE ==========');
    
    try {
      const authToken = localStorage.getItem('authToken');
      console.log('🔧 DatabaseEventService: Auth token available:', !!authToken);

      let apiUrl: string;
      try {
        apiUrl = configManager.getMainApiUrl();
        console.log('🔧 DatabaseEventService: API URL:', apiUrl);
      } catch (error) {
        console.warn('🔧 DatabaseEventService: ConfigManager not initialized, using fallback URL');
        apiUrl = 'http://localhost:7003'; // Fallback URL
        console.log('🔧 DatabaseEventService: Using fallback API URL:', apiUrl);
      }

      // Build headers - make auth optional for public events
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${apiUrl}/api/quickevents`, {
        headers
      });

      console.log('🔧 DatabaseEventService: API Response Status:', response.status);
      console.log('🔧 DatabaseEventService: API Response OK:', response.ok);

      if (response.ok) {
        const events = await response.json();
        console.log('🔧 DatabaseEventService: Loaded Quick Events from database:', events.length);
        return events;
      } else {
        console.warn('🔧 DatabaseEventService: Failed to load Quick Events from database:', response.status);
        return [];
      }
    } catch (error) {
      console.error('🔧 DatabaseEventService: Error loading Quick Events from database:', error);
      return [];
    }
  }

  // Create a new event in database
  public async createEvent(eventData: CreateEventRequest): Promise<DatabaseEvent | null> {
    console.log('🔧 DatabaseEventService: ========== CREATING EVENT IN DATABASE ==========');
    console.log('🔧 DatabaseEventService: Event data:', eventData);
    
    try {
      const authToken = localStorage.getItem('authToken');
      console.log('🔧 DatabaseEventService: Auth token available:', !!authToken);

      let apiUrl: string;
      try {
        apiUrl = configManager.getMainApiUrl();
        console.log('🔧 DatabaseEventService: API URL:', apiUrl);
      } catch (error) {
        console.warn('🔧 DatabaseEventService: ConfigManager not initialized, using fallback URL');
        apiUrl = 'http://localhost:7003'; // Fallback URL
        console.log('🔧 DatabaseEventService: Using fallback API URL:', apiUrl);
      }

      // Build headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${apiUrl}/api/events`, {
        method: 'POST',
        headers,
        body: JSON.stringify(eventData)
      });

      console.log('🔧 DatabaseEventService: API Response Status:', response.status);
      console.log('🔧 DatabaseEventService: API Response OK:', response.ok);

      if (response.ok) {
        const createdEvent = await response.json();
        console.log('🔧 DatabaseEventService: Event created successfully:', createdEvent);
        return createdEvent;
      } else {
        const errorText = await response.text();
        console.warn('🔧 DatabaseEventService: Failed to create event:', response.status, response.statusText);
        console.warn('🔧 DatabaseEventService: Error details:', errorText);
        return null;
      }
    } catch (error) {
      console.error('🔧 DatabaseEventService: Error creating event:', error);
      return null;
    }
  }

  // Update an existing event in database
  public async updateEvent(eventId: string, eventData: Partial<CreateEventRequest>): Promise<DatabaseEvent | null> {
    console.log('🔧 DatabaseEventService: ========== UPDATING EVENT IN DATABASE ==========');
    console.log('🔧 DatabaseEventService: Event ID:', eventId);
    console.log('🔧 DatabaseEventService: Update data:', eventData);
    
    try {
      const authToken = localStorage.getItem('authToken');
      console.log('🔧 DatabaseEventService: Auth token available:', !!authToken);

      let apiUrl: string;
      try {
        apiUrl = configManager.getMainApiUrl();
        console.log('🔧 DatabaseEventService: API URL:', apiUrl);
      } catch (error) {
        console.warn('🔧 DatabaseEventService: ConfigManager not initialized, using fallback URL');
        apiUrl = 'http://localhost:7003'; // Fallback URL
        console.log('🔧 DatabaseEventService: Using fallback API URL:', apiUrl);
      }

      // Build headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${apiUrl}/api/events/${eventId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(eventData)
      });

      console.log('🔧 DatabaseEventService: API Response Status:', response.status);
      console.log('🔧 DatabaseEventService: API Response OK:', response.ok);

      if (response.ok) {
        const updatedEvent = await response.json();
        console.log('🔧 DatabaseEventService: Event updated successfully:', updatedEvent);
        return updatedEvent;
      } else {
        const errorText = await response.text();
        console.warn('🔧 DatabaseEventService: Failed to update event:', response.status, response.statusText);
        console.warn('🔧 DatabaseEventService: Error details:', errorText);
        return null;
      }
    } catch (error) {
      console.error('🔧 DatabaseEventService: Error updating event:', error);
      return null;
    }
  }

  // Delete an event from database
  public async deleteEvent(eventId: string): Promise<boolean> {
    console.log('🔧 DatabaseEventService: ========== DELETING EVENT FROM DATABASE ==========');
    console.log('🔧 DatabaseEventService: Event ID:', eventId);
    
    try {
      const authToken = localStorage.getItem('authToken');
      console.log('🔧 DatabaseEventService: Auth token available:', !!authToken);

      let apiUrl: string;
      try {
        apiUrl = configManager.getMainApiUrl();
        console.log('🔧 DatabaseEventService: API URL:', apiUrl);
      } catch (error) {
        console.warn('🔧 DatabaseEventService: ConfigManager not initialized, using fallback URL');
        apiUrl = 'http://localhost:7003'; // Fallback URL
        console.log('🔧 DatabaseEventService: Using fallback API URL:', apiUrl);
      }

      // Build headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${apiUrl}/api/events/${eventId}`, {
        method: 'DELETE',
        headers
      });

      console.log('🔧 DatabaseEventService: API Response Status:', response.status);
      console.log('🔧 DatabaseEventService: API Response OK:', response.ok);

      if (response.ok) {
        console.log('🔧 DatabaseEventService: Event deleted successfully');
        return true;
      } else {
        const errorText = await response.text();
        console.warn('🔧 DatabaseEventService: Failed to delete event:', response.status, response.statusText);
        console.warn('🔧 DatabaseEventService: Error details:', errorText);
        return false;
      }
    } catch (error) {
      console.error('🔧 DatabaseEventService: Error deleting event:', error);
      return false;
    }
  }

  // Get a single event by ID
  public async getEventById(eventId: string): Promise<DatabaseEvent | null> {
    console.log('🔧 DatabaseEventService: ========== LOADING EVENT BY ID ==========');
    console.log('🔧 DatabaseEventService: Event ID:', eventId);
    
    try {
      const authToken = localStorage.getItem('authToken');
      console.log('🔧 DatabaseEventService: Auth token available:', !!authToken);

      let apiUrl: string;
      try {
        apiUrl = configManager.getMainApiUrl();
        console.log('🔧 DatabaseEventService: API URL:', apiUrl);
      } catch (error) {
        console.warn('🔧 DatabaseEventService: ConfigManager not initialized, using fallback URL');
        apiUrl = 'http://localhost:7003'; // Fallback URL
        console.log('🔧 DatabaseEventService: Using fallback API URL:', apiUrl);
      }

      // Build headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${apiUrl}/api/events/${eventId}`, {
        headers
      });

      console.log('🔧 DatabaseEventService: API Response Status:', response.status);
      console.log('🔧 DatabaseEventService: API Response OK:', response.ok);

      if (response.ok) {
        const event = await response.json();
        console.log('🔧 DatabaseEventService: Event loaded successfully:', event);
        return event;
      } else {
        console.warn('🔧 DatabaseEventService: Failed to load event:', response.status, response.statusText);
        return null;
      }
    } catch (error) {
      console.error('🔧 DatabaseEventService: Error loading event:', error);
      return null;
    }
  }
}
