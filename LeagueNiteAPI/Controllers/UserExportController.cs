using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.DTOs;
using Microsoft.EntityFrameworkCore;

namespace LeagueNiteAPI.Controllers;

/// <summary>
/// Handles user export operations for service-to-service synchronization.
/// </summary>
[ApiController]
[Route("api/users")]
[AllowAnonymous] // Allow anonymous access for service-to-service sync
public class UserExportController : ControllerBase
{
    private readonly AuthDbContext _db;

    /// <summary>
    /// Initializes a new instance of the UserExportController.
    /// </summary>
    /// <param name="db">The database context for user data operations.</param>
    public UserExportController(AuthDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Exports all users for synchronization with other services.
    /// This endpoint is used by the Main API to sync user data.
    /// </summary>
    /// <returns>List of all users with essential data for synchronization.</returns>
    [HttpGet("export")]
    [AllowAnonymous] // Allow anonymous access for service-to-service sync
    public async Task<IActionResult> ExportUsers()
    {
        try
        {
            var users = await _db.Users
                .Select(u => new UserExportDto
                {
                    Id = u.Id,
                    Email = u.Email ?? string.Empty,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    IsActive = u.IsActive,
                    EmailConfirmed = u.EmailConfirmed,
                    CreatedAt = u.DateJoined,
                    UpdatedAt = u.DateJoined // Use DateJoined as UpdatedAt since we don't have UpdatedAt
                })
                .ToListAsync();

            return Ok(new { 
                totalUsers = users.Count,
                users = users,
                exportedAt = DateTime.UtcNow,
                source = "Auth API"
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
