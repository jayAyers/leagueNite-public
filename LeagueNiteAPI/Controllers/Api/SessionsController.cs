using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using LeagueNiteAPI.Services;
using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Controllers.Api;

/// <summary>
/// Handles session management operations for authenticated users.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SessionsController : ControllerBase
{
    private readonly ISessionService _sessionService;

    /// <summary>
    /// Initializes a new instance of the SessionsController.
    /// </summary>
    /// <param name="sessionService">The session service for managing session operations.</param>
    public SessionsController(ISessionService sessionService)
    {
        _sessionService = sessionService;
    }

    /// <summary>
    /// Retrieves paginated sessions for the authenticated user.
    /// </summary>
    /// <param name="status">Optional status filter for sessions.</param>
    /// <param name="page">Page number for pagination (default: 1).</param>
    /// <param name="pageSize">Number of sessions per page (default: 10).</param>
    /// <returns>Paginated list of user sessions.</returns>
    [HttpGet]
    public async Task<IActionResult> GetUserSessions([FromQuery] string? status = null, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var sessions = await _sessionService.GetUserSessionsAsync(userId, status, page, pageSize);
        return Ok(sessions);
    }

    /// <summary>
    /// Retrieves a specific session by ID for the authenticated user.
    /// </summary>
    /// <param name="id">The unique identifier of the session.</param>
    /// <returns>The session details if found and owned by the user.</returns>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetSession(int id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var session = await _sessionService.GetSessionByIdAsync(id, userId);
        if (session == null)
        {
            return NotFound(new { message = "Session not found" });
        }

        return Ok(session);
    }

    /// <summary>
    /// Creates a new session for the authenticated user.
    /// </summary>
    /// <param name="createSessionDto">The session creation data.</param>
    /// <returns>The created session details.</returns>
    [HttpPost]
    public async Task<IActionResult> CreateSession([FromBody] CreateSessionDto createSessionDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var session = await _sessionService.CreateSessionAsync(createSessionDto, userId);
        return CreatedAtAction(nameof(GetSession), new { id = session.Id }, session);
    }

    /// <summary>
    /// Updates an existing session for the authenticated user.
    /// </summary>
    /// <param name="id">The unique identifier of the session to update.</param>
    /// <param name="updateSessionDto">The updated session data.</param>
    /// <returns>The updated session details and status message.</returns>
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateSession(int id, [FromBody] UpdateSessionDto updateSessionDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var (success, message, session) = await _sessionService.UpdateSessionAsync(id, updateSessionDto, userId);
        if (!success)
        {
            return BadRequest(new { message });
        }

        return Ok(new { session, message });
    }

    /// <summary>
    /// Starts a session for the authenticated user.
    /// </summary>
    /// <param name="id">The unique identifier of the session to start.</param>
    /// <returns>The started session details and status message.</returns>
    [HttpPost("{id}/start")]
    public async Task<IActionResult> StartSession(int id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var (success, message, session) = await _sessionService.StartSessionAsync(id, userId);
        if (!success)
        {
            return BadRequest(new { message });
        }

        return Ok(new { session, message });
    }

    /// <summary>
    /// Ends a session for the authenticated user.
    /// </summary>
    /// <param name="id">The unique identifier of the session to end.</param>
    /// <returns>The ended session details and status message.</returns>
    [HttpPost("{id}/end")]
    public async Task<IActionResult> EndSession(int id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var (success, message, session) = await _sessionService.EndSessionAsync(id, userId);
        if (!success)
        {
            return BadRequest(new { message });
        }

        return Ok(new { session, message });
    }

    /// <summary>
    /// Deletes a session for the authenticated user.
    /// </summary>
    /// <param name="id">The unique identifier of the session to delete.</param>
    /// <returns>Confirmation message of session deletion.</returns>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteSession(int id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var (success, message) = await _sessionService.DeleteSessionAsync(id, userId);
        if (!success)
        {
            return BadRequest(new { message });
        }

        return Ok(new { message });
    }

    /// <summary>
    /// Retrieves dashboard data including session statistics for the authenticated user.
    /// </summary>
    /// <returns>User dashboard data with session metrics.</returns>
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboardData()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var dashboardData = await _sessionService.GetUserDashboardDataAsync(userId);
        return Ok(dashboardData);
    }
}