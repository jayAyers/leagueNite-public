using System.ComponentModel.DataAnnotations;

namespace LeagueNiteAPI.Models;

public class Sport
{
    public int Id { get; set; }

    [Required]
    [StringLength(50)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(10)]
    public string Code { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual ICollection<GameType> GameTypes { get; set; } = new List<GameType>();
    public virtual ICollection<Game> Games { get; set; } = new List<Game>();
    public virtual ICollection<SportStatistics> SportStatistics { get; set; } = new List<SportStatistics>();
}
