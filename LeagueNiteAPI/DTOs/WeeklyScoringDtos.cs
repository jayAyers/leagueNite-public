using System.ComponentModel.DataAnnotations;

namespace LeagueNiteAPI.DTOs;

public class TeamMatchupScoresDto
{
    [Required]
    public int TeamAId { get; set; }
    
    [Required]
    public int TeamBId { get; set; }

    // Team A scores
    public int? TeamAGame1Score { get; set; }
    public int? TeamAGame2Score { get; set; }
    public int? TeamAGame3Score { get; set; }

    // Team B scores
    public int? TeamBGame1Score { get; set; }
    public int? TeamBGame2Score { get; set; }
    public int? TeamBGame3Score { get; set; }

    public string? MatchNotes { get; set; }
    public string? SubmittedByUserId { get; set; }
}

public class PlayerGameScoreDto
{
    [Required]
    public string UserId { get; set; } = string.Empty;

    public int? Game1Score { get; set; }
    public int? Game2Score { get; set; }
    public int? Game3Score { get; set; }

    // Bowling achievements
    public int Strikes { get; set; } = 0;
    public int Spares { get; set; } = 0;
    public int Splits { get; set; } = 0;
    public int OpenFrames { get; set; } = 0;

    public string? Notes { get; set; }
}

public class WeeklySuperlativeDto
{
    [Required]
    [StringLength(100)]
    public string Category { get; set; } = string.Empty;

    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    public string? WinnerUserId { get; set; }
    public decimal? WinningValue { get; set; }
    public string? Description { get; set; }
}

public class WeeklyScoringReportDto
{
    public int LeagueId { get; set; }
    public string LeagueName { get; set; } = string.Empty;
    public int WeekNumber { get; set; }
    public DateTime WeekDate { get; set; }
    public string Status { get; set; } = string.Empty;
    
    public List<TeamMatchupReportDto> Matchups { get; set; } = new List<TeamMatchupReportDto>();
    public List<WeeklySuperlativeReportDto> Superlatives { get; set; } = new List<WeeklySuperlativeReportDto>();
    
    public int TotalMatchups { get; set; }
    public int CompletedMatchups { get; set; }
    public int PendingMatchups { get; set; }
}

public class TeamMatchupReportDto
{
    public int Id { get; set; }
    public TeamReportDto TeamA { get; set; } = new TeamReportDto();
    public TeamReportDto TeamB { get; set; } = new TeamReportDto();
    public string Status { get; set; } = string.Empty;
    public DateTime? SubmittedAt { get; set; }
    public string? SubmittedBy { get; set; }
    public string? MatchNotes { get; set; }
}

public class TeamReportDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int? Game1Score { get; set; }
    public int? Game2Score { get; set; }
    public int? Game3Score { get; set; }
    public int Wins { get; set; }
    public int TotalPins { get; set; }
    public List<PlayerReportDto> Players { get; set; } = new List<PlayerReportDto>();
}

public class PlayerReportDto
{
    public string UserId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int? Game1Score { get; set; }
    public int? Game2Score { get; set; }
    public int? Game3Score { get; set; }
    public int TotalPins { get; set; }
    public decimal AverageScore { get; set; }
    public int Strikes { get; set; }
    public int Spares { get; set; }
    public int? HighGame { get; set; }
    public int? HighSeries { get; set; }
}

public class WeeklySuperlativeReportDto
{
    public int Id { get; set; }
    public string Category { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? WinnerName { get; set; }
    public decimal? WinningValue { get; set; }
    public string? Description { get; set; }
}

public class CreateWeeklyScoringSheetDto
{
    [Required]
    public int LeagueId { get; set; }
    
    [Required]
    public int WeekNumber { get; set; }
    
    [Required]
    public DateTime WeekDate { get; set; }
    
    public string? Notes { get; set; }
}

public class UpdateWeeklyScoringSheetDto
{
    [Required]
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
}
