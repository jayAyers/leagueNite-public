// Minimal Quick Event Architecture
// Quick Events start simple and evolve based on EventType

export interface MinimalQuickEvent {
  id: string;
  name: string;
  eventType: 'casual' | 'practice' | 'league' | 'tournament';
  createdAt: string;
  status: 'active' | 'completed';
  
  // Minimal required data
  participants: QuickParticipant[];
  scoringType: '10-pin' | '9-pin' | 'candlepin';
  
  // Optional data that evolves based on eventType
  location?: string;
  duration?: number; // minutes
  
  // Evolution flags
  needsDatabase?: boolean; // true for league/tournament
  needsAdvancedScoring?: boolean; // true for tournament
  needsStatistics?: boolean; // true for league/tournament
}

export interface QuickParticipant {
  id: string;
  name: string;
  isCurrentUser?: boolean;
  
  // Simple scoring data
  currentGame?: {
    gameNumber: number;
    frames: QuickFrame[];
    totalScore: number;
    isComplete: boolean;
  };
}

export interface QuickFrame {
  frameNumber: number;
  roll1: number | null;
  roll2: number | null;
  roll3?: number | null; // 10th frame only
  frameScore: number;
  isStrike: boolean;
  isSpare: boolean;
  isComplete: boolean;
}

// Event Type Evolution Rules
export const EventTypeEvolution = {
  casual: {
    needsDatabase: false,
    needsAdvancedScoring: false,
    needsStatistics: false,
    maxGames: 3,
    features: ['basic_scoring', 'simple_stats']
  },
  
  practice: {
    needsDatabase: false,
    needsAdvancedScoring: true,
    needsStatistics: true,
    maxGames: 10,
    features: ['basic_scoring', 'frame_analysis', 'trend_tracking']
  },
  
  league: {
    needsDatabase: true,
    needsAdvancedScoring: true,
    needsStatistics: true,
    maxGames: 3,
    features: ['basic_scoring', 'handicap_calculation', 'league_standings', 'season_tracking']
  },
  
  tournament: {
    needsDatabase: true,
    needsAdvancedScoring: true,
    needsStatistics: true,
    maxGames: 999, // Unlimited
    features: ['basic_scoring', 'bracket_management', 'elimination_rounds', 'prize_tracking']
  }
};

// Factory function for creating Quick Events
export const createMinimalQuickEvent = (
  name: string, 
  eventType: 'casual' | 'practice' | 'league' | 'tournament',
  participants: { name: string; isCurrentUser?: boolean }[]
): MinimalQuickEvent => {
  const evolution = EventTypeEvolution[eventType];
  
  return {
    id: `quick-${eventType}-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    name,
    eventType,
    createdAt: new Date().toISOString(),
    status: 'active',
    participants: participants.map((p, index) => ({
      id: `player-${index + 1}`,
      name: p.name,
      isCurrentUser: p.isCurrentUser
    })),
    scoringType: '10-pin',
    needsDatabase: evolution.needsDatabase,
    needsAdvancedScoring: evolution.needsAdvancedScoring,
    needsStatistics: evolution.needsStatistics
  };
};

// Check if Quick Event should evolve to database event
export const shouldEvolveToDatabase = (quickEvent: MinimalQuickEvent): boolean => {
  return quickEvent.needsDatabase || 
         quickEvent.participants.length > 8 ||
         quickEvent.eventType === 'league' ||
         quickEvent.eventType === 'tournament';
};

// Evolve Quick Event to full database event
export const evolveToFullEvent = async (quickEvent: MinimalQuickEvent): Promise<string | null> => {
  if (!shouldEvolveToDatabase(quickEvent)) {
    return null;
  }
  
  console.log('🔧 Evolving Quick Event to database event:', quickEvent.name);
  
  // This would call the API to create a full event
  // For now, return null to indicate no evolution needed
  return null;
};

export default {
  createMinimalQuickEvent,
  shouldEvolveToDatabase,
  evolveToFullEvent,
  EventTypeEvolution
};
