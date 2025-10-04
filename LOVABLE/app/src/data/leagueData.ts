// League Management Data Models
export interface League {
  id: string;
  name: string;
  season: string;
  alley: string;
  alleyId: string;
  dayOfWeek: string;
  startTime: string;
  teams: Team[];
  currentWeek: number;
  totalWeeks: number;
  status: "active" | "completed" | "upcoming";
  qrCode?: string;
}

export interface Team {
  id: string;
  name: string;
  captain: string;
  captainId: string;
  players: Player[];
  wins: number;
  losses: number;
  totalPins: number;
  averageScore: number;
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
  average: number;
  gamesPlayed: number;
  totalPins: number;
}

export interface WeeklySession {
  id: string;
  leagueId: string;
  weekNumber: number;
  date: string;
  matchups: Matchup[];
  status: "pending" | "in-progress" | "completed";
  qrCode?: string;
}

export interface Matchup {
  id: string;
  teamA: string; // team ID
  teamB: string; // team ID
  teamAScores: number[]; // 3 game scores
  teamBScores: number[]; // 3 game scores
  teamAWins: number;
  teamBWins: number;
  submittedBy?: string;
  submittedAt?: string;
  notes?: string;
}

export interface LeagueStandings {
  leagueId: string;
  weekNumber: number;
  standings: TeamStanding[];
  lastUpdated: string;
}

export interface TeamStanding {
  teamId: string;
  teamName: string;
  wins: number;
  losses: number;
  totalPins: number;
  averageScore: number;
  position: number;
  gamesPlayed: number;
}

// Mock League Data
export const mockLeagues: League[] = [
  {
    id: "league-1",
    name: "Tuesday Night Mixed",
    season: "Fall 2024",
    alley: "Strike Zone Bowling Center",
    alleyId: "alley-1",
    dayOfWeek: "Tuesday",
    startTime: "7:00 PM",
    currentWeek: 5,
    totalWeeks: 16,
    status: "active",
    teams: [
      {
        id: "team-1",
        name: "Desert Storm",
        captain: "John Rodriguez",
        captainId: "user-1",
        wins: 12,
        losses: 3,
        totalPins: 15420,
        averageScore: 192.8,
        players: [
          { id: "user-1", name: "John Rodriguez", teamId: "team-1", average: 195, gamesPlayed: 15, totalPins: 2925 },
          { id: "user-2", name: "Sarah Mitchell", teamId: "team-1", average: 188, gamesPlayed: 15, totalPins: 2820 },
          { id: "user-3", name: "Mike Johnson", teamId: "team-1", average: 185, gamesPlayed: 15, totalPins: 2775 },
          { id: "user-4", name: "Lisa Chen", teamId: "team-1", average: 200, gamesPlayed: 15, totalPins: 3000 }
        ]
      },
      {
        id: "team-2",
        name: "Vegas Thunder",
        captain: "David Brown",
        captainId: "user-5",
        wins: 10,
        losses: 5,
        totalPins: 15180,
        averageScore: 189.8,
        players: [
          { id: "user-5", name: "David Brown", teamId: "team-2", average: 192, gamesPlayed: 15, totalPins: 2880 },
          { id: "user-6", name: "Emma Wilson", teamId: "team-2", average: 185, gamesPlayed: 15, totalPins: 2775 },
          { id: "user-7", name: "Alex Thompson", teamId: "team-2", average: 190, gamesPlayed: 15, totalPins: 2850 },
          { id: "user-8", name: "Jessica Lee", teamId: "team-2", average: 192, gamesPlayed: 15, totalPins: 2880 }
        ]
      },
      {
        id: "team-3",
        name: "Strike Force",
        captain: "Chris Davis",
        captainId: "user-9",
        wins: 8,
        losses: 7,
        totalPins: 14850,
        averageScore: 185.6,
        players: [
          { id: "user-9", name: "Chris Davis", teamId: "team-3", average: 188, gamesPlayed: 15, totalPins: 2820 },
          { id: "user-10", name: "Maria Garcia", teamId: "team-3", average: 182, gamesPlayed: 15, totalPins: 2730 },
          { id: "user-11", name: "Tom Wilson", teamId: "team-3", average: 185, gamesPlayed: 15, totalPins: 2775 },
          { id: "user-12", name: "Rachel Green", teamId: "team-3", average: 187, gamesPlayed: 15, totalPins: 2805 }
        ]
      },
      {
        id: "team-4",
        name: "Pin Crushers",
        captain: "Steve Miller",
        captainId: "user-13",
        wins: 6,
        losses: 9,
        totalPins: 14520,
        averageScore: 181.5,
        players: [
          { id: "user-13", name: "Steve Miller", teamId: "team-4", average: 185, gamesPlayed: 15, totalPins: 2775 },
          { id: "user-14", name: "Amanda White", teamId: "team-4", average: 178, gamesPlayed: 15, totalPins: 2670 },
          { id: "user-15", name: "Kevin Black", teamId: "team-4", average: 180, gamesPlayed: 15, totalPins: 2700 },
          { id: "user-16", name: "Nicole Taylor", teamId: "team-4", average: 183, gamesPlayed: 15, totalPins: 2745 }
        ]
      }
    ]
  },
  {
    id: "league-2",
    name: "Thursday Scratch League",
    season: "Fall 2024",
    alley: "Desert Lanes",
    alleyId: "alley-2",
    dayOfWeek: "Thursday",
    startTime: "6:30 PM",
    currentWeek: 3,
    totalWeeks: 12,
    status: "active",
    teams: [
      {
        id: "team-5",
        name: "High Rollers",
        captain: "Mark Johnson",
        captainId: "user-17",
        wins: 6,
        losses: 0,
        totalPins: 9240,
        averageScore: 205.3,
        players: [
          { id: "user-17", name: "Mark Johnson", teamId: "team-5", average: 210, gamesPlayed: 9, totalPins: 1890 },
          { id: "user-18", name: "Jennifer Smith", teamId: "team-5", average: 200, gamesPlayed: 9, totalPins: 1800 },
          { id: "user-19", name: "Robert Davis", teamId: "team-5", average: 206, gamesPlayed: 9, totalPins: 1854 }
        ]
      }
    ]
  }
];

export const mockWeeklySessions: WeeklySession[] = [
  {
    id: "session-1",
    leagueId: "league-1",
    weekNumber: 5,
    date: "2024-10-01",
    status: "in-progress",
    matchups: [
      {
        id: "matchup-1",
        teamA: "team-1",
        teamB: "team-2",
        teamAScores: [195, 188, 192],
        teamBScores: [185, 190, 188],
        teamAWins: 2,
        teamBWins: 1,
        submittedBy: "user-1",
        submittedAt: "2024-10-01T21:30:00Z",
        notes: "Great match! Team A came back strong in game 3."
      },
      {
        id: "matchup-2",
        teamA: "team-3",
        teamB: "team-4",
        teamAScores: [0, 0, 0],
        teamBScores: [0, 0, 0],
        teamAWins: 0,
        teamBWins: 0
      }
    ]
  }
];

// Helper functions
export const getLeagueById = (id: string): League | null => {
  return mockLeagues.find(league => league.id === id) || null;
};

export const getTeamById = (id: string): Team | null => {
  for (const league of mockLeagues) {
    const team = league.teams.find(t => t.id === id);
    if (team) return team;
  }
  return null;
};

export const getWeeklySession = (leagueId: string, weekNumber: number): WeeklySession | null => {
  return mockWeeklySessions.find(session => 
    session.leagueId === leagueId && session.weekNumber === weekNumber
  ) || null;
};

export const calculateStandings = (leagueId: string): TeamStanding[] => {
  const league = getLeagueById(leagueId);
  if (!league) return [];

  return league.teams
    .map(team => ({
      teamId: team.id,
      teamName: team.name,
      wins: team.wins,
      losses: team.losses,
      totalPins: team.totalPins,
      averageScore: team.averageScore,
      position: 0, // Will be calculated below
      gamesPlayed: team.wins + team.losses
    }))
    .sort((a, b) => {
      // Sort by wins first, then by total pins
      if (a.wins !== b.wins) return b.wins - a.wins;
      return b.totalPins - a.totalPins;
    })
    .map((standing, index) => ({
      ...standing,
      position: index + 1
    }));
};

export const getMissingScores = (leagueId: string, weekNumber: number): Matchup[] => {
  const session = getWeeklySession(leagueId, weekNumber);
  if (!session) return [];

  return session.matchups.filter(matchup => 
    matchup.teamAScores.every(score => score === 0) || 
    matchup.teamBScores.every(score => score === 0)
  );
};
