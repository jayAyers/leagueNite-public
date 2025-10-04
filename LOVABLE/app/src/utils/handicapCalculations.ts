// Handicap calculation utilities for bowling scores

export interface HandicapConfig {
  baseScore: number; // Base score for handicap calculation (e.g., 220)
  percentage: number; // Percentage of difference (e.g., 0.9 for 90%)
}

// Default handicap configuration
export const DEFAULT_HANDICAP_CONFIG: HandicapConfig = {
  baseScore: 220,
  percentage: 0.9
};

/**
 * Calculate handicap based on player's average
 * Formula: (baseScore - average) * percentage
 */
export function calculateHandicap(
  average: number, 
  config: HandicapConfig = DEFAULT_HANDICAP_CONFIG
): number {
  if (average >= config.baseScore) {
    return 0; // No handicap if average is at or above base score
  }
  
  const handicap = (config.baseScore - average) * config.percentage;
  return Math.round(handicap); // Round to nearest whole number
}

/**
 * Calculate handicap score (scratch score + handicap)
 */
export function calculateHandicapScore(scratchScore: number, handicap: number): number {
  return scratchScore + handicap;
}

/**
 * Calculate total handicap for multiple games
 */
export function calculateTotalHandicap(handicap: number, gamesPlayed: number): number {
  return handicap * gamesPlayed;
}

/**
 * Calculate handicap total (scratch total + total handicap)
 */
export function calculateHandicapTotal(scratchTotal: number, totalHandicap: number): number {
  return scratchTotal + totalHandicap;
}

/**
 * Calculate +/- 200 difference (score - 200)
 */
export function calculatePlusMinus200(score: number): number {
  return score - 200;
}

/**
 * Calculate total +/- 200 for multiple games
 */
export function calculateTotalPlusMinus200(scores: number[]): number {
  return scores.reduce((total, score) => total + calculatePlusMinus200(score), 0);
}

/**
 * Determine if a player is a member (has base average)
 */
export function isMember(player: { baseAverage?: number; isMember?: boolean }): boolean {
  return player.isMember === true || (player.baseAverage !== undefined && player.baseAverage > 0);
}

/**
 * Get handicap source based on player data
 */
export function getHandicapSource(player: { 
  baseAverage?: number; 
  isMember?: boolean; 
  handicap?: number 
}): 'member' | 'manual' | 'calculated' {
  if (isMember(player) && player.handicap !== undefined) {
    return 'member';
  }
  if (player.handicap !== undefined && !isMember(player)) {
    return 'manual';
  }
  return 'calculated';
}

/**
 * Calculate handicap for a player based on their data
 */
export function calculatePlayerHandicap(
  player: { 
    baseAverage?: number; 
    average?: number; 
    isMember?: boolean 
  },
  config: HandicapConfig = DEFAULT_HANDICAP_CONFIG
): {
  handicap: number;
  source: 'member' | 'manual' | 'calculated';
  baseAverage: number;
} {
  // Use baseAverage if available (member), otherwise use current average
  const average = player.baseAverage || player.average || 0;
  
  if (average <= 0) {
    return {
      handicap: 0,
      source: 'calculated',
      baseAverage: 0
    };
  }
  
  const handicap = calculateHandicap(average, config);
  const source = getHandicapSource({ ...player, baseAverage: average });
  
  return {
    handicap,
    source,
    baseAverage: average
  };
}

/**
 * Update player with calculated handicap
 */
export function updatePlayerWithHandicap(
  player: any,
  config: HandicapConfig = DEFAULT_HANDICAP_CONFIG
): any {
  const handicapData = calculatePlayerHandicap(player, config);
  
  return {
    ...player,
    handicap: handicapData.handicap,
    baseAverage: handicapData.baseAverage,
    isHandicapCalculated: true,
    handicapSource: handicapData.source
  };
}

