using Microsoft.AspNetCore.Mvc;

namespace VoiceUIService.Controllers;

[ApiController]
[Route("[controller]")]
public class HealthController : ControllerBase
{
    private readonly ILogger<HealthController> _logger;

    public HealthController(ILogger<HealthController> logger)
    {
        _logger = logger;
    }

    [HttpGet]
    public IActionResult Get()
    {
        _logger.LogInformation("Health check requested");
        
        return Ok(new
        {
            status = "healthy",
            service = "VoiceUIService 1.1",
            version = "1.1.0",
            timestamp = DateTime.UtcNow,
            uptime = Environment.TickCount64
        });
    }
}
