using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;
using LeagueNiteAPI.Models.Enums;

namespace LeagueNiteAPI.Models;

public class ApplicationUser : IdentityUser
{
    [Required]
    [StringLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string LastName { get; set; } = string.Empty;

    [StringLength(255)]
    public string? ProfileImageUrl { get; set; }

    public DateTime DateJoined { get; set; } = DateTime.UtcNow;

    public bool IsActive { get; set; } = true;

    // Bowling specific properties
    public decimal? AverageScore { get; set; } = null; // Explicitly nullable
    public int? HandicapScore { get; set; } = null;
    public string? PreferredHand { get; set; } // "Right", "Left"
    public string? BowlingStyle { get; set; } // "Straight", "Hook", "Spinner"

    // Rating System Properties
    public int CurrentRating { get; set; } = 1200; // ELO rating
    public int HighestRating { get; set; } = 1200;
    public int TotalMatches { get; set; } = 0;
    public int Wins { get; set; } = 0;
    public int Losses { get; set; } = 0;
    public int CurrentStreak { get; set; } = 0;
    public int LongestStreak { get; set; } = 0;
    public int BiggestUpset { get; set; } = 0; // Rating difference in biggest upset win
    public DateTime? LastMatchDate { get; set; }

    public string FullName => $"{FirstName} {LastName}";
    
    // Password Reset Properties
    public string? ResetToken { get; set; }
    public DateTime? ResetTokenExpiry { get; set; }
    
    // Authorization
    public UserRole Role { get; set; } = UserRole.Player;
    
    // Authorization Helper Properties
    public bool IsAdmin => Role == UserRole.Admin;
    public bool IsOrganizer => Role >= UserRole.Organizer;
    
    // Rating System Helper Properties
    public double WinRate => TotalMatches > 0 ? (double)Wins / TotalMatches : 0;
    public string CurrentTier => GetTier(CurrentRating);
    
    private string GetTier(int rating)
    {
        return rating switch
        {
            < 1000 => "Bronze",
            < 1400 => "Silver", 
            < 1800 => "Gold",
            < 2200 => "Platinum",
            < 2600 => "Diamond",
            _ => "Master"
        };
    }
    
    // Navigation properties
    public virtual ICollection<Game> Games { get; set; } = new List<Game>();
    public virtual ICollection<EventGame> EventGames { get; set; } = new List<EventGame>();
    public virtual ICollection<SeriesTotal> SeriesTotals { get; set; } = new List<SeriesTotal>();
    // Temporarily commented out to resolve migration generation issues
    // public virtual ICollection<BracketMatch> Player1Matches { get; set; } = new List<BracketMatch>();
    // public virtual ICollection<BracketMatch> Player2Matches { get; set; } = new List<BracketMatch>();
    // public virtual ICollection<BracketMatch> WonMatches { get; set; } = new List<BracketMatch>();
    public virtual UsbcProfile? UsbcProfile { get; set; }
    public virtual ICollection<Event> CreatedEvents { get; set; } = new List<Event>();
    public virtual ICollection<EventRegistration> EventRegistrations { get; set; } = new List<EventRegistration>();
}