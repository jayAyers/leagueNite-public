using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using LeagueNiteAPI.Services;
using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OilPatternController : ControllerBase
{
    private readonly IOilPatternService _oilPatternService;

    public OilPatternController(IOilPatternService oilPatternService)
    {
        _oilPatternService = oilPatternService;
    }

    /// <summary>
    /// Get public oil patterns with optional filtering and pagination
    /// </summary>
    [HttpGet("public")]
    public async Task<IActionResult> GetPublicPatterns(
        [FromQuery] string? type = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        if (page < 1 || pageSize < 1 || pageSize > 100)
        {
            return BadRequest("Invalid pagination parameters");
        }

        try
        {
            var result = await _oilPatternService.GetPublicPatternsAsync(type, page, pageSize);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Get user's oil patterns
    /// </summary>
    [HttpGet("user")]
    [Authorize]
    public async Task<IActionResult> GetUserPatterns()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        try
        {
            var result = await _oilPatternService.GetUserPatternsAsync(userId);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Get oil pattern by ID
    /// </summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetPatternById(int id)
    {
        try
        {
            var result = await _oilPatternService.GetPatternByIdAsync(id);
            
            if (result == null)
            {
                return NotFound(new { error = "Oil pattern not found" });
            }

            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Create a new oil pattern
    /// </summary>
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreatePattern([FromBody] CreateOilPatternDto createPatternDto)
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

        try
        {
            var result = await _oilPatternService.CreatePatternAsync(createPatternDto, userId);

            return CreatedAtAction(
                nameof(GetPatternById),
                new { id = result.Id },
                result
            );
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Update an oil pattern
    /// </summary>
    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<IActionResult> UpdatePattern(int id, [FromBody] UpdateOilPatternDto updatePatternDto)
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

        try
        {
            var (success, message, pattern) = await _oilPatternService.UpdatePatternAsync(id, updatePatternDto, userId);
            
            if (!success)
            {
                if (message.Contains("not found"))
                {
                    return NotFound(new { error = message });
                }
                return BadRequest(new { error = message });
            }

            return Ok(new
            {
                message,
                pattern
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Delete an oil pattern
    /// </summary>
    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> DeletePattern(int id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        try
        {
            var (success, message) = await _oilPatternService.DeletePatternAsync(id, userId);
            
            if (!success)
            {
                if (message.Contains("not found"))
                {
                    return NotFound(new { error = message });
                }
                return BadRequest(new { error = message });
            }

            return Ok(new { message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Get oil pattern statistics
    /// </summary>
    [HttpGet("{id:int}/statistics")]
    public async Task<IActionResult> GetPatternStatistics(int id)
    {
        try
        {
            var result = await _oilPatternService.GetPatternStatisticsAsync(id);
            
            // Check if result contains an error
            var resultType = result.GetType();
            var errorProperty = resultType.GetProperty("error");
            if (errorProperty != null && errorProperty.GetValue(result) != null)
            {
                return NotFound(result);
            }

            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Get pattern types for filtering
    /// </summary>
    [HttpGet("types")]
    public IActionResult GetPatternTypes()
    {
        var types = new[]
        {
            "House Shot",
            "Sport",
            "Challenge",
            "Custom"
        };

        return Ok(new { types });
    }

    /// <summary>
    /// Get difficulty levels
    /// </summary>
    [HttpGet("difficulties")]
    public IActionResult GetDifficultyLevels()
    {
        var difficulties = new[]
        {
            "Easy",
            "Medium", 
            "Hard",
            "Expert"
        };

        return Ok(new { difficulties });
    }
}