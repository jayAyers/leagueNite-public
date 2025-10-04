using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.ViewModels;

public class HomeIndexViewModel
{
    public List<TournamentSummary> LiveTournaments { get; set; } = new();
    public PlayerStatistics PlayerStats { get; set; } = new();
    public List<RecentGame> RecentGames { get; set; } = new();
    public bool IsAuthenticated { get; set; }
    public string? UserName { get; set; }
}

public class TournamentSummary
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int PlayerCount { get; set; }
    public decimal PrizePool { get; set; }
    public DateTime StartTime { get; set; }
}

public class PlayerStatistics
{
    public decimal CurrentAverage { get; set; }
    public int GamesPlayed { get; set; }
    public int HighGame { get; set; }
    public int HighSeries { get; set; }
    public int Strikes { get; set; }
    public int Spares { get; set; }
}

public class RecentGame
{
    public int Id { get; set; }
    public DateTime DatePlayed { get; set; }
    public int Score { get; set; }
    public string OpponentName { get; set; } = string.Empty;
    public string LeagueName { get; set; } = string.Empty;
}