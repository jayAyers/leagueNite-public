using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.DTOs;
using System.Text.Json;

namespace LeagueNiteAPI.Services;

/// <summary>
/// Service for synchronizing users from Auth API to Main API database.
/// </summary>
public class UserSyncService
{
    private readonly LeagueNiteDbContext _context;
    private readonly ILogger<UserSyncService> _logger;
    private readonly HttpClient _httpClient;
    private readonly string _authApiUrl;

    public UserSyncService(
        LeagueNiteDbContext context, 
        ILogger<UserSyncService> logger, 
        HttpClient httpClient,
        IConfiguration configuration)
    {
        _context = context;
        _logger = logger;
        _httpClient = httpClient;
        _authApiUrl = configuration["AuthApiUrl"] ?? "http://localhost:5000";
    }

    /// <summary>
    /// Synchronizes users from Auth API to Main API database.
    /// </summary>
    public async Task<UserSyncResult> SyncUsersAsync()
    {
        try
        {
            _logger.LogInformation("🔄 Starting user synchronization from Auth API");

            // Fetch users from Auth API
            var authUsers = await FetchUsersFromAuthApiAsync();
            if (authUsers == null || !authUsers.Any())
            {
                _logger.LogWarning("⚠️ No users found in Auth API or failed to fetch");
                return new UserSyncResult { Success = false, Message = "No users found in Auth API" };
            }

            _logger.LogInformation($"📥 Fetched {authUsers.Count} users from Auth API");

            // Get existing users in Main API
            var existingUsers = await _context.Users.ToListAsync();
            var existingUserIds = existingUsers.Select(u => u.Id).ToHashSet();

            int newUsers = 0;
            int updatedUsers = 0;
            int errors = 0;

            foreach (var authUser in authUsers)
            {
                try
                {
                    var existingUser = existingUsers.FirstOrDefault(u => u.Id == authUser.Id);
                    
                    if (existingUser == null)
                    {
                        // Create new user
                        var newUser = new ApplicationUser
                        {
                            Id = authUser.Id,
                            Email = authUser.Email,
                            UserName = authUser.Email, // Use email as username
                            FirstName = authUser.FirstName,
                            LastName = authUser.LastName,
                            IsActive = authUser.IsActive,
                            EmailConfirmed = authUser.EmailConfirmed,
                            DateJoined = authUser.CreatedAt
                        };

                        _context.Users.Add(newUser);
                        newUsers++;
                        _logger.LogInformation($"➕ Added new user: {authUser.Email}");
                    }
                    else
                    {
                        // Update existing user
                        bool hasChanges = false;

                        if (existingUser.Email != authUser.Email)
                        {
                            existingUser.Email = authUser.Email;
                            existingUser.UserName = authUser.Email;
                            hasChanges = true;
                        }

                        if (existingUser.FirstName != authUser.FirstName)
                        {
                            existingUser.FirstName = authUser.FirstName;
                            hasChanges = true;
                        }

                        if (existingUser.LastName != authUser.LastName)
                        {
                            existingUser.LastName = authUser.LastName;
                            hasChanges = true;
                        }

                        if (existingUser.IsActive != authUser.IsActive)
                        {
                            existingUser.IsActive = authUser.IsActive;
                            hasChanges = true;
                        }

                        if (existingUser.EmailConfirmed != authUser.EmailConfirmed)
                        {
                            existingUser.EmailConfirmed = authUser.EmailConfirmed;
                            hasChanges = true;
                        }

                        if (hasChanges)
                        {
                            updatedUsers++;
                            _logger.LogInformation($"🔄 Updated user: {authUser.Email}");
                        }
                    }
                }
                catch (Exception ex)
                {
                    errors++;
                    _logger.LogError(ex, $"❌ Error processing user {authUser.Email}: {ex.Message}");
                }
            }

            // Save changes
            await _context.SaveChangesAsync();

            var result = new UserSyncResult
            {
                Success = true,
                Message = $"Sync completed successfully",
                NewUsers = newUsers,
                UpdatedUsers = updatedUsers,
                Errors = errors,
                TotalProcessed = authUsers.Count
            };

            _logger.LogInformation($"✅ User sync completed: {newUsers} new, {updatedUsers} updated, {errors} errors");
            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ User synchronization failed");
            return new UserSyncResult 
            { 
                Success = false, 
                Message = $"Sync failed: {ex.Message}" 
            };
        }
    }

    /// <summary>
    /// Fetches users from Auth API.
    /// </summary>
    private async Task<List<UserExportDto>?> FetchUsersFromAuthApiAsync()
    {
        try
        {
            _logger.LogInformation($"🌐 Fetching users from Auth API: {_authApiUrl}/api/users/export");

            var response = await _httpClient.GetAsync($"{_authApiUrl}/api/users/export");
            
            if (response.IsSuccessStatusCode)
            {
                var content = await response.Content.ReadAsStringAsync();
                var result = JsonSerializer.Deserialize<AuthApiResponse>(content, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                return result?.Users;
            }
            else
            {
                _logger.LogError($"❌ Auth API returned {response.StatusCode}: {response.ReasonPhrase}");
                return null;
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ Failed to fetch users from Auth API");
            return null;
        }
    }

    /// <summary>
    /// Gets the current user count in the Main API database.
    /// </summary>
    public async Task<int> GetUserCountAsync()
    {
        return await _context.Users.CountAsync();
    }

    /// <summary>
    /// Synchronizes a single user from Auth API registration notification.
    /// </summary>
    public async Task<UserSyncResult> SyncSingleUserAsync(UserRegistrationNotificationDto userData)
    {
        try
        {
            _logger.LogInformation($"🔄 Syncing single user: {userData.Email}");

            // Check if user already exists
            var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Id == userData.Id);
            
            if (existingUser != null)
            {
                _logger.LogInformation($"ℹ️ User {userData.Email} already exists in Main API database");
                return new UserSyncResult 
                { 
                    Success = true, 
                    Message = "User already exists",
                    NewUsers = 0,
                    UpdatedUsers = 0,
                    Errors = 0,
                    TotalProcessed = 1
                };
            }

            // Create new user
            var newUser = new ApplicationUser
            {
                Id = userData.Id,
                Email = userData.Email,
                UserName = userData.Email, // Use email as username
                FirstName = userData.FirstName,
                LastName = userData.LastName,
                IsActive = userData.IsActive,
                EmailConfirmed = userData.EmailConfirmed,
                DateJoined = userData.CreatedAt
            };

            _context.Users.Add(newUser);
            await _context.SaveChangesAsync();

            _logger.LogInformation($"✅ Successfully synced user: {userData.Email}");

            return new UserSyncResult
            {
                Success = true,
                Message = "User synced successfully",
                NewUsers = 1,
                UpdatedUsers = 0,
                Errors = 0,
                TotalProcessed = 1
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"❌ Failed to sync single user {userData.Email}");
            return new UserSyncResult 
            { 
                Success = false, 
                Message = $"Sync failed: {ex.Message}",
                NewUsers = 0,
                UpdatedUsers = 0,
                Errors = 1,
                TotalProcessed = 1
            };
        }
    }

    /// <summary>
    /// Gets current users in Main API database for debugging.
    /// </summary>
    public async Task<List<ApplicationUser>> GetCurrentUsersAsync()
    {
        return await _context.Users.ToListAsync();
    }
}

/// <summary>
/// Result of user synchronization operation.
/// </summary>
public class UserSyncResult
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public int NewUsers { get; set; }
    public int UpdatedUsers { get; set; }
    public int Errors { get; set; }
    public int TotalProcessed { get; set; }
}

/// <summary>
/// Response from Auth API export endpoint.
/// </summary>
public class AuthApiResponse
{
    public int TotalUsers { get; set; }
    public List<UserExportDto> Users { get; set; } = new();
    public DateTime ExportedAt { get; set; }
    public string Source { get; set; } = string.Empty;
}

/// <summary>
/// DTO for user registration notification from Auth API.
/// </summary>
public class UserRegistrationNotificationDto
{
    public string Id { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public bool EmailConfirmed { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
