using System.ComponentModel.DataAnnotations;

namespace LeagueNiteAPI.Models;

public class League
{
    public int Id { get; set; }

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? Description { get; set; }

    [Required]
    [StringLength(50)]
    public string Season { get; set; } = string.Empty; // "Fall 2024", "Spring 2025"

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    [Required]
    public DayOfWeek BowlingDay { get; set; }

    [Required]
    public TimeSpan BowlingTime { get; set; }

    [Required]
    [StringLength(100)]
    public string Format { get; set; } = string.Empty; // "Scratch", "Handicap", "Mixed"

    public int NumberOfWeeks { get; set; }
    public int GamesPerWeek { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsPublic { get; set; } = true;
    
    [StringLength(200)]
    public string? VenueLocation { get; set; }

    public int MaxTeams { get; set; }
    public decimal EntryFee { get; set; }
    public decimal PrizePool { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual ICollection<UserLeague> UserLeagues { get; set; } = new List<UserLeague>();
    public virtual ICollection<Session> Sessions { get; set; } = new List<Session>();
    public virtual ICollection<Team> Teams { get; set; } = new List<Team>();
    public virtual ICollection<LeagueStanding> Standings { get; set; } = new List<LeagueStanding>();
    public virtual ICollection<Tournament> Tournaments { get; set; } = new List<Tournament>();
}