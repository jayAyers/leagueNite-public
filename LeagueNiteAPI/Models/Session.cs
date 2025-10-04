using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models;

public class Session
{
    public int Id { get; set; }

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string Type { get; set; } = string.Empty; // "League", "Tournament", "Practice", "Casual"

    [Required]
    [StringLength(50)]
    public string Status { get; set; } = "Scheduled"; // "Scheduled", "Active", "Completed", "Cancelled"

    [Required]
    public DateTime ScheduledDate { get; set; }

    public DateTime? StartTime { get; set; }
    public DateTime? EndTime { get; set; }

    [StringLength(1000)]
    public string? Notes { get; set; }

    [StringLength(200)]
    public string? Location { get; set; }

    public int? LeagueId { get; set; }
    public int? TournamentId { get; set; }

    [Required]
    public string UserId { get; set; } = string.Empty;

    // Session metadata
    public int TotalGames { get; set; }
    public int CompletedGames { get; set; }
    public decimal? HighGame { get; set; }
    public decimal? HighSeries { get; set; }
    public decimal? AverageScore { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("UserId")]
    public virtual ApplicationUser User { get; set; } = null!;

    [ForeignKey("LeagueId")]
    public virtual League? League { get; set; }

    [ForeignKey("TournamentId")]
    public virtual Tournament? Tournament { get; set; }

    public virtual ICollection<Game> Games { get; set; } = new List<Game>();
    public virtual ICollection<SessionParticipant> Participants { get; set; } = new List<SessionParticipant>();
}