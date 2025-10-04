using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using LeagueNiteAPI.Services;

namespace LeagueNiteAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class StatisticsController : ControllerBase
{
    private readonly IStatisticsService _statisticsService;

    public StatisticsController(IStatisticsService statisticsService)
    {
        _statisticsService = statisticsService;
    }

    /// <summary>
    /// Get user statistics for a specific period
    /// </summary>
    [HttpGet("user")]
    public async Task<IActionResult> GetUserStatistics([FromQuery] string period = "month")
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var validPeriods = new[] { "week", "month", "quarter", "year", "all" };
        if (!validPeriods.Contains(period.ToLower()))
        {
            return BadRequest(new { error = "Invalid period. Valid values are: week, month, quarter, year, all" });
        }

        try
        {
            var result = await _statisticsService.GetUserStatisticsAsync(userId, period);
            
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
    /// Get user statistics for a specific user (admin or for public profiles)
    /// </summary>
    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetUserStatisticsById(string userId, [FromQuery] string period = "month")
    {
        var requestingUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(requestingUserId))
        {
            return Unauthorized();
        }

        // For now, allow any authenticated user to view others' stats
        // In production, you might want to add privacy controls

        var validPeriods = new[] { "week", "month", "quarter", "year", "all" };
        if (!validPeriods.Contains(period.ToLower()))
        {
            return BadRequest(new { error = "Invalid period. Valid values are: week, month, quarter, year, all" });
        }

        try
        {
            var result = await _statisticsService.GetUserStatisticsAsync(userId, period);
            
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
    /// Calculate and update user's current average
    /// </summary>
    [HttpPost("user/calculate-average")]
    public async Task<IActionResult> CalculateUserAverage()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        try
        {
            var result = await _statisticsService.CalculateUserAverageAsync(userId);
            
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
    /// Get user performance trends over a specified number of days
    /// </summary>
    [HttpGet("user/trends")]
    public async Task<IActionResult> GetUserPerformanceTrends([FromQuery] int days = 30)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        if (days < 1 || days > 365)
        {
            return BadRequest(new { error = "Days must be between 1 and 365" });
        }

        try
        {
            var result = await _statisticsService.GetUserPerformanceTrendsAsync(userId, days);
            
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
    /// Get leaderboard for various statistics
    /// </summary>
    [HttpGet("leaderboard")]
    [AllowAnonymous] // Allow public access to leaderboards
    public async Task<IActionResult> GetLeaderboard(
        [FromQuery] string type = "average",
        [FromQuery] int limit = 10)
    {
        var validTypes = new[] { "average", "highgame", "highseries", "strikes", "improvement" };
        if (!validTypes.Contains(type.ToLower()))
        {
            return BadRequest(new { 
                error = "Invalid leaderboard type", 
                validTypes = validTypes 
            });
        }

        if (limit < 1 || limit > 100)
        {
            return BadRequest(new { error = "Limit must be between 1 and 100" });
        }

        try
        {
            var result = await _statisticsService.GetLeaderboardAsync(type, limit);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Recalculate all statistics for the current user
    /// </summary>
    [HttpPost("user/recalculate")]
    public async Task<IActionResult> RecalculateStatistics()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        try
        {
            var (success, message) = await _statisticsService.RecalculateStatisticsAsync(userId);
            
            if (!success)
            {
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
    /// Get available statistic periods
    /// </summary>
    [HttpGet("periods")]
    [AllowAnonymous]
    public IActionResult GetAvailablePeriods()
    {
        var periods = new[]
        {
            new { value = "week", label = "Last Week", description = "Statistics for the past 7 days" },
            new { value = "month", label = "Last Month", description = "Statistics for the past 30 days" },
            new { value = "quarter", label = "Last Quarter", description = "Statistics for the past 90 days" },
            new { value = "year", label = "Last Year", description = "Statistics for the past 365 days" },
            new { value = "all", label = "All Time", description = "Statistics for all completed games" }
        };

        return Ok(new { periods });
    }

    /// <summary>
    /// Get available leaderboard types
    /// </summary>
    [HttpGet("leaderboard/types")]
    [AllowAnonymous]
    public IActionResult GetLeaderboardTypes()
    {
        var types = new[]
        {
            new { value = "average", label = "Highest Average", description = "Players with the highest bowling average" },
            new { value = "highgame", label = "High Game", description = "Single highest game scores" },
            new { value = "highseries", label = "High Series", description = "Highest 3-game series scores" },
            new { value = "strikes", label = "Most Strikes", description = "Players with the most total strikes" },
            new { value = "improvement", label = "Most Improved", description = "Players showing the greatest improvement" }
        };

        return Ok(new { types });
    }

    /// <summary>
    /// Get user's rank in various statistics
    /// </summary>
    [HttpGet("user/rank")]
    public async Task<IActionResult> GetUserRank()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        try
        {
            // Get rankings for different categories
            var averageLeaderboard = await _statisticsService.GetLeaderboardAsync("average", 1000);
            var highGameLeaderboard = await _statisticsService.GetLeaderboardAsync("highgame", 1000);
            var strikesLeaderboard = await _statisticsService.GetLeaderboardAsync("strikes", 1000);

            var rankings = new
            {
                average = GetUserRankFromLeaderboard(averageLeaderboard, userId, "average"),
                highGame = GetUserRankFromLeaderboard(highGameLeaderboard, userId, "highgame"),
                strikes = GetUserRankFromLeaderboard(strikesLeaderboard, userId, "strikes"),
                lastUpdated = DateTime.UtcNow
            };

            return Ok(rankings);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    private static object GetUserRankFromLeaderboard(object leaderboardResult, string userId, string category)
    {
        try
        {
            // Extract leaderboard array from the result
            var resultType = leaderboardResult.GetType();
            var leaderboardProperty = resultType.GetProperty("leaderboard");
            
            if (leaderboardProperty?.GetValue(leaderboardResult) is not IEnumerable<object> leaderboard)
            {
                return new { rank = 0, total = 0, category };
            }

            var leaderboardList = leaderboard.ToList();
            var userRank = 0;
            
            for (int i = 0; i < leaderboardList.Count; i++)
            {
                var item = leaderboardList[i];
                var userIdProperty = item.GetType().GetProperty("userId");
                var userIdValue = userIdProperty?.GetValue(item)?.ToString();
                
                if (userIdValue == userId)
                {
                    userRank = i + 1;
                    break;
                }
            }

            return new
            {
                rank = userRank,
                total = leaderboardList.Count,
                category,
                percentile = userRank > 0 ? Math.Round((1.0 - (double)userRank / leaderboardList.Count) * 100, 1) : 0
            };
        }
        catch
        {
            return new { rank = 0, total = 0, category };
        }
    }
}