using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models;

public class UserLeague
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public int LeagueId { get; set; }

    [Required]
    [StringLength(50)]
    public string Role { get; set; } = "Member"; // "Member", "Captain", "Secretary", "Admin"

    public DateTime JoinedDate { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;

    public int? TeamId { get; set; }

    // Navigation properties
    [ForeignKey("UserId")]
    public virtual ApplicationUser User { get; set; } = null!;

    [ForeignKey("LeagueId")]
    public virtual League League { get; set; } = null!;

    [ForeignKey("TeamId")]
    public virtual Team? Team { get; set; }
}

public class Team
{
    public int Id { get; set; }

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    public int LeagueId { get; set; }

    [StringLength(50)]
    public string? Division { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("LeagueId")]
    public virtual League League { get; set; } = null!;

    public virtual ICollection<UserLeague> Members { get; set; } = new List<UserLeague>();
    public virtual ICollection<LeagueStanding> Standings { get; set; } = new List<LeagueStanding>();
}

public class LeagueStanding
{
    public int Id { get; set; }
    public int LeagueId { get; set; }
    public int? TeamId { get; set; }
    public string? UserId { get; set; }

    public int Position { get; set; }
    public int GamesPlayed { get; set; }
    public int Wins { get; set; }
    public int Losses { get; set; }
    public int Ties { get; set; }

    public decimal TotalPinfall { get; set; }
    public decimal Average { get; set; }
    public decimal? HandicapAverage { get; set; }

    public int HighGame { get; set; }
    public int HighSeries { get; set; }

    public int Points { get; set; }

    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("LeagueId")]
    public virtual League League { get; set; } = null!;

    [ForeignKey("TeamId")]
    public virtual Team? Team { get; set; }

    [ForeignKey("UserId")]
    public virtual ApplicationUser? User { get; set; }
}

public class SessionParticipant
{
    public int Id { get; set; }
    public int SessionId { get; set; }
    public string UserId { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string Role { get; set; } = "Player"; // "Player", "Scorekeeper", "Observer"

    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LeftAt { get; set; }

    public bool IsActive { get; set; } = true;

    // Navigation properties
    [ForeignKey("SessionId")]
    public virtual Session Session { get; set; } = null!;

    [ForeignKey("UserId")]
    public virtual ApplicationUser User { get; set; } = null!;
}

public class Equipment
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string Type { get; set; } = string.Empty; // "Ball", "Shoes", "Bag", "Accessories"

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(100)]
    public string? Brand { get; set; }

    [StringLength(1000)]
    public string? Specifications { get; set; } // JSON object

    public DateTime PurchaseDate { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal? PurchasePrice { get; set; }

    [StringLength(1000)]
    public string? Notes { get; set; }

    public bool IsActive { get; set; } = true;
    public bool IsFavorite { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("UserId")]
    public virtual ApplicationUser User { get; set; } = null!;
}

public class Statistics
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;

    [StringLength(50)]
    public string Period { get; set; } = "All Time"; // "All Time", "Current Season", "Last 30 Days", etc.

    public int TotalGames { get; set; }
    public decimal TotalPinfall { get; set; }
    public decimal Average { get; set; }

    public int HighGame { get; set; }
    public int HighSeries { get; set; }

    public int TotalStrikes { get; set; }
    public int TotalSpares { get; set; }
    public int TotalSplits { get; set; }

    public decimal StrikePercentage { get; set; }
    public decimal SparePercentage { get; set; }
    public decimal FirstBallAverage { get; set; }

    public int Games200Plus { get; set; }
    public int Games250Plus { get; set; }
    public int Games300 { get; set; }

    public DateTime LastCalculated { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("UserId")]
    public virtual ApplicationUser User { get; set; } = null!;
}