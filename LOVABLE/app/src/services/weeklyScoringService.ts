import authService from './authService';

// Types for weekly scoring
export interface WeeklyScoringSheet {
  id: number;
  leagueId: number;
  weekNumber: number;
  weekDate: string;
  status: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  teamMatchups: TeamMatchup[];
  superlatives: WeeklySuperlative[];
}

export interface TeamMatchup {
  id: number;
  weeklyScoringSheetId: number;
  teamAId: number;
  teamBId: number;
  teamAGame1Score?: number;
  teamAGame2Score?: number;
  teamAGame3Score?: number;
  teamAWins: number;
  teamBGame1Score?: number;
  teamBGame2Score?: number;
  teamBGame3Score?: number;
  teamBWins: number;
  matchNotes?: string;
  submittedByUserId?: string;
  submittedAt?: string;
  status: string;
  teamA: Team;
  teamB: Team;
  submittedByUser?: User;
  playerScores: PlayerGameScore[];
}

export interface Team {
  id: number;
  name: string;
  leagueId: number;
  division?: string;
  isActive: boolean;
  createdAt: string;
}

export interface PlayerGameScore {
  id: number;
  teamMatchupId: number;
  userId: string;
  game1Score?: number;
  game2Score?: number;
  game3Score?: number;
  totalPins: number;
  averageScore: number;
  strikes: number;
  spares: number;
  splits: number;
  openFrames: number;
  highGame?: number;
  highSeries?: number;
  notes?: string;
  user: User;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  averageScore?: number;
  preferredHand?: string;
  bowlingStyle?: string;
}

export interface WeeklySuperlative {
  id: number;
  weeklyScoringSheetId: number;
  category: string;
  title: string;
  winnerUserId?: string;
  winningValue?: number;
  description?: string;
  createdAt: string;
  winner?: User;
}

export interface WeeklyScoringReport {
  leagueId: number;
  leagueName: string;
  weekNumber: number;
  weekDate: string;
  status: string;
  matchups: TeamMatchupReport[];
  superlatives: WeeklySuperlativeReport[];
  totalMatchups: number;
  completedMatchups: number;
  pendingMatchups: number;
}

export interface TeamMatchupReport {
  id: number;
  teamA: TeamReport;
  teamB: TeamReport;
  status: string;
  submittedAt?: string;
  submittedBy?: string;
  matchNotes?: string;
}

export interface TeamReport {
  id: number;
  name: string;
  game1Score?: number;
  game2Score?: number;
  game3Score?: number;
  wins: number;
  totalPins: number;
  players: PlayerReport[];
}

export interface PlayerReport {
  userId: string;
  name: string;
  game1Score?: number;
  game2Score?: number;
  game3Score?: number;
  totalPins: number;
  averageScore: number;
  strikes: number;
  spares: number;
  highGame?: number;
  highSeries?: number;
}

export interface WeeklySuperlativeReport {
  id: number;
  category: string;
  title: string;
  winnerName?: string;
  winningValue?: number;
  description?: string;
}

// DTOs for API requests
export interface TeamMatchupScoresDto {
  teamAId: number;
  teamBId: number;
  teamAGame1Score?: number;
  teamAGame2Score?: number;
  teamAGame3Score?: number;
  teamBGame1Score?: number;
  teamBGame2Score?: number;
  teamBGame3Score?: number;
  matchNotes?: string;
  submittedByUserId?: string;
}

export interface PlayerGameScoreDto {
  userId: string;
  game1Score?: number;
  game2Score?: number;
  game3Score?: number;
  strikes: number;
  spares: number;
  splits: number;
  openFrames: number;
  notes?: string;
}

export interface WeeklySuperlativeDto {
  category: string;
  title: string;
  winnerUserId?: string;
  winningValue?: number;
  description?: string;
}

export interface CreateWeeklyScoringSheetDto {
  leagueId: number;
  weekNumber: number;
  weekDate: string;
  notes?: string;
}

export interface UpdateWeeklyScoringSheetDto {
  status: string;
  notes?: string;
}

class WeeklyScoringService {
  private baseURL = 'https://localhost:7001/api/weeklyscoring';

  // Get weekly scoring sheet
  async getWeeklyScoringSheet(leagueId: number, weekNumber: number): Promise<WeeklyScoringSheet> {
    return authService.authenticatedRequest<WeeklyScoringSheet>(
      `${this.baseURL}/league/${leagueId}/week/${weekNumber}`
    );
  }

  // Create weekly scoring sheet
  async createWeeklyScoringSheet(data: CreateWeeklyScoringSheetDto): Promise<WeeklyScoringSheet> {
    return authService.authenticatedRequest<WeeklyScoringSheet>(
      `${this.baseURL}`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  }

  // Update weekly scoring sheet status
  async updateWeeklyScoringSheetStatus(sheetId: number, data: UpdateWeeklyScoringSheetDto): Promise<WeeklyScoringSheet> {
    return authService.authenticatedRequest<WeeklyScoringSheet>(
      `${this.baseURL}/${sheetId}/status`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  }

  // Get team matchup
  async getTeamMatchup(matchupId: number): Promise<TeamMatchup> {
    return authService.authenticatedRequest<TeamMatchup>(
      `${this.baseURL}/matchup/${matchupId}`
    );
  }

  // Create team matchup
  async createTeamMatchup(sheetId: number, data: TeamMatchupScoresDto): Promise<TeamMatchup> {
    return authService.authenticatedRequest<TeamMatchup>(
      `${this.baseURL}/sheet/${sheetId}/matchup`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  }

  // Update team matchup scores
  async updateTeamMatchupScores(matchupId: number, data: TeamMatchupScoresDto): Promise<TeamMatchup> {
    return authService.authenticatedRequest<TeamMatchup>(
      `${this.baseURL}/matchup/${matchupId}/scores`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  }

  // Update player game scores
  async updatePlayerGameScores(matchupId: number, data: PlayerGameScoreDto): Promise<PlayerGameScore> {
    return authService.authenticatedRequest<PlayerGameScore>(
      `${this.baseURL}/matchup/${matchupId}/player-scores`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  }

  // Get weekly superlatives
  async getWeeklySuperlatives(sheetId: number): Promise<WeeklySuperlative[]> {
    return authService.authenticatedRequest<WeeklySuperlative[]>(
      `${this.baseURL}/sheet/${sheetId}/superlatives`
    );
  }

  // Create weekly superlative
  async createWeeklySuperlative(sheetId: number, data: WeeklySuperlativeDto): Promise<WeeklySuperlative> {
    return authService.authenticatedRequest<WeeklySuperlative>(
      `${this.baseURL}/sheet/${sheetId}/superlatives`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  }

  // Calculate weekly superlatives automatically
  async calculateWeeklySuperlatives(sheetId: number): Promise<WeeklySuperlative[]> {
    return authService.authenticatedRequest<WeeklySuperlative[]>(
      `${this.baseURL}/sheet/${sheetId}/calculate-superlatives`,
      {
        method: 'POST',
      }
    );
  }

  // Get weekly scoring report
  async getWeeklyReport(leagueId: number, weekNumber: number): Promise<WeeklyScoringReport> {
    return authService.authenticatedRequest<WeeklyScoringReport>(
      `${this.baseURL}/league/${leagueId}/week/${weekNumber}/report`
    );
  }

  // Get all scoring sheets for a league
  async getLeagueScoringSheets(leagueId: number): Promise<WeeklyScoringSheet[]> {
    return authService.authenticatedRequest<WeeklyScoringSheet[]>(
      `${this.baseURL}/league/${leagueId}/sheets`
    );
  }

  // Helper methods for score calculations
  calculateTeamWins(teamAScores: (number | undefined)[], teamBScores: (number | undefined)[]): { teamAWins: number; teamBWins: number } {
    let teamAWins = 0;
    let teamBWins = 0;

    for (let i = 0; i < 3; i++) {
      const scoreA = teamAScores[i];
      const scoreB = teamBScores[i];
      
      if (scoreA && scoreB) {
        if (scoreA > scoreB) {
          teamAWins++;
        } else if (scoreB > scoreA) {
          teamBWins++;
        }
      }
    }

    return { teamAWins, teamBWins };
  }

  calculatePlayerStats(scores: (number | undefined)[]): {
    totalPins: number;
    averageScore: number;
    highGame?: number;
    highSeries?: number;
  } {
    const validScores = scores.filter(score => score !== undefined && score !== null) as number[];
    
    if (validScores.length === 0) {
      return { totalPins: 0, averageScore: 0 };
    }

    const totalPins = validScores.reduce((sum, score) => sum + score, 0);
    const averageScore = totalPins / validScores.length;
    const highGame = Math.max(...validScores);
    const highSeries = totalPins;

    return { totalPins, averageScore, highGame, highSeries };
  }

  // Validate scores
  validateScores(scores: (number | undefined)[]): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    for (let i = 0; i < scores.length; i++) {
      const score = scores[i];
      if (score !== undefined && score !== null) {
        if (score < 0 || score > 300) {
          errors.push(`Game ${i + 1} score must be between 0 and 300`);
        }
      }
    }

    return { isValid: errors.length === 0, errors };
  }
}

// Export singleton instance
export const weeklyScoringService = new WeeklyScoringService();
export default weeklyScoringService;
