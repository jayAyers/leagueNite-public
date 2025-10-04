using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;

namespace LeagueNiteAPI.Controllers.Api;

/// <summary>
/// Provides health check endpoints for the API service.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly LeagueNiteDbContext _context;

    /// <summary>
    /// Initializes a new instance of the HealthController.
    /// </summary>
    /// <param name="context">The database context for health checks.</param>
    public HealthController(LeagueNiteDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Performs a health check of the API and database connectivity.
    /// </summary>
    /// <returns>Health status information including database connectivity and timestamp.</returns>
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        try
        {
            // Test database connection
            var canConnect = await _context.Database.CanConnectAsync();
            
            return Ok(new
            {
                status = "healthy",
                timestamp = DateTime.UtcNow,
                database = canConnect ? "connected" : "disconnected",
                version = "1.0.0"
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new
            {
                status = "unhealthy",
                timestamp = DateTime.UtcNow,
                error = ex.Message
            });
        }
    }
}