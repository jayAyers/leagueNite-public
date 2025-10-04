// Quick Events Sync Service
// Handles syncing Quick Events between local storage and API

import { configManager } from '@/lib/configManager';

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
}

interface SyncQueueItem {
  id: string;
  type: 'quick_event';
  action: 'create' | 'update' | 'delete';
  data: QuickEvent;
  timestamp: string;
  retryCount: number;
  lastAttempt?: string;
}

export class QuickEventSyncService {
  private static readonly STORAGE_KEYS = {
    SYNC_QUEUE: 'quickEventSyncQueue',
    LAST_SYNC: 'quickEventLastSync'
  };

  private static instance: QuickEventSyncService;
  private syncQueue: SyncQueueItem[] = [];
  private isOnline: boolean = navigator.onLine;
  private syncInProgress: boolean = false;

  private constructor() {
    this.loadSyncQueue();
    this.setupEventListeners();
  }

  public static getInstance(): QuickEventSyncService {
    if (!QuickEventSyncService.instance) {
      QuickEventSyncService.instance = new QuickEventSyncService();
    }
    return QuickEventSyncService.instance;
  }

  private setupEventListeners(): void {
    window.addEventListener('online', () => {
      console.log('🔧 QuickEventSync: Connection restored, starting sync...');
      this.isOnline = true;
      this.processSyncQueue();
    });

    window.addEventListener('offline', () => {
      console.log('🔧 QuickEventSync: Connection lost, queuing for later sync...');
      this.isOnline = false;
    });
  }

  private loadSyncQueue(): void {
    try {
      const stored = localStorage.getItem(QuickEventSyncService.STORAGE_KEYS.SYNC_QUEUE);
      this.syncQueue = stored ? JSON.parse(stored) : [];
      console.log('🔧 QuickEventSync: Loaded sync queue:', this.syncQueue.length, 'items');
    } catch (error) {
      console.error('🔧 QuickEventSync: Error loading sync queue:', error);
      this.syncQueue = [];
    }
  }

  private saveSyncQueue(): void {
    try {
      localStorage.setItem(
        QuickEventSyncService.STORAGE_KEYS.SYNC_QUEUE,
        JSON.stringify(this.syncQueue)
      );
    } catch (error) {
      console.error('🔧 QuickEventSync: Error saving sync queue:', error);
    }
  }

  // Add Quick Event to sync queue
  public async syncQuickEvent(quickEvent: QuickEvent, action: 'create' | 'update' | 'delete' = 'create'): Promise<void> {
    console.log('🔧 QuickEventSync: ========== ADDING TO SYNC QUEUE ==========');
    console.log('🔧 QuickEventSync: Action:', action);
    console.log('🔧 QuickEventSync: Quick Event ID:', quickEvent.id);
    console.log('🔧 QuickEventSync: Quick Event Name:', quickEvent.name);
    console.log('🔧 QuickEventSync: Is Online:', this.isOnline);
    console.log('🔧 QuickEventSync: Sync In Progress:', this.syncInProgress);
    console.log('🔧 QuickEventSync: Current Queue Length:', this.syncQueue.length);

    const queueItem: SyncQueueItem = {
      id: `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'quick_event',
      action,
      data: quickEvent,
      timestamp: new Date().toISOString(),
      retryCount: 0
    };

    this.syncQueue.push(queueItem);
    this.saveSyncQueue();
    
    console.log('🔧 QuickEventSync: Added to queue. New queue length:', this.syncQueue.length);
    console.log('🔧 QuickEventSync: Queue item:', queueItem);

    // Try to sync immediately if online
    if (this.isOnline && !this.syncInProgress) {
      console.log('🔧 QuickEventSync: Online and not syncing, processing queue immediately...');
      await this.processSyncQueue();
    } else {
      console.log('🔧 QuickEventSync: Will sync later - Online:', this.isOnline, 'Sync In Progress:', this.syncInProgress);
    }
  }

  // Process sync queue
  public async processSyncQueue(): Promise<void> {
    console.log('🔧 QuickEventSync: ========== PROCESSING SYNC QUEUE ==========');
    console.log('🔧 QuickEventSync: Sync In Progress:', this.syncInProgress);
    console.log('🔧 QuickEventSync: Is Online:', this.isOnline);
    console.log('🔧 QuickEventSync: Queue Length:', this.syncQueue.length);
    
    if (this.syncInProgress || !this.isOnline || this.syncQueue.length === 0) {
      console.log('🔧 QuickEventSync: Skipping sync - In Progress:', this.syncInProgress, 'Online:', this.isOnline, 'Queue Length:', this.syncQueue.length);
      return;
    }

    console.log('🔧 QuickEventSync: Starting sync process for', this.syncQueue.length, 'items');
    this.syncInProgress = true;

    const itemsToProcess = [...this.syncQueue];
    const successfulItems: string[] = [];

    for (const item of itemsToProcess) {
      try {
        console.log('🔧 QuickEventSync: Processing item:', item.id, item.action);
        
        const success = await this.syncItem(item);
        if (success) {
          successfulItems.push(item.id);
          console.log('🔧 QuickEventSync: Successfully synced item:', item.id);
        } else {
          console.warn('🔧 QuickEventSync: Failed to sync item:', item.id);
          item.retryCount++;
          item.lastAttempt = new Date().toISOString();
        }
      } catch (error) {
        console.error('🔧 QuickEventSync: Error processing item:', item.id, error);
        item.retryCount++;
        item.lastAttempt = new Date().toISOString();
      }
    }

    // Remove successful items from queue
    this.syncQueue = this.syncQueue.filter(item => !successfulItems.includes(item.id));
    this.saveSyncQueue();

    this.syncInProgress = false;
    console.log('🔧 QuickEventSync: Sync complete. Remaining items:', this.syncQueue.length);
  }

  private async syncItem(item: SyncQueueItem): Promise<boolean> {
    console.log('🔧 QuickEventSync: ========== SYNCING ITEM ==========');
    console.log('🔧 QuickEventSync: Item ID:', item.id);
    console.log('🔧 QuickEventSync: Action:', item.action);
    console.log('🔧 QuickEventSync: Data:', item.data);
    
    try {
      const authToken = localStorage.getItem('authToken');
      console.log('🔧 QuickEventSync: Auth token available:', !!authToken);
      if (!authToken) {
        console.warn('🔧 QuickEventSync: No auth token available');
        return false;
      }

      let apiUrl: string;
      try {
        apiUrl = configManager.getMainApiUrl();
        console.log('🔧 QuickEventSync: API URL:', apiUrl);
      } catch (error) {
        console.warn('🔧 QuickEventSync: ConfigManager not initialized, using fallback URL');
        apiUrl = 'http://localhost:7003'; // Fallback URL
        console.log('🔧 QuickEventSync: Using fallback API URL:', apiUrl);
      }

      let response: Response;

      switch (item.action) {
        case 'create':
          console.log('🔧 QuickEventSync: Creating event with UID:', authToken ? 'Present' : 'Missing');
          response = await fetch(`${apiUrl}/api/quickevents`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
            },
            body: JSON.stringify({
              name: item.data.name,
              description: item.data.description,
              eventType: 3, // EventType.Casual = 3
              category: 'quick-game',
              status: 1, // Live
              startDate: item.data.createdAt,
              endDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              location: 'Quick Game Session',
              maxPlayers: item.data.players.length,
              isPublic: false,
              localStorageId: item.data.localStorageId // Include for deduplication
            })
          });
          break;

        case 'update':
          response = await fetch(`${apiUrl}/api/quickevents/${item.data.linkedEventId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
            },
            body: JSON.stringify({
              name: item.data.name,
              description: item.data.description,
              status: item.data.status === 'active' ? 1 : 2
            })
          });
          break;

        case 'delete':
          if (item.data.linkedEventId) {
            response = await fetch(`${apiUrl}/api/quickevents/${item.data.linkedEventId}`, {
              method: 'DELETE',
              headers: {
                ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
              }
            });
          } else {
            return true; // No API event to delete
          }
          break;

        default:
          console.warn('🔧 QuickEventSync: Unknown action:', item.action);
          return false;
      }

      console.log('🔧 QuickEventSync: API Response Status:', response.status);
      console.log('🔧 QuickEventSync: API Response OK:', response.ok);
      
      if (response.ok) {
        const result = await response.json();
        console.log('🔧 QuickEventSync: API Success - Result:', result);
        
        // Update local Quick Event with API ID if it was created
        if (item.action === 'create' && result.id) {
          console.log('🔧 QuickEventSync: Updating local Quick Event with API ID:', result.id);
          this.updateLocalQuickEventWithApiId(item.data.id, result.id);
        }
        
        return true;
      } else {
        const errorText = await response.text();
        console.warn('🔧 QuickEventSync: API call failed:', response.status, response.statusText);
        console.warn('🔧 QuickEventSync: Error details:', errorText);
        return false;
      }
    } catch (error) {
      console.error('🔧 QuickEventSync: Error syncing item:', error);
      return false;
    }
  }

  private updateLocalQuickEventWithApiId(localId: string, apiId: string): void {
    try {
      const savedSessions = localStorage.getItem('scoringSessions');
      if (savedSessions) {
        const sessions = JSON.parse(savedSessions);
        const updatedSessions = sessions.map((session: any) => {
          if (session.id === localId) {
            return {
              ...session,
              linkedEventId: apiId,
              isApiEvent: true
            };
          }
          return session;
        });
        localStorage.setItem('scoringSessions', JSON.stringify(updatedSessions));
        console.log('🔧 QuickEventSync: Updated local Quick Event with API ID:', localId, '->', apiId);
        
        // Dispatch storage event to notify other tabs/browsers
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'scoringSessions',
          newValue: JSON.stringify(updatedSessions),
          oldValue: savedSessions,
          storageArea: localStorage
        }));
      }
    } catch (error) {
      console.error('🔧 QuickEventSync: Error updating local Quick Event:', error);
    }
  }

  // Load Quick Events from API
  public async loadQuickEventsFromApi(): Promise<any[]> {
    console.log('🔧 QuickEventSync: ========== LOADING QUICK EVENTS FROM API ==========');
    
    try {
      const authToken = localStorage.getItem('authToken');
      console.log('🔧 QuickEventSync: Auth token available:', !!authToken);
      console.log('🔧 QuickEventSync: Auth token UID:', authToken ? 'Present' : 'Missing');

      let apiUrl: string;
      try {
        apiUrl = configManager.getMainApiUrl();
        console.log('🔧 QuickEventSync: API URL:', apiUrl);
      } catch (error) {
        console.warn('🔧 QuickEventSync: ConfigManager not initialized, using fallback URL');
        apiUrl = 'http://localhost:7003'; // Fallback URL
        console.log('🔧 QuickEventSync: Using fallback API URL:', apiUrl);
      }

      // Build headers - make auth optional since /api/quickevents works without auth
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${apiUrl}/api/quickevents`, {
        headers
      });

      if (response.ok) {
        const events = await response.json();
        console.log('🔧 QuickEventSync: Loaded Quick Events from API:', events.length);
        return events;
      } else {
        console.warn('🔧 QuickEventSync: Failed to load Quick Events from API:', response.status);
        return [];
      }
    } catch (error) {
      console.error('🔧 QuickEventSync: Error loading Quick Events from API:', error);
      return [];
    }
  }

  // Get sync status
  public getSyncStatus() {
    return {
      isOnline: this.isOnline,
      syncInProgress: this.syncInProgress,
      queuedItems: this.syncQueue.length,
      lastSync: localStorage.getItem(QuickEventSyncService.STORAGE_KEYS.LAST_SYNC)
    };
  }

  // Force sync
  public async forceSync(): Promise<void> {
    console.log('🔧 QuickEventSync: Force sync requested');
    await this.processSyncQueue();
  }

  // Clear sync queue
  public clearSyncQueue(): void {
    this.syncQueue = [];
    this.saveSyncQueue();
    console.log('🔧 QuickEventSync: Sync queue cleared');
  }
}
