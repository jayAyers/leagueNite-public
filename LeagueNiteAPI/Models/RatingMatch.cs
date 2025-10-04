using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models;

public class RatingMatch
{
    public int Id { get; set; }

    [Required]
    public string WinnerId { get; set; } = string.Empty;

    [Required]
    public string LoserId { get; set; } = string.Empty;

    [Required]
    public int WinnerScore { get; set; }

    [Required]
    public int LoserScore { get; set; }

    [Required]
    public int WinnerRatingBefore { get; set; }

    [Required]
    public int LoserRatingBefore { get; set; }

    [Required]
    public int WinnerRatingAfter { get; set; }

    [Required]
    public int LoserRatingAfter { get; set; }

    [Required]
    public int WinnerRatingChange { get; set; }

    [Required]
    public int LoserRatingChange { get; set; }

    [Required]
    [StringLength(20)]
    public string MatchType { get; set; } = "Regular"; // "Casual", "Regular", "Tournament", "Championship"

    public bool IsUpset { get; set; } = false;
    public int UpsetMagnitude { get; set; } = 0; // Rating difference for upsets
    public int? StreakBonus { get; set; } = null;

    [StringLength(500)]
    public string? MatchNotes { get; set; }

    public DateTime MatchDate { get; set; } = DateTime.UtcNow;

    // Optional link to specific games
    public int? WinnerGameId { get; set; }
    public int? LoserGameId { get; set; }

    // Navigation properties
    [ForeignKey("WinnerId")]
    public virtual ApplicationUser Winner { get; set; } = null!;

    [ForeignKey("LoserId")]
    public virtual ApplicationUser Loser { get; set; } = null!;

    [ForeignKey("WinnerGameId")]
    public virtual Game? WinnerGame { get; set; }

    [ForeignKey("LoserGameId")]
    public virtual Game? LoserGame { get; set; }
} 