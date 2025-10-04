// Database Events Hook
// Simplified hook that focuses purely on database events (no local storage complexity)
// This is our "database-first" approach for the new Event system

import { useState, useEffect } from 'react';
import { DatabaseEventService } from '@/services/databaseEventService';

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

export const useDatabaseEvents = () => {
  const [events, setEvents] = useState<DatabaseEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = async () => {
    console.log('🔧 useDatabaseEvents: ========== LOADING DATABASE EVENTS ==========');
    setLoading(true);
    setError(null);

    try {
      const databaseService = DatabaseEventService.getInstance();
      const databaseEvents = await databaseService.getAllEvents();
      
      console.log('🔧 useDatabaseEvents: Loaded events from database:', databaseEvents.length);
      console.log('🔧 useDatabaseEvents: Events details:', databaseEvents.map(e => ({ 
        id: e.id, 
        name: e.name, 
        eventType: e.eventType,
        status: e.status,
        category: e.category
      })));
      
      setEvents(databaseEvents);
    } catch (err) {
      console.error('🔧 useDatabaseEvents: Error loading database events:', err);
      setError(err instanceof Error ? err.message : 'Failed to load database events');
    } finally {
      setLoading(false);
    }
  };

  const loadQuickEvents = async () => {
    console.log('🔧 useDatabaseEvents: ========== LOADING QUICK EVENTS FROM DATABASE ==========');
    setLoading(true);
    setError(null);

    try {
      const databaseService = DatabaseEventService.getInstance();
      const quickEvents = await databaseService.getQuickEvents();
      
      console.log('🔧 useDatabaseEvents: Loaded Quick Events from database:', quickEvents.length);
      console.log('🔧 useDatabaseEvents: Quick Events details:', quickEvents.map(e => ({ 
        id: e.id, 
        name: e.name, 
        eventType: e.eventType,
        status: e.status,
        category: e.category
      })));
      
      setEvents(quickEvents);
    } catch (err) {
      console.error('🔧 useDatabaseEvents: Error loading Quick Events from database:', err);
      setError(err instanceof Error ? err.message : 'Failed to load Quick Events from database');
    } finally {
      setLoading(false);
    }
  };

  const createEvent = async (eventData: any) => {
    console.log('🔧 useDatabaseEvents: ========== CREATING EVENT IN DATABASE ==========');
    console.log('🔧 useDatabaseEvents: Event data:', eventData);
    
    try {
      const databaseService = DatabaseEventService.getInstance();
      const createdEvent = await databaseService.createEvent(eventData);
      
      if (createdEvent) {
        console.log('🔧 useDatabaseEvents: Event created successfully:', createdEvent);
        // Refresh events list
        await loadEvents();
        return createdEvent;
      } else {
        console.warn('🔧 useDatabaseEvents: Failed to create event');
        return null;
      }
    } catch (err) {
      console.error('🔧 useDatabaseEvents: Error creating event:', err);
      setError(err instanceof Error ? err.message : 'Failed to create event');
      return null;
    }
  };

  const updateEvent = async (eventId: string, eventData: any) => {
    console.log('🔧 useDatabaseEvents: ========== UPDATING EVENT IN DATABASE ==========');
    console.log('🔧 useDatabaseEvents: Event ID:', eventId);
    console.log('🔧 useDatabaseEvents: Update data:', eventData);
    
    try {
      const databaseService = DatabaseEventService.getInstance();
      const updatedEvent = await databaseService.updateEvent(eventId, eventData);
      
      if (updatedEvent) {
        console.log('🔧 useDatabaseEvents: Event updated successfully:', updatedEvent);
        // Refresh events list
        await loadEvents();
        return updatedEvent;
      } else {
        console.warn('🔧 useDatabaseEvents: Failed to update event');
        return null;
      }
    } catch (err) {
      console.error('🔧 useDatabaseEvents: Error updating event:', err);
      setError(err instanceof Error ? err.message : 'Failed to update event');
      return null;
    }
  };

  const deleteEvent = async (eventId: string) => {
    console.log('🔧 useDatabaseEvents: ========== DELETING EVENT FROM DATABASE ==========');
    console.log('🔧 useDatabaseEvents: Event ID:', eventId);
    
    try {
      const databaseService = DatabaseEventService.getInstance();
      const success = await databaseService.deleteEvent(eventId);
      
      if (success) {
        console.log('🔧 useDatabaseEvents: Event deleted successfully');
        // Refresh events list
        await loadEvents();
        return true;
      } else {
        console.warn('🔧 useDatabaseEvents: Failed to delete event');
        return false;
      }
    } catch (err) {
      console.error('🔧 useDatabaseEvents: Error deleting event:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete event');
      return false;
    }
  };

  const refreshEvents = () => {
    console.log('🔧 useDatabaseEvents: Refreshing events...');
    loadEvents();
  };

  const refreshQuickEvents = () => {
    console.log('🔧 useDatabaseEvents: Refreshing Quick Events...');
    loadQuickEvents();
  };

  useEffect(() => {
    console.log('🔧 useDatabaseEvents: Hook initialized, loading events...');
    loadEvents();
  }, []);

  return {
    events,
    loading,
    error,
    loadEvents,
    loadQuickEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    refreshEvents,
    refreshQuickEvents
  };
};
