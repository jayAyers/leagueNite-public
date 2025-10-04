using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models;

/// <summary>
/// Represents a weekly scoring sheet for league play
/// This makes the traditional paper scoring sheet data easily consumable
/// </summary>
public class WeeklyScoringSheet
{
    public int Id { get; set; }

    [Required]
    public int LeagueId { get; set; }

    [Required]
    public int WeekNumber { get; set; }

    [Required]
    public DateTime WeekDate { get; set; }

    [Required]
    [StringLength(50)]
    public string Status { get; set; } = "Pending"; // "Pending", "In Progress", "Completed", "Verified"

    [StringLength(1000)]
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("LeagueId")]
    public virtual League League { get; set; } = null!;

    public virtual ICollection<TeamMatchup> TeamMatchups { get; set; } = new List<TeamMatchup>();
    public virtual ICollection<WeeklySuperlative> Superlatives { get; set; } = new List<WeeklySuperlative>();
}

/// <summary>
/// Represents a team vs team matchup within a weekly scoring sheet
/// </summary>
public class TeamMatchup
{
    public int Id { get; set; }
    public int WeeklyScoringSheetId { get; set; }
    
    [Required]
    public int TeamAId { get; set; }
    [Required]
    public int TeamBId { get; set; }

    // Team A scores (3 games)
    public int? TeamAGame1Score { get; set; }
    public int? TeamAGame2Score { get; set; }
    public int? TeamAGame3Score { get; set; }
    public int TeamAWins { get; set; } = 0;

    // Team B scores (3 games)
    public int? TeamBGame1Score { get; set; }
    public int? TeamBGame2Score { get; set; }
    public int? TeamBGame3Score { get; set; }
    public int TeamBWins { get; set; } = 0;

    [StringLength(500)]
    public string? MatchNotes { get; set; }

    public string? SubmittedByUserId { get; set; }
    public DateTime? SubmittedAt { get; set; }

    [Required]
    [StringLength(50)]
    public string Status { get; set; } = "Pending"; // "Pending", "Completed", "Verified"

    // Navigation properties
    [ForeignKey("WeeklyScoringSheetId")]
    public virtual WeeklyScoringSheet WeeklyScoringSheet { get; set; } = null!;

    [ForeignKey("TeamAId")]
    public virtual Team TeamA { get; set; } = null!;

    [ForeignKey("TeamBId")]
    public virtual Team TeamB { get; set; } = null!;

    [ForeignKey("SubmittedByUserId")]
    public virtual ApplicationUser? SubmittedByUser { get; set; }

    public virtual ICollection<PlayerGameScore> PlayerScores { get; set; } = new List<PlayerGameScore>();
}

/// <summary>
/// Individual player scores within a team matchup
/// </summary>
public class PlayerGameScore
{
    public int Id { get; set; }
    public int TeamMatchupId { get; set; }
    public string UserId { get; set; } = string.Empty;

    // Individual game scores (3 games)
    public int? Game1Score { get; set; }
    public int? Game2Score { get; set; }
    public int? Game3Score { get; set; }

    public int TotalPins { get; set; } = 0;
    public decimal AverageScore { get; set; } = 0;

    // Bowling achievements
    public int Strikes { get; set; } = 0;
    public int Spares { get; set; } = 0;
    public int Splits { get; set; } = 0;
    public int OpenFrames { get; set; } = 0;

    public int? HighGame { get; set; }
    public int? HighSeries { get; set; }

    [StringLength(200)]
    public string? Notes { get; set; }

    // Navigation properties
    [ForeignKey("TeamMatchupId")]
    public virtual TeamMatchup TeamMatchup { get; set; } = null!;

    [ForeignKey("UserId")]
    public virtual ApplicationUser User { get; set; } = null!;
}

/// <summary>
/// Weekly superlatives/achievements that can only go to one person
/// </summary>
public class WeeklySuperlative
{
    public int Id { get; set; }
    public int WeeklyScoringSheetId { get; set; }

    [Required]
    [StringLength(100)]
    public string Category { get; set; } = string.Empty; // "High Game", "High Series", "Most Strikes", "Most Improved", etc.

    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty; // "High Game of the Week", "Strike Master", etc.

    public string? WinnerUserId { get; set; }
    public decimal? WinningValue { get; set; } // The score/stat that won

    [StringLength(500)]
    public string? Description { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("WeeklyScoringSheetId")]
    public virtual WeeklyScoringSheet WeeklyScoringSheet { get; set; } = null!;

    [ForeignKey("WinnerUserId")]
    public virtual ApplicationUser? Winner { get; set; }
}

/// <summary>
/// Predefined superlative categories that can be configured per league
/// </summary>
public class SuperlativeCategory
{
    public int Id { get; set; }

    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }

    [Required]
    [StringLength(50)]
    public string Type { get; set; } = string.Empty; // "Score", "Count", "Percentage", "Improvement"

    [Required]
    [StringLength(20)]
    public string Direction { get; set; } = "Highest"; // "Highest", "Lowest", "Most", "Least"

    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; } = 0;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
