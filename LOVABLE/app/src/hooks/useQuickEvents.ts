import { useState, useEffect } from 'react';
import { QuickEventSyncService } from '@/services/quickEventSyncService';

interface QuickEvent {
  id: string;
  name: string;
  description: string;
  eventType: string;
  category: string;
  status: string;
  players: any[];
  currentGame: number;
  maxGames: number;
  createdAt: string;
  updatedAt: string;
  linkedEventId?: string;
  isApiEvent?: boolean;
  // Permission fields
  ownerId?: string;
  ownerName?: string;
  adminIds?: string[];
  adminNames?: string[];
}

// API response interface
interface ApiQuickEvent {
  id: string;
  name: string;
  description: string;
  eventType: number;
  category: string;
  status: number;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  eventData?: string; // JSON string
  ownerId?: string;
  ownerName?: string;
  adminIds?: string; // JSON string
  adminNames?: string; // JSON string
  localStorageId?: string;
}

export const useQuickEvents = () => {
  const [quickEvents, setQuickEvents] = useState<QuickEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadQuickEvents = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load from localStorage first
      const savedSessions = localStorage.getItem('scoringSessions');
      let localQuickEvents: QuickEvent[] = [];

      if (savedSessions) {
        const sessions = JSON.parse(savedSessions);
        localQuickEvents = sessions.filter((session: any) =>
          session.type === 'quick-game' || session.eventType === 'quick-game'
        );
      }

            // Try to load from API if online
            let apiQuickEvents: ApiQuickEvent[] = [];

            try {
              const syncService = QuickEventSyncService.getInstance();
              apiQuickEvents = await syncService.loadQuickEventsFromApi();
            } catch (error) {
              console.warn('Quick Events API sync failed:', error);
              apiQuickEvents = [];
            }

      // Merge local and API events with DB events taking precedence
      const allQuickEvents: QuickEvent[] = [];
      
      // First, add all API events (DB events take precedence)
      apiQuickEvents.forEach(apiEvent => {
        let parsedEventData = null;
        let players: any[] = [];
        let currentGame = 1;
        let maxGames = 1;
        
        // Try to parse the full event data from JSON
        if (apiEvent.eventData) {
          try {
            parsedEventData = JSON.parse(apiEvent.eventData);
            players = parsedEventData.players || [];
            currentGame = parsedEventData.currentGame || 1;
            maxGames = parsedEventData.maxGames || 1;
          } catch (error) {
            console.warn('Failed to parse event data from API:', error);
          }
        }
        
        const quickEvent: QuickEvent = {
          id: apiEvent.id,
          name: apiEvent.name,
          description: apiEvent.description,
          eventType: 'quick-game',
          category: 'quick-game',
          status: apiEvent.status === 1 ? 'active' : 'completed',
          players: players, // Full players data from API
          currentGame: currentGame,
          maxGames: maxGames,
          createdAt: apiEvent.startDate || apiEvent.createdAt,
          updatedAt: apiEvent.updatedAt || apiEvent.startDate || apiEvent.createdAt,
          linkedEventId: apiEvent.id,
          isApiEvent: true,
          // Add permission data from API
          ownerId: apiEvent.ownerId,
          ownerName: apiEvent.ownerName,
          adminIds: apiEvent.adminIds ? JSON.parse(apiEvent.adminIds) : [],
          adminNames: apiEvent.adminNames ? JSON.parse(apiEvent.adminNames) : []
        };
        allQuickEvents.push(quickEvent);
      });

      // Then, add local events that don't have a corresponding API event
      localQuickEvents.forEach(localEvent => {
        console.log('🔧 useQuickEvents: Checking local event:', {
          id: localEvent.id,
          name: localEvent.name,
          linkedEventId: localEvent.linkedEventId
        });
        
        const hasApiVersion = apiQuickEvents.some(apiEvent => {
          // Match by linkedEventId (primary) or direct ID match (fallback)
          const match = localEvent.linkedEventId === apiEvent.id || localEvent.id === apiEvent.id;
          if (match) {
            console.log('🔧 useQuickEvents: Found API match for local event:', {
              localId: localEvent.id,
              localName: localEvent.name,
              apiId: apiEvent.id,
              apiName: apiEvent.name,
              linkedEventId: localEvent.linkedEventId,
              matchType: localEvent.linkedEventId === apiEvent.id ? 'linkedEventId' : 'directId'
            });
          }
          return match;
        });
        
        console.log('🔧 useQuickEvents: Local event deduplication check:', {
          localId: localEvent.id,
          localName: localEvent.name,
          linkedEventId: localEvent.linkedEventId,
          hasApiVersion: hasApiVersion,
          apiEventsCount: apiQuickEvents.length
        });
        
        if (!hasApiVersion) {
          console.log('🔧 useQuickEvents: No API version found, keeping local event:', localEvent.name);
          // This local event doesn't have an API version, so keep it
          allQuickEvents.push(localEvent);
        } else {
          console.log('🔧 useQuickEvents: Skipping local event (has API version):', localEvent.name);
        }
      });

      // Sort by creation date (newest first)
      allQuickEvents.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      console.log('🔧 useQuickEvents: ========== DEDUPLICATION RESULTS ==========');
      console.log('🔧 useQuickEvents: Local events:', localQuickEvents.length);
      console.log('🔧 useQuickEvents: API events:', apiQuickEvents.length);
      console.log('🔧 useQuickEvents: Final merged Quick Events:', allQuickEvents.length);
      console.log('🔧 useQuickEvents: Local events details:', localQuickEvents.map(e => ({ 
        id: e.id, 
        name: e.name, 
        linkedEventId: e.linkedEventId,
        isApiEvent: e.isApiEvent
      })));
      console.log('🔧 useQuickEvents: API events details:', apiQuickEvents.map(e => ({ 
        id: e.id, 
        name: e.name 
      })));
      console.log('🔧 useQuickEvents: Final Quick Events list:', allQuickEvents.map(e => ({ 
        id: e.id, 
        name: e.name, 
        isApiEvent: e.isApiEvent,
        linkedEventId: e.linkedEventId,
        source: e.isApiEvent ? 'API' : 'Local'
      })));
      console.log('🔧 useQuickEvents: ==========================================');

      setQuickEvents(allQuickEvents);

    } catch (err) {
      console.error('Error loading Quick Events:', err);
      setError(err instanceof Error ? err.message : 'Failed to load Quick Events');
    } finally {
      setLoading(false);
    }
  };

  const refreshQuickEvents = () => {
    loadQuickEvents();
  };

  useEffect(() => {
    loadQuickEvents();
    
    // Listen for localStorage changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'scoringSessions' && e.newValue !== e.oldValue) {
        console.log('🔧 useQuickEvents: localStorage changed in another tab, reloading...');
        loadQuickEvents();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Cross-browser sync: Poll API every 30 seconds for updates from other browsers
    const pollInterval = setInterval(() => {
      console.log('🔧 useQuickEvents: Polling API for cross-browser updates...');
      loadQuickEvents();
    }, 30000); // 30 seconds
    
    // Cross-browser sync: Sync when user focuses window (might have switched browsers)
    const handleFocus = () => {
      console.log('🔧 useQuickEvents: Window focused, checking for cross-browser updates...');
      loadQuickEvents();
    };
    
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
      clearInterval(pollInterval);
    };
  }, []);

  return {
    quickEvents,
    loading,
    error,
    refreshQuickEvents
  };
};
