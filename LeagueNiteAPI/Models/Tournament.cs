using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models;

public class Tournament
{
    public int Id { get; set; }

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? Description { get; set; }

    [Required]
    [StringLength(50)]
    public string Format { get; set; } = string.Empty; // "Single Elimination", "Double Elimination", "Round Robin", "Swiss"

    [Required]
    [StringLength(50)]
    public string Status { get; set; } = "Upcoming"; // "Upcoming", "Registration Open", "In Progress", "Completed", "Cancelled"

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    public DateTime? RegistrationDeadline { get; set; }

    [Required]
    [StringLength(200)]
    public string Location { get; set; } = string.Empty;

    public int MaxParticipants { get; set; }
    public int CurrentParticipants { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal EntryFee { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal PrizePool { get; set; }

    [StringLength(1000)]
    public string? Rules { get; set; }

    [StringLength(1000)]
    public string? PrizeStructure { get; set; } // JSON object

    public int? LeagueId { get; set; } // Optional - tournament can be part of a league

    public bool IsPublic { get; set; } = true;
    public bool RegistrationOpen { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("LeagueId")]
    public virtual League? League { get; set; }

    public virtual ICollection<TournamentParticipant> Participants { get; set; } = new List<TournamentParticipant>();
    public virtual ICollection<TournamentMatch> Matches { get; set; } = new List<TournamentMatch>();
    public virtual ICollection<Session> Sessions { get; set; } = new List<Session>();
}

public class TournamentParticipant
{
    public int Id { get; set; }
    public int TournamentId { get; set; }
    public string UserId { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string Status { get; set; } = "Registered"; // "Registered", "Checked In", "Eliminated", "Winner"

    public DateTime RegistrationDate { get; set; } = DateTime.UtcNow;
    public DateTime? CheckInTime { get; set; }

    public int? SeedNumber { get; set; }
    public decimal? QualifyingScore { get; set; }

    [StringLength(500)]
    public string? Notes { get; set; }

    // Navigation properties
    [ForeignKey("TournamentId")]
    public virtual Tournament Tournament { get; set; } = null!;

    [ForeignKey("UserId")]
    public virtual ApplicationUser User { get; set; } = null!;
}

public class TournamentMatch
{
    public int Id { get; set; }
    public int TournamentId { get; set; }

    [Required]
    [StringLength(50)]
    public string RoundName { get; set; } = string.Empty; // "Qualifying", "Round 1", "Quarter Finals", "Semi Finals", "Finals"

    public int MatchNumber { get; set; }

    public string? Player1Id { get; set; }
    public string? Player2Id { get; set; }
    public string? WinnerId { get; set; }

    public decimal? Player1Score { get; set; }
    public decimal? Player2Score { get; set; }

    [Required]
    [StringLength(50)]
    public string Status { get; set; } = "Scheduled"; // "Scheduled", "In Progress", "Completed", "Bye"

    public DateTime? ScheduledTime { get; set; }
    public DateTime? StartTime { get; set; }
    public DateTime? EndTime { get; set; }

    public int? LaneNumber { get; set; }

    [StringLength(1000)]
    public string? Notes { get; set; }

    // Navigation properties
    [ForeignKey("TournamentId")]
    public virtual Tournament Tournament { get; set; } = null!;

    [ForeignKey("Player1Id")]
    public virtual ApplicationUser? Player1 { get; set; }

    [ForeignKey("Player2Id")]
    public virtual ApplicationUser? Player2 { get; set; }

    [ForeignKey("WinnerId")]
    public virtual ApplicationUser? Winner { get; set; }
}