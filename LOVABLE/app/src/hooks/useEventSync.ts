import { useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { eventSyncService, EventSyncCallbacks } from '@/services/eventSyncService';
import { HubConnectionState } from '@microsoft/signalr';

export interface UseEventSyncOptions {
  onEventCreated?: (eventData: any, userId: string) => void;
  onEventUpdated?: (eventId: string, updateType: string, data: any, userId: string) => void;
  onEventDeleted?: (eventId: string, userId: string) => void;
  onUserJoinedEvent?: (userId: string, eventId: string) => void;
  onUserLeftEvent?: (userId: string, eventId: string) => void;
  onConnectionStateChanged?: (state: HubConnectionState) => void;
  autoConnect?: boolean;
}

export const useEventSync = (options: UseEventSyncOptions = {}) => {
  const { user, isAuthenticated } = useAuth();
  const callbacksRef = useRef<EventSyncCallbacks>({});
  const isInitializedRef = useRef(false);

  // Update callbacks reference when options change
  useEffect(() => {
    callbacksRef.current = {
      onEventCreated: options.onEventCreated,
      onEventUpdated: options.onEventUpdated,
      onEventDeleted: options.onEventDeleted,
      onUserJoinedEvent: options.onUserJoinedEvent,
      onUserLeftEvent: options.onUserLeftEvent,
      onConnectionStateChanged: options.onConnectionStateChanged,
    };
  }, [options]);

  // Initialize connection when user is authenticated
  useEffect(() => {
    const initializeConnection = async () => {
      if (isAuthenticated && user && !isInitializedRef.current && (options.autoConnect !== false)) {
        try {
          await eventSyncService.initialize(callbacksRef.current);
          isInitializedRef.current = true;
        } catch (error) {
          console.error('Failed to initialize event sync connection:', error);
        }
      }
    };

    initializeConnection();
  }, [isAuthenticated, user, options.autoConnect]);

  // Disconnect when user logs out
  useEffect(() => {
    if (!isAuthenticated && isInitializedRef.current) {
      eventSyncService.disconnect();
      isInitializedRef.current = false;
    }
  }, [isAuthenticated]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isInitializedRef.current) {
        eventSyncService.disconnect();
        isInitializedRef.current = false;
      }
    };
  }, []);

  // Event room management
  const joinEvent = useCallback(async (eventId: string) => {
    if (!isAuthenticated) return;

    try {
      await eventSyncService.joinEvent(eventId);
    } catch (error) {
      console.error('Failed to join event:', error);
    }
  }, [isAuthenticated]);

  const leaveEvent = useCallback(async (eventId: string) => {
    if (!isAuthenticated) return;

    try {
      await eventSyncService.leaveEvent(eventId);
    } catch (error) {
      console.error('Failed to leave event:', error);
    }
  }, [isAuthenticated]);

  // Event broadcasting
  const notifyEventUpdate = useCallback(async (eventId: string, updateType: string, data: any) => {
    if (!isAuthenticated) return;

    try {
      await eventSyncService.notifyEventUpdate(eventId, updateType, data);
    } catch (error) {
      console.error('Failed to notify event update:', error);
    }
  }, [isAuthenticated]);

  const broadcastEventCreated = useCallback(async (eventData: any) => {
    if (!isAuthenticated) return;

    try {
      await eventSyncService.broadcastEventCreated(eventData);
    } catch (error) {
      console.error('Failed to broadcast event creation:', error);
    }
  }, [isAuthenticated]);

  const broadcastEventDeleted = useCallback(async (eventId: string) => {
    if (!isAuthenticated) return;

    try {
      await eventSyncService.broadcastEventDeleted(eventId);
    } catch (error) {
      console.error('Failed to broadcast event deletion:', error);
    }
  }, [isAuthenticated]);

  // Connection status
  const getConnectionState = useCallback(() => {
    return eventSyncService.getConnectionState();
  }, []);

  const isConnected = useCallback(() => {
    return eventSyncService.isConnected();
  }, []);

  return {
    // Event room management
    joinEvent,
    leaveEvent,
    
    // Event broadcasting
    notifyEventUpdate,
    broadcastEventCreated,
    broadcastEventDeleted,
    
    // Connection status
    getConnectionState,
    isConnected,
    
    // State
    isAuthenticated,
    isInitialized: isInitializedRef.current,
  };
};
