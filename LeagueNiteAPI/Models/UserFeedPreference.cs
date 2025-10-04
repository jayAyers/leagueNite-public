using System.ComponentModel.DataAnnotations;

namespace LeagueNiteAPI.Models;

public class UserFeedPreference
{
    [Key]
    public int Id { get; set; }
    
    public string UserId { get; set; } = string.Empty;
    public int FeedId { get; set; }

    public bool IsEnabled { get; set; } = true;
    public bool NotificationsEnabled { get; set; } = false;

    public string NotificationTypes { get; set; } = string.Empty; // JSON array of NotificationType

    public int Priority { get; set; } = 5; // 1-10, affects ordering

    public string? CustomTags { get; set; } // JSON array of user's personal tags

    // Settings (stored as JSON)
    public string? Settings { get; set; }

    // Navigation properties
    public virtual ApplicationUser User { get; set; } = null!;
    public virtual Feed Feed { get; set; } = null!;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public enum NotificationType
{
    Push = 1,
    Email = 2,
    Sms = 3,
    InApp = 4
}