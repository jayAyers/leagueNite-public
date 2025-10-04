using System.ComponentModel.DataAnnotations;

namespace LeagueNiteAPI.Models;

public class Feed
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Description { get; set; }

    [Required]
    [MaxLength(500)]
    public string RssUrl { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? WebsiteUrl { get; set; }

    [Required]
    public FeedCategory Category { get; set; }

    public string Tags { get; set; } = string.Empty; // JSON array of tags

    [MaxLength(500)]
    public string? LogoUrl { get; set; }

    public bool IsActive { get; set; } = true;

    public bool IsApproved { get; set; } = false;

    public ApprovalStatus ApprovalStatus { get; set; } = ApprovalStatus.Pending;

    public string? SubmittedBy { get; set; } // User ID

    public DateTime? SubmittedDate { get; set; }

    public string? ApprovedBy { get; set; } // User ID

    public DateTime? ApprovedDate { get; set; }

    public DateTime? LastFetchDate { get; set; }

    public FeedStatus FetchStatus { get; set; } = FeedStatus.Active;

    public int FetchErrorCount { get; set; } = 0;

    public double? AverageArticlesPerDay { get; set; }

    // Navigation properties
    public virtual ICollection<Article> Articles { get; set; } = new List<Article>();
    public virtual ICollection<UserFeedPreference> UserPreferences { get; set; } = new List<UserFeedPreference>();

    // Metadata (stored as JSON)
    public string? Metadata { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public enum FeedCategory
{
    Professional = 1,     // PBA, PWBA
    League = 2,           // USBC, UBA
    International = 3,    // UK, European
    College = 4,          // NCAA
    Coaching = 5,         // Training, technique
    Equipment = 6,        // Ball reviews, gear
    Community = 7,        // Forums, user content
    Media = 8             // Podcasts, YouTube
}

public enum FeedStatus
{
    Active = 1,
    Inactive = 2,
    Error = 3,
    RateLimited = 4,
    Unauthorized = 5
}

public enum ApprovalStatus
{
    Pending = 1,
    Approved = 2,
    Rejected = 3
}