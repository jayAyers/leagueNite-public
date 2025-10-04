using System.ComponentModel.DataAnnotations;

namespace LeagueNiteAPI.DTOs;

public class CreateSessionDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string Type { get; set; } = string.Empty; // "League", "Tournament", "Practice", "Casual"

    [Required]
    public DateTime ScheduledDate { get; set; }

    [StringLength(1000)]
    public string? Notes { get; set; }

    [StringLength(200)]
    public string? Location { get; set; }

    public int? LeagueId { get; set; }
    public int? TournamentId { get; set; }
    public int TotalGames { get; set; } = 3;
}

public class UpdateSessionDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    public DateTime ScheduledDate { get; set; }

    [StringLength(1000)]
    public string? Notes { get; set; }

    [StringLength(200)]
    public string? Location { get; set; }

    public int TotalGames { get; set; }
}

public class CreateGameDto
{
    [Required]
    public int SessionId { get; set; }

    [Required]
    public int GameNumber { get; set; }

    public int? LaneNumber { get; set; }
    public int? OilPatternId { get; set; }

    [StringLength(500)]
    public string? GameNotes { get; set; }
}

public class UpdateGameScoreDto
{
    [StringLength(100)]
    public string? FrameScores { get; set; } // JSON array of frame data

    public int? FinalScore { get; set; }
    public int Strikes { get; set; }
    public int Spares { get; set; }
    public int OpenFrames { get; set; }
    public int? SplitCount { get; set; }

    [StringLength(500)]
    public string? GameNotes { get; set; }
}

public class UpdateFrameDto
{
    public int? Ball1Pins { get; set; }
    public int? Ball2Pins { get; set; }
    public int? Ball3Pins { get; set; } // Only for 10th frame
    
    public bool IsStrike { get; set; }
    public bool IsSpare { get; set; }
    public bool IsSplit { get; set; }
}