using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using LeagueNiteAPI.Services;
using LeagueNiteAPI.DTOs;
using Swashbuckle.AspNetCore.Annotations;

namespace LeagueNiteAPI.Controllers.Api;

/// <summary>
/// Handles weekly scoring sheet operations for league play
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
[SwaggerTag("Weekly scoring sheet management for league play")]
public class WeeklyScoringController : ControllerBase
{
    private readonly IWeeklyScoringService _weeklyScoringService;

    public WeeklyScoringController(IWeeklyScoringService weeklyScoringService)
    {
        _weeklyScoringService = weeklyScoringService;
    }

    /// <summary>
    /// Get a weekly scoring sheet for a specific league and week
    /// </summary>
    [HttpGet("league/{leagueId}/week/{weekNumber}")]
    [SwaggerOperation(Summary = "Get Weekly Scoring Sheet")]
    public async Task<IActionResult> GetWeeklyScoringSheet(int leagueId, int weekNumber)
    {
        var sheet = await _weeklyScoringService.GetWeeklyScoringSheetAsync(leagueId, weekNumber);
        
        if (sheet == null)
        {
            return NotFound(new { message = "Weekly scoring sheet not found" });
        }

        return Ok(sheet);
    }

    /// <summary>
    /// Create a new weekly scoring sheet
    /// </summary>
    [HttpPost]
    [SwaggerOperation(Summary = "Create Weekly Scoring Sheet")]
    public async Task<IActionResult> CreateWeeklyScoringSheet([FromBody] CreateWeeklyScoringSheetDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var sheet = await _weeklyScoringService.CreateWeeklyScoringSheetAsync(
            dto.LeagueId, 
            dto.WeekNumber, 
            dto.WeekDate
        );

        return CreatedAtAction(
            nameof(GetWeeklyScoringSheet), 
            new { leagueId = dto.LeagueId, weekNumber = dto.WeekNumber }, 
            sheet
        );
    }

    /// <summary>
    /// Update a weekly scoring sheet status
    /// </summary>
    [HttpPut("{sheetId}/status")]
    [SwaggerOperation(Summary = "Update Weekly Scoring Sheet Status")]
    public async Task<IActionResult> UpdateWeeklyScoringSheetStatus(int sheetId, [FromBody] UpdateWeeklyScoringSheetDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var sheet = await _weeklyScoringService.UpdateWeeklyScoringSheetStatusAsync(sheetId, dto.Status);
        return Ok(sheet);
    }

    /// <summary>
    /// Get a team matchup by ID
    /// </summary>
    [HttpGet("matchup/{matchupId}")]
    [SwaggerOperation(Summary = "Get Team Matchup")]
    public async Task<IActionResult> GetTeamMatchup(int matchupId)
    {
        var matchup = await _weeklyScoringService.GetTeamMatchupAsync(matchupId);
        
        if (matchup == null)
        {
            return NotFound(new { message = "Team matchup not found" });
        }

        return Ok(matchup);
    }

    /// <summary>
    /// Create a new team matchup
    /// </summary>
    [HttpPost("sheet/{sheetId}/matchup")]
    [SwaggerOperation(Summary = "Create Team Matchup")]
    public async Task<IActionResult> CreateTeamMatchup(int sheetId, [FromBody] TeamMatchupScoresDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var matchup = await _weeklyScoringService.CreateTeamMatchupAsync(sheetId, dto.TeamAId, dto.TeamBId);
        return Ok(matchup);
    }

    /// <summary>
    /// Update team matchup scores
    /// </summary>
    [HttpPut("matchup/{matchupId}/scores")]
    [SwaggerOperation(Summary = "Update Team Matchup Scores")]
    public async Task<IActionResult> UpdateTeamMatchupScores(int matchupId, [FromBody] TeamMatchupScoresDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var matchup = await _weeklyScoringService.UpdateTeamMatchupScoresAsync(matchupId, dto);
        return Ok(matchup);
    }

    /// <summary>
    /// Update player game scores
    /// </summary>
    [HttpPut("matchup/{matchupId}/player-scores")]
    [SwaggerOperation(Summary = "Update Player Game Scores")]
    public async Task<IActionResult> UpdatePlayerGameScores(int matchupId, [FromBody] PlayerGameScoreDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var playerScore = await _weeklyScoringService.UpdatePlayerGameScoreAsync(matchupId, dto.UserId, dto);
        return Ok(playerScore);
    }

    /// <summary>
    /// Get weekly superlatives
    /// </summary>
    [HttpGet("sheet/{sheetId}/superlatives")]
    [SwaggerOperation(Summary = "Get Weekly Superlatives")]
    public async Task<IActionResult> GetWeeklySuperlatives(int sheetId)
    {
        var superlatives = await _weeklyScoringService.GetWeeklySuperlativesAsync(sheetId);
        return Ok(superlatives);
    }

    /// <summary>
    /// Create a weekly superlative
    /// </summary>
    [HttpPost("sheet/{sheetId}/superlatives")]
    [SwaggerOperation(Summary = "Create Weekly Superlative")]
    public async Task<IActionResult> CreateWeeklySuperlative(int sheetId, [FromBody] WeeklySuperlativeDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var superlative = await _weeklyScoringService.CreateWeeklySuperlativeAsync(sheetId, dto);
        return Ok(superlative);
    }

    /// <summary>
    /// Calculate weekly superlatives automatically
    /// </summary>
    [HttpPost("sheet/{sheetId}/calculate-superlatives")]
    [SwaggerOperation(Summary = "Calculate Weekly Superlatives")]
    public async Task<IActionResult> CalculateWeeklySuperlatives(int sheetId)
    {
        var superlatives = await _weeklyScoringService.CalculateWeeklySuperlativesAsync(sheetId);
        return Ok(superlatives);
    }

    /// <summary>
    /// Get weekly scoring report
    /// </summary>
    [HttpGet("league/{leagueId}/week/{weekNumber}/report")]
    [SwaggerOperation(Summary = "Get Weekly Scoring Report")]
    public async Task<IActionResult> GetWeeklyReport(int leagueId, int weekNumber)
    {
        var report = await _weeklyScoringService.GetWeeklyReportAsync(leagueId, weekNumber);
        return Ok(report);
    }

    /// <summary>
    /// Get all scoring sheets for a league
    /// </summary>
    [HttpGet("league/{leagueId}/sheets")]
    [SwaggerOperation(Summary = "Get League Scoring Sheets")]
    public async Task<IActionResult> GetLeagueScoringSheets(int leagueId)
    {
        var sheets = await _weeklyScoringService.GetLeagueScoringSheetsAsync(leagueId);
        return Ok(sheets);
    }
}
