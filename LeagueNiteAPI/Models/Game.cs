using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;

namespace LeagueNiteAPI.Models;

public class Game
{
    public int Id { get; set; }

    [Required]
    public int SessionId { get; set; }

    [Required]
    public string UserId { get; set; } = string.Empty;

    [Required]
    public int GameNumber { get; set; }

    [Required]
    [StringLength(50)]
    public string Status { get; set; } = "Not Started"; // "Not Started", "In Progress", "Completed"

    // Bowling specific scoring
    [StringLength(100)]
    public string? FrameScores { get; set; } // JSON array of frame data

    public int? FinalScore { get; set; }
    public int Strikes { get; set; }
    public int Spares { get; set; }
    public int OpenFrames { get; set; }
    public int? SplitCount { get; set; }

    // Lane and condition info
    public int? LaneNumber { get; set; }
    public int? OilPatternId { get; set; }

    [StringLength(500)]
    public string? GameNotes { get; set; }

    public DateTime? StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Multi-sport fields
    public int? SportId { get; set; }
    public int? GameTypeId { get; set; }
    // Temporarily commented out for SQLite compatibility
    // public JsonDocument? GameRules { get; set; } // Dynamic rules
    // public JsonDocument? GameMetadata { get; set; } // Sport-specific data
    public string? GameRulesJson { get; set; } // Dynamic rules as JSON string
    public string? GameMetadataJson { get; set; } // Sport-specific data as JSON string
    public bool IsLegacyBowling { get; set; } = true; // For backward compatibility

    // Navigation properties
    [ForeignKey("SessionId")]
    public virtual Session Session { get; set; } = null!;

    [ForeignKey("UserId")]
    public virtual ApplicationUser User { get; set; } = null!;

    [ForeignKey("OilPatternId")]
    public virtual OilPattern? OilPattern { get; set; }

    [ForeignKey("SportId")]
    public virtual Sport? Sport { get; set; }

    [ForeignKey("GameTypeId")]
    public virtual GameType? GameType { get; set; }

    public virtual ICollection<Frame> Frames { get; set; } = new List<Frame>();
    public virtual ICollection<GameScore> GameScores { get; set; } = new List<GameScore>();
}

public class Frame
{
    public int Id { get; set; }
    public int GameId { get; set; }
    public int FrameNumber { get; set; } // 1-10
    
    public int? Ball1Pins { get; set; }
    public int? Ball2Pins { get; set; }
    public int? Ball3Pins { get; set; } // Only for 10th frame
    
    public int TotalPins { get; set; }
    public int RunningTotal { get; set; }
    
    [StringLength(20)]
    public string? FrameType { get; set; } // "Strike", "Spare", "Open", "Split"
    
    public bool IsStrike { get; set; }
    public bool IsSpare { get; set; }
    public bool IsSplit { get; set; }

    [ForeignKey("GameId")]
    public virtual Game Game { get; set; } = null!;
}