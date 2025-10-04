import backupMatchData from './sample-match-data.json';
import freshLeagueMatch from './fresh-league-match.json';

export interface Player {
  id: string;
  name: string;
  initials: string;
  handicap: number;
  average: number;
  isRegistered?: boolean;
  games: (number | null)[];
  scratch: number;
  hdcpTotal: number;
  total: number;
}

export interface MatchData {
  matchId: string;
  matchType: 'league' | 'tournament';
  totalGames: number;
  date: string;
  location: string;
  league?: string;
  week?: number;
  players: Player[];
  fullSeriesTotals: {
    scratch: number;
    handicap: number;
    total: number;
  };
}

// Available match configurations
export const MATCH_CONFIGS = {
  'fresh-league': freshLeagueMatch as MatchData,
  'backup-10-game': backupMatchData as MatchData,
} as const;

export type MatchConfigKey = keyof typeof MATCH_CONFIGS;

/**
 * Load match data by configuration key
 */
export function loadMatchData(configKey: MatchConfigKey): MatchData {
  return MATCH_CONFIGS[configKey];
}

/**
 * Get available match configurations
 */
export function getAvailableMatches(): { key: MatchConfigKey; name: string; description: string }[] {
  return [
    {
      key: 'fresh-league',
      name: 'Fresh League Match',
      description: '3-game handicap match for typical league night'
    },
    {
      key: 'backup-10-game',
      name: 'Backup 10-Game Match',
      description: '10-game tournament match with sample data'
    }
  ];
}

/**
 * Create a completely fresh match with specified parameters
 */
export function createFreshMatch(params: {
  totalGames: number;
  matchType: 'league' | 'tournament';
  players: Omit<Player, 'games' | 'scratch' | 'hdcpTotal' | 'total'>[];
}): MatchData {
  const { totalGames, matchType, players } = params;
  
  const matchPlayers = players.map(player => ({
    ...player,
    games: new Array(totalGames).fill(null),
    scratch: 0,
    hdcpTotal: 0,
    total: 0
  }));

  const totalHandicap = players.reduce((sum, player) => sum + player.handicap, 0);

  return {
    matchId: `fresh-${matchType}-${Date.now()}`,
    matchType,
    totalGames,
    date: new Date().toISOString().split('T')[0],
    location: 'Strike Zone Lanes',
    players: matchPlayers,
    fullSeriesTotals: {
      scratch: 0,
      handicap: totalHandicap,
      total: totalHandicap
    }
  };
}
