using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.DTOs;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace LeagueNiteAPI.Controllers.Api;

/// <summary>
/// Handles user-specific operations for authenticated users, including user preferences management.
/// </summary>
[ApiController]
[Route("api/users/me")]
[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
public class UsersController : ControllerBase
{
    private readonly LeagueNiteDbContext _db;

    /// <summary>
    /// Initializes a new instance of the UsersController.
    /// </summary>
    /// <param name="db">The database context for user data operations.</param>
    public UsersController(LeagueNiteDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Retrieves the authenticated user's preferences.
    /// </summary>
    /// <returns>User preferences or default values if none exist.</returns>
    [HttpGet("preferences")]
    public async Task<IActionResult> GetPreferences()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var prefs = await _db.UserPreferences.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == userId);
        if (prefs == null)
        {
            // Return defaults
            return Ok(new UserPreferencesDto());
        }

        return Ok(new UserPreferencesDto
        {
            ShowPrompt = prefs.ShowPrompt,
            AudioFeedback = prefs.AudioFeedback,
            ContinuousListening = prefs.ContinuousListening,
            CrossDeviceSyncEnabled = prefs.CrossDeviceSyncEnabled,
            IdleTimeoutMs = prefs.IdleTimeoutMs,
            AutoTakeControlOnSync = prefs.AutoTakeControlOnSync
        });
    }

    /// <summary>
    /// Updates the authenticated user's preferences.
    /// </summary>
    /// <param name="dto">The updated user preferences data.</param>
    /// <returns>No content on successful update.</returns>
    [HttpPut("preferences")]
    public async Task<IActionResult> UpdatePreferences([FromBody] UserPreferencesDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var prefs = await _db.UserPreferences.FirstOrDefaultAsync(p => p.UserId == userId);
        if (prefs == null)
        {
            prefs = new UserPreferences { UserId = userId };
            _db.UserPreferences.Add(prefs);
        }

        prefs.ShowPrompt = dto.ShowPrompt;
        prefs.AudioFeedback = dto.AudioFeedback;
        prefs.ContinuousListening = dto.ContinuousListening;
        prefs.CrossDeviceSyncEnabled = dto.CrossDeviceSyncEnabled;
        prefs.IdleTimeoutMs = dto.IdleTimeoutMs;
        prefs.AutoTakeControlOnSync = dto.AutoTakeControlOnSync;

        await _db.SaveChangesAsync();
        return NoContent();
    }

}


