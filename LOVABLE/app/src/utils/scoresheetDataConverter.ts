import { UnifiedEvent, Player as UnifiedPlayer } from '@/types/unifiedEvent';

// Scoresheet-specific interfaces
export interface ScoresheetPlayer {
  id: string;
  name: string;
  initials: string;
  games: number[];
  handicap: number;
  scratch: number;
  hdcpTotal: number;
  average: number;
  position: number;
  isRegistered?: boolean;
  alias?: string;
}

export interface ScoresheetEvent {
  id: string;
  name: string;
  totalGames: number;
  players: ScoresheetPlayer[];
}

/**
 * Converts a UnifiedEvent to Scoresheet format
 */
export function convertUnifiedEventToScoresheet(unifiedEvent: UnifiedEvent): ScoresheetEvent {
  // Calculate total games from the event (default to 3 for Quick Games)
  const totalGames = unifiedEvent.maxGames || 3;
  
  // Convert players
  const players: ScoresheetPlayer[] = unifiedEvent.players?.map((player, index) => {
    // Calculate initials from name
    const initials = player.name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 3);
    
    // Use existing handicap if available, otherwise calculate it
    const handicap = player.handicap !== undefined ? player.handicap : calculateHandicap(player.average);
    
    // Convert scores array to games array (pad with undefined for unplayed games)
    const games = [...player.scores];
    while (games.length < totalGames) {
      games.push(undefined);
    }
    
    // Calculate scratch total (only count defined scores)
    const scratch = games.reduce((sum, score) => sum + (score ?? 0), 0);
    
    // Calculate handicap total
    const hdcpTotal = scratch + (handicap * totalGames);
    
    return {
      id: player.id,
      name: player.name,
      initials,
      games,
      handicap,
      scratch,
      hdcpTotal,
      average: player.average,
      position: index + 1, // Will be recalculated by Scoresheet
      isRegistered: player.isMember || false,
      alias: player.alias
    };
  }) || [];
  
  return {
    id: unifiedEvent.id,
    name: unifiedEvent.name,
    totalGames,
    players
  };
}

/**
 * Calculates handicap based on average (simplified USBC-style calculation)
 * In a real app, this would be more sophisticated
 */
function calculateHandicap(average: number): number {
  // Simplified handicap calculation
  // Base average is 200, handicap is 90% of difference
  const baseAverage = 200;
  const handicapPercent = 0.9;
  const maxHandicap = 30; // Maximum handicap
  
  const difference = baseAverage - average;
  const handicap = Math.max(0, Math.min(maxHandicap, Math.floor(difference * handicapPercent)));
  
  return handicap;
}

/**
 * Updates a UnifiedEvent with scoresheet data
 */
export function updateUnifiedEventFromScoresheet(
  unifiedEvent: UnifiedEvent, 
  scoresheetEvent: ScoresheetEvent
): UnifiedEvent {
  const updatedPlayers = unifiedEvent.players?.map(unifiedPlayer => {
    const scoresheetPlayer = scoresheetEvent.players.find(p => p.id === unifiedPlayer.id);
    if (scoresheetPlayer) {
      return {
        ...unifiedPlayer,
        scores: scoresheetPlayer.games,
        total: scoresheetPlayer.scratch,
        average: scoresheetPlayer.average,
        handicap: scoresheetPlayer.handicap,
        alias: scoresheetPlayer.alias
      };
    }
    return unifiedPlayer;
  }) || [];
  
  return {
    ...unifiedEvent,
    players: updatedPlayers,
    maxGames: scoresheetEvent.totalGames,
    totalGames: scoresheetEvent.totalGames,
    updatedAt: new Date().toISOString()
  };
}

/**
 * Creates a default scoresheet event for Quick Games
 */
export function createDefaultScoresheetEvent(eventId: string, eventName: string): ScoresheetEvent {
  return {
    id: eventId,
    name: eventName,
    totalGames: 3,
    players: [
      {
        id: 'default-player-1',
        name: 'You',
        initials: 'YOU',
        games: [0, 0, 0],
        handicap: 0,
        scratch: 0,
        hdcpTotal: 0,
        average: 180,
        position: 1,
        isRegistered: true
      }
    ]
  };
}
