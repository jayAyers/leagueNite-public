using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using LeagueNiteAPI.Services;
using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LeagueController : ControllerBase
{
    private readonly ILeagueService _leagueService;

    public LeagueController(ILeagueService leagueService)
    {
        _leagueService = leagueService;
    }

    /// <summary>
    /// Get public leagues with pagination
    /// </summary>
    [HttpGet("public")]
    public async Task<IActionResult> GetPublicLeagues(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        if (page < 1 || pageSize < 1 || pageSize > 100)
        {
            return BadRequest("Invalid pagination parameters");
        }

        try
        {
            var result = await _leagueService.GetPublicLeaguesAsync(page, pageSize);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Get user's leagues
    /// </summary>
    [HttpGet("user")]
    [Authorize]
    public async Task<IActionResult> GetUserLeagues()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        try
        {
            var result = await _leagueService.GetUserLeaguesAsync(userId);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Get league by ID with detailed information
    /// </summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetLeagueById(int id)
    {
        try
        {
            var result = await _leagueService.GetLeagueByIdAsync(id);
            
            if (result == null)
            {
                return NotFound(new { error = "League not found" });
            }

            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Create a new league
    /// </summary>
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateLeague([FromBody] CreateLeagueDto createLeagueDto)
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
            var result = await _leagueService.CreateLeagueAsync(createLeagueDto, userId);

            return CreatedAtAction(
                nameof(GetLeagueById),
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
    /// Join a league
    /// </summary>
    [HttpPost("{id:int}/join")]
    [Authorize]
    public async Task<IActionResult> JoinLeague(int id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        try
        {
            var (success, message) = await _leagueService.JoinLeagueAsync(id, userId);
            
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
    /// Leave a league
    /// </summary>
    [HttpPost("{id:int}/leave")]
    [Authorize]
    public async Task<IActionResult> LeaveLeague(int id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        try
        {
            var (success, message) = await _leagueService.LeaveLeagueAsync(id, userId);
            
            if (!success)
            {
                if (message.Contains("not found") || message.Contains("not a member"))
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
    /// Get league standings
    /// </summary>
    [HttpGet("{id:int}/standings")]
    public async Task<IActionResult> GetLeagueStandings(int id)
    {
        try
        {
            var result = await _leagueService.GetLeagueStandingsAsync(id);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Get league statistics and analytics
    /// </summary>
    [HttpGet("{id:int}/statistics")]
    public async Task<IActionResult> GetLeagueStatistics(int id)
    {
        try
        {
            var result = await _leagueService.GetLeagueStatisticsAsync(id);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Get available bowling days
    /// </summary>
    [HttpGet("bowling-days")]
    public IActionResult GetBowlingDays()
    {
        var bowlingDays = Enum.GetValues<DayOfWeek>()
            .Select(day => new
            {
                value = (int)day,
                name = day.ToString(),
                label = day.ToString()
            })
            .ToArray();

        return Ok(new { bowlingDays });
    }

    /// <summary>
    /// Get available league formats
    /// </summary>
    [HttpGet("formats")]
    public IActionResult GetLeagueFormats()
    {
        var formats = new[]
        {
            new { value = "Individual", label = "Individual", description = "Players compete individually" },
            new { value = "Team", label = "Team", description = "Teams of 2-4 players" },
            new { value = "Doubles", label = "Doubles", description = "Teams of 2 players" },
            new { value = "Mixed Doubles", label = "Mixed Doubles", description = "Co-ed teams of 2 players" },
            new { value = "Handicap", label = "Handicap", description = "Handicap-based competition" },
            new { value = "Scratch", label = "Scratch", description = "Actual score competition" },
            new { value = "Baker", label = "Baker Format", description = "Team members alternate frames" }
        };

        return Ok(new { formats });
    }

    /// <summary>
    /// Get league summary for dashboard
    /// </summary>
    [HttpGet("{id:int}/summary")]
    public async Task<IActionResult> GetLeagueSummary(int id)
    {
        try
        {
            var league = await _leagueService.GetLeagueByIdAsync(id);
            
            if (league == null)
            {
                return NotFound(new { error = "League not found" });
            }

            // Extract summary information from dynamic object
            var leagueData = (dynamic)league;
            var summary = new
            {
                id = leagueData.Id,
                name = leagueData.Name,
                season = leagueData.Season,
                status = leagueData.Status,
                bowlingDay = leagueData.BowlingDay,
                bowlingTime = leagueData.BowlingTime,
                currentTeams = leagueData.CurrentTeams,
                maxTeams = leagueData.MaxTeams,
                totalParticipants = leagueData.TotalParticipants,
                registrationOpen = leagueData.RegistrationOpen,
                startDate = leagueData.StartDate,
                endDate = leagueData.EndDate,
                venueLocation = leagueData.VenueLocation,
                gamesPerWeek = leagueData.GamesPerWeek,
                entryFee = leagueData.EntryFee,
                prizePool = leagueData.PrizePool
            };

            return Ok(summary);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }

    /// <summary>
    /// Search leagues by name or description
    /// </summary>
    [HttpGet("search")]
    public async Task<IActionResult> SearchLeagues(
        [FromQuery] string query,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        if (string.IsNullOrWhiteSpace(query))
        {
            return BadRequest("Search query is required");
        }

        if (page < 1 || pageSize < 1 || pageSize > 100)
        {
            return BadRequest("Invalid pagination parameters");
        }

        try
        {
            // For now, get all public leagues and filter client-side
            // In a production app, you'd implement server-side search
            var result = await _leagueService.GetPublicLeaguesAsync(1, 1000); // Get many results
            
            var resultData = (dynamic)result;
            var allLeagues = ((IEnumerable<object>)resultData.leagues).ToList();
            
            // Simple client-side filtering
            var filteredLeagues = allLeagues.Where(league =>
            {
                var leagueData = (dynamic)league;
                var name = leagueData.Name?.ToString()?.ToLower() ?? "";
                var description = leagueData.Description?.ToString()?.ToLower() ?? "";
                var searchTerm = query.ToLower();
                
                return name.Contains(searchTerm) || description.Contains(searchTerm);
            }).ToList();

            // Apply pagination
            var skip = (page - 1) * pageSize;
            var pagedResults = filteredLeagues.Skip(skip).Take(pageSize).ToList();
            
            var searchResult = new
            {
                leagues = pagedResults,
                totalCount = filteredLeagues.Count,
                page,
                pageSize,
                totalPages = (int)Math.Ceiling((double)filteredLeagues.Count / pageSize),
                query
            };

            return Ok(searchResult);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Internal server error", message = ex.Message });
        }
    }
}