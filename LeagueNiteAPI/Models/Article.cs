using System.ComponentModel.DataAnnotations;

namespace LeagueNiteAPI.Models;

public class Article
{
    public int Id { get; set; }

    public int FeedId { get; set; }

    [Required]
    [MaxLength(200)]
    public string Guid { get; set; } = string.Empty; // Unique identifier from RSS

    [Required]
    [MaxLength(500)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(500)]
    public string Link { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string? Content { get; set; } // Full content if available

    [MaxLength(200)]
    public string? Author { get; set; }

    public DateTime PublishDate { get; set; }

    public DateTime FetchedDate { get; set; } = DateTime.UtcNow;

    [MaxLength(500)]
    public string? ImageUrl { get; set; }

    [MaxLength(500)]
    public string? ThumbnailUrl { get; set; }

    public string Categories { get; set; } = string.Empty; // JSON array of categories

    public string Tags { get; set; } = string.Empty; // JSON array of tags

    // Engagement metrics
    public int Views { get; set; } = 0;
    public int Saves { get; set; } = 0;
    public int Shares { get; set; } = 0;
    public int Clicks { get; set; } = 0;

    // Metadata (stored as JSON)
    public string? Metadata { get; set; }

    // Navigation properties
    public virtual Feed Feed { get; set; } = null!;
    public virtual ICollection<UserArticleInteraction> UserInteractions { get; set; } = new List<UserArticleInteraction>();

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class UserArticleInteraction
{
    [Key]
    public int Id { get; set; }
    
    public string UserId { get; set; } = string.Empty;
    public int ArticleId { get; set; }
    public InteractionType InteractionType { get; set; }
    public DateTime InteractionDate { get; set; } = DateTime.UtcNow;
    public string? Metadata { get; set; } // JSON for additional data like view duration

    // Navigation properties
    public virtual ApplicationUser User { get; set; } = null!;
    public virtual Article Article { get; set; } = null!;
}

public enum InteractionType
{
    View = 1,
    Save = 2,
    Share = 3,
    Click = 4
}