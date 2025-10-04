using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Text.Json;

namespace LeagueNiteAPI.Services;

/// <summary>
/// Service for notifying the Main API about user registration events.
/// </summary>
public class UserSyncNotificationService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<UserSyncNotificationService> _logger;
    private readonly string _mainApiUrl;

    public UserSyncNotificationService(
        HttpClient httpClient, 
        ILogger<UserSyncNotificationService> logger,
        IConfiguration configuration)
    {
        _httpClient = httpClient;
        _logger = logger;
        _mainApiUrl = configuration["MainApiUrl"] ?? "http://localhost:7003";
    }

    /// <summary>
    /// Notifies the Main API about a new user registration.
    /// </summary>
    public async Task<bool> NotifyUserRegisteredAsync(string userId, string email, string firstName, string lastName)
    {
        try
        {
            _logger.LogInformation($"🔄 Notifying Main API about new user registration: {email}");

            var userData = new
            {
                Id = userId,
                Email = email,
                FirstName = firstName,
                LastName = lastName,
                IsActive = true,
                EmailConfirmed = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            var json = JsonSerializer.Serialize(userData);
            var content = new StringContent(json, System.Text.Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync($"{_mainApiUrl}/api/usersync/register", content);

            if (response.IsSuccessStatusCode)
            {
                _logger.LogInformation($"✅ Successfully notified Main API about user: {email}");
                return true;
            }
            else
            {
                _logger.LogWarning($"⚠️ Main API notification failed for user {email}: {response.StatusCode}");
                return false;
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"❌ Failed to notify Main API about user {email}: {ex.Message}");
            return false;
        }
    }

    /// <summary>
    /// Triggers a full user sync on the Main API.
    /// </summary>
    public async Task<bool> TriggerUserSyncAsync()
    {
        try
        {
            _logger.LogInformation("🔄 Triggering full user sync on Main API");

            var response = await _httpClient.PostAsync($"{_mainApiUrl}/api/usersync/sync", null);

            if (response.IsSuccessStatusCode)
            {
                _logger.LogInformation("✅ Successfully triggered user sync on Main API");
                return true;
            }
            else
            {
                _logger.LogWarning($"⚠️ User sync trigger failed: {response.StatusCode}");
                return false;
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"❌ Failed to trigger user sync: {ex.Message}");
            return false;
        }
    }
}
