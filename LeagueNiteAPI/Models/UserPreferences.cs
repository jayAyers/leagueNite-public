using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models;

public class UserPreferences
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(450)]
    public string UserId { get; set; } = string.Empty;

    public bool ShowPrompt { get; set; } = true;
    public bool AudioFeedback { get; set; } = true;
    public bool ContinuousListening { get; set; } = true;
    public bool CrossDeviceSyncEnabled { get; set; } = true;
    public int IdleTimeoutMs { get; set; } = 60000;
    public bool AutoTakeControlOnSync { get; set; } = false;
}


