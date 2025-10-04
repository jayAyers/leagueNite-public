import { UnifiedEvent } from '@/types/unifiedEvent';

/**
 * Computes admin permissions for an event based on the current user
 */
export const computeEventPermissions = (
  event: UnifiedEvent, 
  currentUserId?: string
): UnifiedEvent => {
  if (!currentUserId) {
    return {
      ...event,
      isOwner: false,
      isAdmin: false,
      canEdit: false,
      canDelete: false
    };
  }

  const isOwner = event.ownerId === currentUserId;
  const isAdmin = isOwner || (event.adminIds?.includes(currentUserId) ?? false);
  const canEdit = isAdmin;
  const canDelete = isOwner; // Only owners can delete events

  return {
    ...event,
    isOwner,
    isAdmin,
    canEdit,
    canDelete
  };
};

/**
 * Sets the current user as the owner of a new event
 */
export const setEventOwner = (
  event: Partial<UnifiedEvent>, 
  currentUserId: string,
  currentUserName?: string
): Partial<UnifiedEvent> => {
  return {
    ...event,
    ownerId: currentUserId,
    ownerName: currentUserName || 'Unknown User',
    adminIds: [currentUserId], // Owner is also an admin
    adminNames: [currentUserName || 'Unknown User'],
    createdBy: currentUserId
  };
};

/**
 * Creates a shareable event URL
 */
export const createEventUrl = (eventId: string, baseUrl?: string): string => {
  const base = baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  return `${base}/event/${eventId}`;
};

/**
 * Generates a unique event ID with prefix
 */
export const generateEventId = (prefix: string = 'event'): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Validates if a user can perform an action on an event
 */
export const canUserPerformAction = (
  event: UnifiedEvent,
  action: 'view' | 'edit' | 'delete' | 'admin',
  userId?: string
): boolean => {
  if (!userId) return false;

  switch (action) {
    case 'view':
      return event.isPublic || event.ownerId === userId || event.adminIds?.includes(userId);
    
    case 'edit':
      return event.isAdmin || event.isOwner;
    
    case 'admin':
      return event.isOwner; // Only owners can manage admins
    
    case 'delete':
      return event.isOwner;
    
    default:
      return false;
  }
};

/**
 * Creates a mock event with proper ownership for testing
 */
export const createMockEventWithOwnership = (
  overrides: Partial<UnifiedEvent> = {},
  currentUserId: string = 'current-user',
  currentUserName: string = 'Current User'
): UnifiedEvent => {
  const baseEvent: UnifiedEvent = {
    id: generateEventId(),
    name: 'Test Event',
    description: 'A test bowling event',
    eventType: 'casual',
    category: 'unofficial',
    status: 'scheduled',
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    location: 'Test Bowling Alley',
    maxPlayers: 8,
    entryFee: 0,
    prizePool: 0,
    isPublic: true,
    players: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    storageType: 'database',
    source: 'api',
    ...overrides
  };

  const eventWithOwner = setEventOwner(baseEvent, currentUserId, currentUserName);
  return computeEventPermissions(eventWithOwner, currentUserId);
};
