using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;

namespace LeagueNiteAPI.Models;

public class SportStatistics
{
    public int Id { get; set; }

    [Required]
    [StringLength(450)]
    public string UserId { get; set; } = string.Empty;

    [Required]
    public int SportId { get; set; }

    [Required]
    public int GameTypeId { get; set; }

    [Required]
    [StringLength(50)]
    public string StatType { get; set; } = string.Empty; // "strikes", "points", "aces", etc.

    [Column(TypeName = "decimal(18,2)")]
    public decimal? StatValue { get; set; }

    // Temporarily commented out for SQLite compatibility
    // public JsonDocument? StatMetadata { get; set; } // Additional context
    public string? StatMetadataJson { get; set; } // Additional context as JSON string

    public DateTime RecordedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("UserId")]
    public virtual ApplicationUser User { get; set; } = null!;

    [ForeignKey("SportId")]
    public virtual Sport Sport { get; set; } = null!;

    [ForeignKey("GameTypeId")]
    public virtual GameType GameType { get; set; } = null!;
}
