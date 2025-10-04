using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.ViewModels;

public class SessionIndexViewModel
{
    public List<SessionSummary> Sessions { get; set; } = new();
    public int TotalSessions { get; set; }
    public SessionFilters Filters { get; set; } = new();
    public bool CanCreateSession { get; set; }
}

public class SessionSummary
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string Status { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // League, Tournament, Casual, Practice
    public int PlayerCount { get; set; }
    public string LeagueName { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string? LeaderName { get; set; }
    public int? LeaderScore { get; set; }
    public string? Progress { get; set; } // e.g., "Game 2/3"
    public List<PlayerAvatar> Players { get; set; } = new();
}

public class SessionFilters
{
    public string? SearchTerm { get; set; }
    public string FilterType { get; set; } = "all"; // all, active, league, tournament, casual
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? Status { get; set; }
    public int? LeagueId { get; set; }
}

public class PlayerAvatar
{
    public string Name { get; set; } = string.Empty;
    public string Initials { get; set; } = string.Empty;
    public string ColorClass { get; set; } = string.Empty;
    public bool IsWinner { get; set; }
}