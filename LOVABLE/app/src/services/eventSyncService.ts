// Real-time event synchronization service using SignalR
import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';
import { getAuthApiUrl } from '../lib/configManager';

export interface EventUpdateData {
  eventId: string;
  updateType: 'created' | 'updated' | 'deleted' | 'participant_added' | 'participant_removed' | 'score_updated';
  data: any;
  userId: string;
  timestamp: string;
}

export interface EventSyncCallbacks {
  onEventCreated?: (eventData: any, userId: string) => void;
  onEventUpdated?: (eventId: string, updateType: string, data: any, userId: string) => void;
  onEventDeleted?: (eventId: string, userId: string) => void;
  onUserJoinedEvent?: (userId: string, eventId: string) => void;
  onUserLeftEvent?: (userId: string, eventId: string) => void;
  onConnectionStateChanged?: (state: HubConnectionState) => void;
}

class EventSyncService {
  private connection: HubConnection | null = null;
  private callbacks: EventSyncCallbacks = {};
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // Start with 1 second

  constructor() {
    console.log('🔧 EventSyncService: Initializing...');
  }

  /**
   * Initialize the SignalR connection
   */
  async initialize(callbacks: EventSyncCallbacks): Promise<void> {
    console.log('🔧 EventSyncService: Initializing connection...');
    
    this.callbacks = callbacks;
    
    try {
      const baseUrl = await getAuthApiUrl();
      const hubUrl = `${baseUrl}/hubs/events`;
      
      console.log('🔧 EventSyncService: Connecting to hub:', hubUrl);
      
      this.connection = new HubConnectionBuilder()
        .withUrl(hubUrl, {
          accessTokenFactory: () => {
            const token = localStorage.getItem('authToken');
            console.log('🔧 EventSyncService: Using auth token:', token ? 'Present' : 'Missing');
            return token || '';
          }
        })
        .withAutomaticReconnect([0, 2000, 10000, 30000]) // Progressive backoff
        .build();

      this.setupEventHandlers();
      await this.startConnection();
      
    } catch (error) {
      console.error('🔧 EventSyncService: Initialization failed:', error);
      throw error;
    }
  }

  /**
   * Setup event handlers for the SignalR connection
   */
  private setupEventHandlers(): void {
    if (!this.connection) return;

    // Connection state changes
    this.connection.onclose((error) => {
      console.log('🔧 EventSyncService: Connection closed', error ? `Error: ${error.message}` : '');
      this.callbacks.onConnectionStateChanged?.(HubConnectionState.Disconnected);
      
      // Attempt reconnection
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.scheduleReconnect();
      }
    });

    this.connection.onreconnecting((error) => {
      console.log('🔧 EventSyncService: Reconnecting...', error ? `Error: ${error.message}` : '');
      this.callbacks.onConnectionStateChanged?.(HubConnectionState.Reconnecting);
    });

    this.connection.onreconnected((connectionId) => {
      console.log('🔧 EventSyncService: Reconnected with connection ID:', connectionId);
      this.callbacks.onConnectionStateChanged?.(HubConnectionState.Connected);
      this.reconnectAttempts = 0;
      this.reconnectDelay = 1000;
    });

    // Event update handlers
    this.connection.on('EventCreated', (eventData: any, userId: string) => {
      console.log('🔧 EventSyncService: Event created by user:', userId);
      this.callbacks.onEventCreated?.(eventData, userId);
    });

    this.connection.on('EventUpdated', (eventId: string, updateType: string, data: any, userId: string) => {
      console.log('🔧 EventSyncService: Event updated:', { eventId, updateType, userId });
      this.callbacks.onEventUpdated?.(eventId, updateType, data, userId);
    });

    this.connection.on('EventDeleted', (eventId: string, userId: string) => {
      console.log('🔧 EventSyncService: Event deleted:', { eventId, userId });
      this.callbacks.onEventDeleted?.(eventId, userId);
    });

    this.connection.on('UserJoinedEvent', (userId: string, eventId: string) => {
      console.log('🔧 EventSyncService: User joined event:', { userId, eventId });
      this.callbacks.onUserJoinedEvent?.(userId, eventId);
    });

    this.connection.on('UserLeftEvent', (userId: string, eventId: string) => {
      console.log('🔧 EventSyncService: User left event:', { userId, eventId });
      this.callbacks.onUserLeftEvent?.(userId, eventId);
    });
  }

  /**
   * Start the SignalR connection
   */
  private async startConnection(): Promise<void> {
    if (!this.connection) return;

    try {
      await this.connection.start();
      console.log('🔧 EventSyncService: Connected to SignalR hub');
      this.callbacks.onConnectionStateChanged?.(HubConnectionState.Connected);
      this.reconnectAttempts = 0;
      
      // Automatically join the global events room
      await this.connection.invoke('JoinEventsRoom');
      console.log('🔧 EventSyncService: Joined global events room');
      
    } catch (error) {
      console.error('🔧 EventSyncService: Failed to start connection:', error);
      this.callbacks.onConnectionStateChanged?.(HubConnectionState.Disconnected);
      throw error;
    }
  }

  /**
   * Schedule a reconnection attempt
   */
  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`🔧 EventSyncService: Scheduling reconnect attempt ${this.reconnectAttempts} in ${delay}ms`);
    
    setTimeout(async () => {
      try {
        await this.startConnection();
      } catch (error) {
        console.error('🔧 EventSyncService: Reconnect attempt failed:', error);
      }
    }, delay);
  }

  /**
   * Join a specific event room for real-time updates
   */
  async joinEvent(eventId: string): Promise<void> {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      console.warn('🔧 EventSyncService: Cannot join event - not connected');
      return;
    }

    try {
      await this.connection.invoke('JoinEvent', eventId);
      console.log('🔧 EventSyncService: Joined event room:', eventId);
    } catch (error) {
      console.error('🔧 EventSyncService: Failed to join event room:', error);
    }
  }

  /**
   * Leave a specific event room
   */
  async leaveEvent(eventId: string): Promise<void> {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      console.warn('🔧 EventSyncService: Cannot leave event - not connected');
      return;
    }

    try {
      await this.connection.invoke('LeaveEvent', eventId);
      console.log('🔧 EventSyncService: Left event room:', eventId);
    } catch (error) {
      console.error('🔧 EventSyncService: Failed to leave event room:', error);
    }
  }

  /**
   * Notify others about an event update
   */
  async notifyEventUpdate(eventId: string, updateType: string, data: any): Promise<void> {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      console.warn('🔧 EventSyncService: Cannot notify update - not connected');
      return;
    }

    try {
      await this.connection.invoke('NotifyEventUpdate', eventId, updateType, data);
      console.log('🔧 EventSyncService: Notified event update:', { eventId, updateType });
    } catch (error) {
      console.error('🔧 EventSyncService: Failed to notify event update:', error);
    }
  }

  /**
   * Broadcast event creation to all users
   */
  async broadcastEventCreated(eventData: any): Promise<void> {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      console.warn('🔧 EventSyncService: Cannot broadcast creation - not connected');
      return;
    }

    try {
      await this.connection.invoke('BroadcastEventCreated', eventData);
      console.log('🔧 EventSyncService: Broadcasted event creation');
    } catch (error) {
      console.error('🔧 EventSyncService: Failed to broadcast event creation:', error);
    }
  }

  /**
   * Broadcast event deletion to all users
   */
  async broadcastEventDeleted(eventId: string): Promise<void> {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      console.warn('🔧 EventSyncService: Cannot broadcast deletion - not connected');
      return;
    }

    try {
      await this.connection.invoke('BroadcastEventDeleted', eventId);
      console.log('🔧 EventSyncService: Broadcasted event deletion');
    } catch (error) {
      console.error('🔧 EventSyncService: Failed to broadcast event deletion:', error);
    }
  }

  /**
   * Get current connection state
   */
  getConnectionState(): HubConnectionState {
    return this.connection?.state || HubConnectionState.Disconnected;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connection?.state === HubConnectionState.Connected;
  }

  /**
   * Disconnect and cleanup
   */
  async disconnect(): Promise<void> {
    if (this.connection) {
      try {
        await this.connection.stop();
        console.log('🔧 EventSyncService: Disconnected from SignalR hub');
      } catch (error) {
        console.error('🔧 EventSyncService: Error during disconnect:', error);
      }
      this.connection = null;
    }
    this.callbacks = {};
  }
}

// Export singleton instance
export const eventSyncService = new EventSyncService();
