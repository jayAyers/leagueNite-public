// Unified Event interface that handles both regular Events and QuickScore sessions
export interface Player {
  id: string;
  name: string;
  scores: number[];
  total: number;
  average: number;
  // Optional fields for regular events
  email?: string;
  phone?: string;
  participantType?: number;
  isMember?: boolean;
  
  // Handicap fields
  handicap?: number; // Current handicap for this event
  baseAverage?: number; // Player's base average (for handicap calculation)
  isHandicapCalculated?: boolean; // Whether handicap was auto-calculated or manually set
  
  // Alias field for tournament play
  alias?: string; // Single letter alias (A, B, C, etc.)
  handicapSource?: 'member' | 'manual' | 'calculated'; // Source of handicap value
}

export interface EventGame {
  id: string;
  playerId: string;
  gameNumber: number;
  score: number;
  timestamp: string;
}

export interface EventRound {
  id: string;
  name: string;
  roundNumber: number;
  status: 'pending' | 'active' | 'completed';
  games: EventGame[];
}

// Unified Event interface
export interface UnifiedEvent {
  // Core identification
  id: string;
  name: string;
  description?: string;
  
  // Event classification
  eventType: 'quick-game' | 'league' | 'practice' | 'tournament' | 'casual';
  category: 'quick-game' | 'official' | 'unofficial';
  status: 'scheduled' | 'live' | 'completed' | 'paused';
  
  // Match type - determines scoring calculations
  matchType: 'scratch' | 'handicap';
  
  // Timing
  startDate: string;
  endDate: string;
  startTime?: string;
  createdAt: string;
  updatedAt: string;
  
  // Location & Contact
  location?: string;
  venueAddress?: string;
  contactPhone?: string;
  contactEmail?: string;
  
  // Event details
  maxPlayers: number;
  entryFee: number;
  prizePool: number;
  isPublic: boolean;
  totalGames: number;
  
  // Quick Game specific fields (for quick-game events)
  currentGame?: number;
  maxGames?: number;
  linkedEventId?: string;
  linkedEventName?: string;
  
  // Game state management
  gameState?: {
    currentGame: number;
    isGameActive: boolean;
    gameStartTime?: string;
    gameEndTime?: string;
    isGameCompleted: boolean;
    isGameApproved: boolean;
    approvedBy?: string;
    approvedAt?: string;
    comments?: string;
  };
  
  // Regular event fields (for non-quick-game events)
  registrationDeadline?: string;
  tournamentFormat?: string;
  createdBy?: string;
  eventSeriesId?: string;
  
  // Ownership and Admin fields
  ownerId?: string;
  ownerName?: string;
  adminIds?: string[]; // Array of user IDs who can manage this event
  adminNames?: string[]; // Display names of admins
  isOwner?: boolean; // Computed field - true if current user is owner
  isAdmin?: boolean; // Computed field - true if current user is admin or owner
  canEdit?: boolean; // Computed field - true if user can modify event
  canDelete?: boolean; // Computed field - true if user can delete event
  
  // Participants/Players (unified)
  players: Player[];
  
  // Rounds/Games (unified)
  rounds?: EventRound[];
  
  // Storage metadata
  storageType: 'localStorage' | 'database';
  source: 'quick-score' | 'api' | 'mock';
  
  // Table options for scoresheet display
  tableOptions?: {
    showHdcp: boolean;
    showPlusMinus200: boolean;
    showRank: boolean;
    showAvg: boolean;
    showName: boolean;
    showHdcpPersonal: boolean;
    showGames: boolean;
    showScratch: boolean;
    showHdcpTotal: boolean;
    showTotal: boolean;
    showBottomTotal: boolean;
    showBottomHandicap: boolean;
    showBottomHdcpTotal: boolean;
  };
}

// Helper functions for conversion
export const createQuickScoreEvent = (session: {
  id: string;
  name: string;
  type: string;
  status: 'active' | 'paused' | 'completed';
  players: Player[];
  currentGame: number;
  maxGames: number;
  createdAt: string;
  updatedAt: string;
  linkedEventId?: string;
  linkedEventName?: string;
}): UnifiedEvent => {
  return {
    id: session.id,
    name: session.name,
    description: `Quick Game session - ${session.type}`,
    eventType: 'quick-game',
    category: 'quick-game',
    status: session.status === 'active' ? 'live' : session.status === 'completed' ? 'completed' : 'paused',
    matchType: 'scratch', // Default to scratch mode
    startDate: session.createdAt,
    endDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    location: 'Quick Game Session',
    maxPlayers: session.players.length,
    entryFee: 0,
    prizePool: 0,
    isPublic: false,
    currentGame: session.currentGame,
    maxGames: session.maxGames,
    linkedEventId: session.linkedEventId,
    linkedEventName: session.linkedEventName,
    players: session.players,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    storageType: 'localStorage',
    source: 'quick-game',
    // Default table options based on match type
    tableOptions: getDefaultTableOptions('scratch')
  };
};

export const createApiEvent = (apiEvent: any): UnifiedEvent => {
  return {
    id: apiEvent.id,
    name: apiEvent.name,
    description: apiEvent.description,
    eventType: mapEventTypeNumber(apiEvent.eventType),
    category: apiEvent.category === 'official' ? 'official' : 'unofficial',
    status: mapStatusNumber(apiEvent.status),
    matchType: apiEvent.matchType || 'scratch', // Default to scratch if not specified
    startDate: apiEvent.startDate,
    endDate: apiEvent.endDate,
    startTime: apiEvent.startTime,
    location: apiEvent.location,
    venueAddress: apiEvent.venueAddress,
    contactPhone: apiEvent.contactPhone,
    contactEmail: apiEvent.contactEmail,
    maxPlayers: apiEvent.maxPlayers,
    entryFee: apiEvent.entryFee,
    prizePool: apiEvent.prizePool,
    isPublic: apiEvent.isPublic,
    registrationDeadline: apiEvent.registrationDeadline,
    tournamentFormat: apiEvent.tournamentFormat,
    createdBy: apiEvent.createdBy,
    eventSeriesId: apiEvent.eventSeriesId,
    players: convertRegistrationsToPlayers(apiEvent.registrations || []),
    rounds: apiEvent.rounds || [],
    createdAt: apiEvent.createdAt,
    updatedAt: apiEvent.updatedAt,
    storageType: 'database',
    source: 'api',
    // Default table options based on match type
    tableOptions: getDefaultTableOptions(apiEvent.matchType || 'scratch')
  };
};

// Helper functions
export const getDefaultTableOptions = (matchType: 'scratch' | 'handicap') => {
  if (matchType === 'scratch') {
    return {
      showHdcp: false,
      showPlusMinus200: false,
      showRank: false,
      showAvg: false,
      showName: true,  // Default for scratch mode
      showHdcpPersonal: false,
      showGames: true, // Default for scratch mode
      showScratch: false,
      showHdcpTotal: false,
      showTotal: true, // Default for scratch mode
      showBottomTotal: true,
      showBottomHandicap: false, // Not needed for scratch
      showBottomHdcpTotal: false, // Not needed for scratch
    };
  } else {
    return {
      showHdcp: true,  // Default for handicap mode
      showPlusMinus200: false,
      showRank: false,
      showAvg: false,
      showName: true,  // Default for handicap mode
      showHdcpPersonal: true, // Default for handicap mode
      showGames: true, // Default for handicap mode
      showScratch: true, // Default for handicap mode
      showHdcpTotal: true, // Default for handicap mode
      showTotal: true, // Default for handicap mode
      showBottomTotal: true,
      showBottomHandicap: true, // Default for handicap mode
      showBottomHdcpTotal: true, // Default for handicap mode
    };
  }
};

function mapEventTypeNumber(type: number): UnifiedEvent['eventType'] {
  switch (type) {
    case 1: return 'league';
    case 2: return 'practice';
    case 3: return 'casual';
    case 4: return 'tournament';
    default: return 'casual';
  }
}

function mapStatusNumber(status: number): UnifiedEvent['status'] {
  switch (status) {
    case 1: return 'scheduled';
    case 2: return 'live';
    case 3: return 'completed';
    case 4: return 'paused';
    default: return 'scheduled';
  }
}

function convertRegistrationsToPlayers(registrations: any[]): Player[] {
  return registrations.map(reg => ({
    id: reg.id,
    name: reg.participant?.name || reg.name || 'Unknown Player',
    scores: [], // Will be populated from games
    total: 0,
    average: 0,
    email: reg.participant?.email,
    phone: reg.participant?.phone,
    participantType: reg.participantType,
    isMember: reg.participant?.isMember || false
  }));
}

