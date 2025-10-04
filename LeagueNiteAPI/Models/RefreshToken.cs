using System.ComponentModel.DataAnnotations;

namespace LeagueNiteAPI.Models;

public class RefreshToken
{
    [Key]
    public int Id { get; set; }
    
    [Required]
    public string Token { get; set; } = string.Empty;
    
    [Required]
    public string UserId { get; set; } = string.Empty;
    
    public DateTime Expires { get; set; }

    public bool IsExpired => DateTime.UtcNow >= Expires;

    // Removed IsActive - not in database
    // public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Removed optional columns that don't exist in database
    // public DateTime? RevokedAt { get; set; }
    // public string? ReplacedByToken { get; set; }
    // public string? ReasonRevoked { get; set; }
    // public bool IsRevoked => RevokedAt != null;
    
    // Navigation property
    public virtual ApplicationUser User { get; set; } = null!;
}