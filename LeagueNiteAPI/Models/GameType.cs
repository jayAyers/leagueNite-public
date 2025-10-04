using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;

namespace LeagueNiteAPI.Models;

public class GameType
{
    public int Id { get; set; }

    [Required]
    public int SportId { get; set; }

    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(20)]
    public string Code { get; set; } = string.Empty;

    // Temporarily commented out for SQLite compatibility
    // public JsonDocument? Rules { get; set; }
    public string? RulesJson { get; set; } // Rules as JSON string

    // public JsonDocument? ScoringSystem { get; set; }
    public string? ScoringSystemJson { get; set; } // Scoring system as JSON string

    public bool IsActive { get; set; } = true;

    // Navigation properties
    [ForeignKey("SportId")]
    public virtual Sport Sport { get; set; } = null!;

    public virtual ICollection<Game> Games { get; set; } = new List<Game>();
    public virtual ICollection<SportStatistics> SportStatistics { get; set; } = new List<SportStatistics>();
}
