namespace LeagueNiteAPI.DTOs;

public class UserPreferencesDto
{
    public bool ShowPrompt { get; set; } = true;
    public bool AudioFeedback { get; set; } = true;
    public bool ContinuousListening { get; set; } = true;
    public bool CrossDeviceSyncEnabled { get; set; } = true;
    public int IdleTimeoutMs { get; set; } = 60000;
    public bool AutoTakeControlOnSync { get; set; } = false;
}

public class UserExportDto
{
    public string Id { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public bool IsActive { get; set; }
    public bool EmailConfirmed { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}


