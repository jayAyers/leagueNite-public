using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using LeagueNiteAPI.Services;
using LeagueNiteAPI.Data;
using Microsoft.EntityFrameworkCore;

namespace LeagueNiteAPI.Controllers;

/// <summary>
/// Controller for managing user synchronization between Auth API and Main API.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize] // Require authentication for sync operations
public class UserSyncController : ControllerBase
{
    private readonly UserSyncService _userSyncService;
    private readonly LeagueNiteDbContext _context;
    private readonly ILogger<UserSyncController> _logger;

    public UserSyncController(UserSyncService userSyncService, LeagueNiteDbContext context, ILogger<UserSyncController> logger)
    {
        _userSyncService = userSyncService;
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Synchronizes all users from Auth API to Main API.
    /// </summary>
    [HttpPost("sync")]
    public async Task<ActionResult<UserSyncResult>> SyncUsers()
    {
        try
        {
            _logger.LogInformation("🔄 Full user sync requested");
            var result = await _userSyncService.SyncUsersAsync();
            
            if (result.Success)
            {
                return Ok(result);
            }
            else
            {
                return BadRequest(result);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ User sync failed");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /// <summary>
    /// Gets the current sync status.
    /// </summary>
    [HttpGet("status")]
    public async Task<ActionResult> GetSyncStatus()
    {
        try
        {
            var userCount = await _context.Users.CountAsync();
            return Ok(new { 
                message = "User sync status",
                userCount = userCount,
                lastChecked = DateTime.UtcNow,
                source = "Main API Database"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ Failed to get sync status");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /// <summary>
    /// Test endpoint to check if user sync is working (no auth required).
    /// </summary>
    [HttpGet("test")]
    [AllowAnonymous]
    public ActionResult TestSync()
    {
        return Ok(new { 
            message = "User sync service is running",
            timestamp = DateTime.UtcNow,
            service = "Main API User Sync"
        });
    }

    /// <summary>
    /// Debug endpoint to trigger full user sync (no auth required).
    /// </summary>
    [HttpPost("debug/sync")]
    [AllowAnonymous]
    public async Task<ActionResult<UserSyncResult>> DebugSyncUsers()
    {
        try
        {
            _logger.LogInformation("🔄 Debug: Full user sync requested");
            var result = await _userSyncService.SyncUsersAsync();
            
            if (result.Success)
            {
                return Ok(result);
            }
            else
            {
                return BadRequest(result);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ Debug sync failed");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /// <summary>
    /// Manual sync endpoint to fix user IDs for Friends functionality (no auth required).
    /// This is a workaround to get Friends working immediately.
    /// </summary>
    [HttpPost("manual/fix-users")]
    [AllowAnonymous]
    public async Task<ActionResult> ManualFixUsers()
    {
        try
        {
            _logger.LogInformation("🔧 Manual user fix requested - cleaning up duplicates and invalid users");

            // Remove users with invalid IDs (test-id, homer-id, etc.)
            var allUsers = await _context.Users.ToListAsync();
            var invalidUsers = allUsers.Where(u => u.Id == "test-id" || u.Id == "homer-id" || 
                           u.Id.Length < 10 || !Guid.TryParse(u.Id, out _)).ToList();
            
            if (invalidUsers.Any())
            {
                _context.Users.RemoveRange(invalidUsers);
                await _context.SaveChangesAsync();
                _logger.LogInformation($"🗑️ Removed {invalidUsers.Count} invalid users");
            }
            
            // Remove duplicate users (keep the one with valid GUID)
            var duplicateEmails = await _context.Users
                .GroupBy(u => u.Email)
                .Where(g => g.Count() > 1)
                .Select(g => g.Key)
                .ToListAsync();
            
            int removedDuplicates = 0;
            foreach (var email in duplicateEmails)
            {
                var duplicates = await _context.Users
                    .Where(u => u.Email == email)
                    .OrderBy(u => u.Id.Length) // Keep the one with proper GUID length
                    .ToListAsync();
                
                if (duplicates.Count > 1)
                {
                    // Keep the first one (should be the valid GUID), remove the rest
                    var toRemove = duplicates.Skip(1);
                    _context.Users.RemoveRange(toRemove);
                    removedDuplicates += toRemove.Count();
                    _logger.LogInformation($"🗑️ Removed {toRemove.Count()} duplicates for {email}");
                }
            }
            
            await _context.SaveChangesAsync();
            
            var remainingUsers = await _context.Users.CountAsync();
            
            return Ok(new { 
                message = $"Manual fix completed. Remaining users: {remainingUsers}",
                removedInvalid = invalidUsers.Count,
                removedDuplicates = removedDuplicates,
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ Manual fix failed");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /// <summary>
    /// Debug endpoint to check current users in Main API database (no auth required).
    /// </summary>
    [HttpGet("debug/users")]
    [AllowAnonymous]
    public async Task<ActionResult> DebugUsers()
    {
        try
        {
            var users = await _userSyncService.GetCurrentUsersAsync();
            return Ok(new { 
                message = "Current users in Main API",
                count = users.Count,
                users = users.Select(u => new { u.Id, u.Email, u.FirstName, u.LastName, u.DateJoined })
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /// <summary>
    /// Receives user registration notification from Auth API.
    /// </summary>
    [HttpPost("register")]
    [AllowAnonymous] // Allow Auth API to call this without authentication
    public async Task<ActionResult> RegisterUser([FromBody] UserRegistrationNotificationDto userData)
    {
        try
        {
            _logger.LogInformation($"🔄 Processing user registration notification: {userData.Email}");
            
            var result = await _userSyncService.SyncSingleUserAsync(userData);
            
            if (result.Success)
            {
                return Ok(new { message = "User registered successfully", userId = userData.Id });
            }
            else
            {
                return BadRequest(new { message = result.Message });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ User registration notification failed");
            return StatusCode(500, new { error = ex.Message });
        }
    }
}