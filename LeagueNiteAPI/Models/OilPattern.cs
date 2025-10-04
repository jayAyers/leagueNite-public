using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models;

public class OilPattern
{
    public int Id { get; set; }

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? Description { get; set; }

    [Required]
    [StringLength(50)]
    public string Type { get; set; } = string.Empty; // "House Shot", "Sport", "Challenge", "Custom"

    [Required]
    public int LengthFeet { get; set; } = 40; // Pattern length in feet

    [Required]
    public decimal TotalVolume { get; set; } // Total oil volume in mL

    [StringLength(50)]
    public string Difficulty { get; set; } = "Medium"; // "Easy", "Medium", "Hard", "Expert"

    // Pattern data - stored as JSON
    [Required]
    public string PatternData { get; set; } = string.Empty; // JSON grid data from React component

    [StringLength(1000)]
    public string? WoodConditionData { get; set; } // JSON wood condition data

    // Pattern metadata
    public int? HueValue { get; set; } // Oil color hue (0-360)
    public bool IsPublic { get; set; } = true;
    public bool IsOfficial { get; set; } = false; // PBA/USBC official patterns
    public bool IsActive { get; set; } = true;

    [StringLength(100)]
    public string? CreatedBy { get; set; } // User who created the pattern

    [StringLength(200)]
    public string? Tags { get; set; } // Comma-separated tags for searching

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Usage statistics
    public int UsageCount { get; set; } = 0;
    public decimal? AverageScore { get; set; }
    public int? GamesPlayed { get; set; }

    // Navigation properties
    public virtual ICollection<Game> Games { get; set; } = new List<Game>();
    public virtual ICollection<LaneCondition> LaneConditions { get; set; } = new List<LaneCondition>();
}

public class LaneCondition
{
    public int Id { get; set; }

    [Required]
    [StringLength(200)]
    public string VenueName { get; set; } = string.Empty;

    [Required]
    public int LaneNumber { get; set; }

    public int? OilPatternId { get; set; }

    [Required]
    public DateTime ConditionDate { get; set; }

    [StringLength(50)]
    public string? MaintenanceType { get; set; } // "Fresh Oil", "2nd Shift", "Burned", "Clean"

    [StringLength(1000)]
    public string? Notes { get; set; }

    [StringLength(100)]
    public string? TechnicianName { get; set; }

    // Lane specific adjustments
    public decimal? OilVolumeAdjustment { get; set; } // +/- from pattern default
    public int? LengthAdjustment { get; set; } // +/- feet from pattern default

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("OilPatternId")]
    public virtual OilPattern? OilPattern { get; set; }
}