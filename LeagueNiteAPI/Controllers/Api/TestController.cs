using Microsoft.AspNetCore.Mvc;

namespace LeagueNiteAPI.Controllers.Api;

/// <summary>
/// Provides basic test endpoints for API functionality verification.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TestController : ControllerBase
{
    /// <summary>
    /// Responds with a pong message to test API connectivity.
    /// </summary>
    /// <returns>Pong response with timestamp.</returns>
    [HttpGet("ping")]
    public IActionResult Ping()
    {
        return Ok(new { message = "pong", timestamp = DateTime.UtcNow });
    }
    
    /// <summary>
    /// Provides a health check response.
    /// </summary>
    /// <returns>Health status with timestamp.</returns>
    [HttpGet("health")]
    public IActionResult Health()
    {
        return Ok(new { status = "healthy", timestamp = DateTime.UtcNow });
    }
}
