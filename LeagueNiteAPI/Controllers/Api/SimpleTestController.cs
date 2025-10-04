using Microsoft.AspNetCore.Mvc;

namespace LeagueNiteAPI.Controllers.Api;

/// <summary>
/// Provides simple test endpoints for API connectivity and functionality verification.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class SimpleTestController : ControllerBase
{
    /// <summary>
    /// Responds with a simple pong message to verify API connectivity.
    /// </summary>
    /// <returns>Pong response with timestamp and status.</returns>
    [HttpGet("ping")]
    public IActionResult Ping()
    {
        return Ok(new { message = "pong", timestamp = DateTime.UtcNow, status = "success" });
    }
    
    /// <summary>
    /// Provides a basic health check response.
    /// </summary>
    /// <returns>Health status with timestamp.</returns>
    [HttpGet("health")]
    public IActionResult Health()
    {
        return Ok(new { status = "healthy", timestamp = DateTime.UtcNow });
    }
    
    /// <summary>
    /// Echoes back the provided message for testing purposes.
    /// </summary>
    /// <param name="message">The message to echo back.</param>
    /// <returns>Echo response with the original message and timestamp.</returns>
    [HttpGet("echo/{message}")]
    public IActionResult Echo(string message)
    {
        return Ok(new { echo = message, timestamp = DateTime.UtcNow });
    }
}
