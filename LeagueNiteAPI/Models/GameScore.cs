using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;

namespace LeagueNiteAPI.Models;

public class GameScore
{
    public int Id { get; set; }

    [Required]
    public int GameId { get; set; }

    [Required]
    [StringLength(50)]
    public string ScoreType { get; set; } = string.Empty; // "frame", "quarter", "set", "period"

    [Required]
    // Temporarily commented out for SQLite compatibility
    // public JsonDocument ScoreData { get; set; } = null!; // Flexible score storage
    public string ScoreDataJson { get; set; } = "{}"; // JSON as string for SQLite

    public int? SequenceNumber { get; set; } // For ordering (frame 1, quarter 1, etc.)

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("GameId")]
    public virtual Game Game { get; set; } = null!;
}
