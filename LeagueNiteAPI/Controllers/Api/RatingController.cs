using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeagueNiteAPI.Controllers.Api;

/// <summary>
/// Handles rating system operations including match processing and leaderboard management.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RatingController : ControllerBase
{
    private readonly IRatingService _ratingService;
    private readonly ILogger<RatingController> _logger;

    /// <summary>
    /// Initializes a new instance of the RatingController.
    /// </summary>
    /// <param name="ratingService">The rating service for match processing and statistics.</param>
    /// <param name="logger">The logger for recording controller operations.</param>
    public RatingController(IRatingService ratingService, ILogger<RatingController> logger)
    {
        _ratingService = ratingService;
        _logger = logger;
    }

    /// <summary>
    /// Processes a match result and updates player ratings.
    /// </summary>
    /// <param name="request">The match data including winner, loser, scores, and match details.</param>
    /// <returns>The processed match result with rating changes and statistics.</returns>
    [HttpPost("match")]
    public async Task<ActionResult<RatingMatchResponseDto>> ProcessMatch([FromBody] ProcessMatchRequestDto request)
    {
        try
        {
            var ratingMatch = await _ratingService.ProcessMatchResultAsync(
                request.WinnerId,
                request.LoserId,
                request.WinnerScore,
                request.LoserScore,
                request.MatchType,
                request.WinnerGameId,
                request.LoserGameId,
                request.MatchNotes);

            var response = new RatingMatchResponseDto
            {
                Id = ratingMatch.Id,
                WinnerName = ratingMatch.Winner.FullName,
                LoserName = ratingMatch.Loser.FullName,
                WinnerScore = ratingMatch.WinnerScore,
                LoserScore = ratingMatch.LoserScore,
                WinnerRatingChange = ratingMatch.WinnerRatingChange,
                LoserRatingChange = ratingMatch.LoserRatingChange,
                WinnerRatingAfter = ratingMatch.WinnerRatingAfter,
                LoserRatingAfter = ratingMatch.LoserRatingAfter,
                MatchType = ratingMatch.MatchType,
                IsUpset = ratingMatch.IsUpset,
                UpsetMagnitude = ratingMatch.UpsetMagnitude,
                StreakBonus = ratingMatch.StreakBonus,
                MatchDate = ratingMatch.MatchDate
            };

            return Ok(response);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing match result");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Retrieves the player leaderboard ordered by current rating.
    /// </summary>
    /// <param name="top">The number of top players to return (default: 50).</param>
    /// <returns>List of leaderboard entries with player statistics.</returns>
    [HttpGet("leaderboard")]
    [AllowAnonymous]
    public async Task<ActionResult<List<LeaderboardEntryDto>>> GetLeaderboard([FromQuery] int top = 50)
    {
        try
        {
            var leaderboard = await _ratingService.GetLeaderboardAsync(top);
            
            var response = leaderboard.Select((user, index) => new LeaderboardEntryDto
            {
                Rank = index + 1,
                UserId = user.Id,
                FullName = user.FullName,
                CurrentRating = user.CurrentRating,
                HighestRating = user.HighestRating,
                TotalMatches = user.TotalMatches,
                Wins = user.Wins,
                Losses = user.Losses,
                WinRate = Math.Round(user.WinRate * 100, 1),
                CurrentStreak = user.CurrentStreak,
                LongestStreak = user.LongestStreak,
                CurrentTier = user.CurrentTier,
                BiggestUpset = user.BiggestUpset,
                LastMatchDate = user.LastMatchDate
            }).ToList();

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting leaderboard");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Retrieves rating information for a specific user.
    /// </summary>
    /// <param name="userId">The unique identifier of the user.</param>
    /// <returns>User rating statistics and performance metrics.</returns>
    [HttpGet("user/{userId}")]
    [AllowAnonymous]
    public async Task<ActionResult<UserRatingDto>> GetUserRating(string userId)
    {
        try
        {
            var user = await _ratingService.GetUserRatingAsync(userId);
            if (user == null)
                return NotFound(new { error = "User not found" });

            var response = new UserRatingDto
            {
                UserId = user.Id,
                FullName = user.FullName,
                CurrentRating = user.CurrentRating,
                HighestRating = user.HighestRating,
                TotalMatches = user.TotalMatches,
                Wins = user.Wins,
                Losses = user.Losses,
                WinRate = Math.Round(user.WinRate * 100, 1),
                CurrentStreak = user.CurrentStreak,
                LongestStreak = user.LongestStreak,
                CurrentTier = user.CurrentTier,
                BiggestUpset = user.BiggestUpset,
                LastMatchDate = user.LastMatchDate
            };

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting user rating");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Retrieves match history for a specific user.
    /// </summary>
    /// <param name="userId">The unique identifier of the user.</param>
    /// <param name="limit">The maximum number of matches to return (default: 20).</param>
    /// <returns>List of recent matches with rating changes and details.</returns>
    [HttpGet("history/{userId}")]
    public async Task<ActionResult<List<MatchHistoryDto>>> GetMatchHistory(string userId, [FromQuery] int limit = 20)
    {
        try
        {
            var matches = await _ratingService.GetMatchHistoryAsync(userId, limit);
            
            var response = matches.Select(match => new MatchHistoryDto
            {
                Id = match.Id,
                WinnerName = match.Winner.FullName,
                LoserName = match.Loser.FullName,
                WinnerScore = match.WinnerScore,
                LoserScore = match.LoserScore,
                WinnerRatingChange = match.WinnerRatingChange,
                LoserRatingChange = match.LoserRatingChange,
                MatchType = match.MatchType,
                IsUpset = match.IsUpset,
                UpsetMagnitude = match.UpsetMagnitude,
                StreakBonus = match.StreakBonus,
                MatchDate = match.MatchDate,
                IsUserWinner = match.WinnerId == userId
            }).ToList();

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting match history");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Retrieves recent upset victories where lower-rated players defeated higher-rated opponents.
    /// </summary>
    /// <param name="limit">The maximum number of upsets to return (default: 10).</param>
    /// <returns>List of recent upset matches with magnitude details.</returns>
    [HttpGet("upsets")]
    [AllowAnonymous]
    public async Task<ActionResult<List<UpsetDto>>> GetRecentUpsets([FromQuery] int limit = 10)
    {
        try
        {
            var upsets = await _ratingService.GetRecentUpsetsAsync(limit);
            
            var response = upsets.Select(upset => new UpsetDto
            {
                Id = upset.Id,
                WinnerName = upset.Winner.FullName,
                LoserName = upset.Loser.FullName,
                WinnerRatingBefore = upset.WinnerRatingBefore,
                LoserRatingBefore = upset.LoserRatingBefore,
                UpsetMagnitude = upset.UpsetMagnitude,
                MatchDate = upset.MatchDate
            }).ToList();

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting recent upsets");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Retrieves overall rating system statistics and metrics.
    /// </summary>
    /// <returns>Dictionary containing various rating system statistics.</returns>
    [HttpGet("stats")]
    [AllowAnonymous]
    public async Task<ActionResult<Dictionary<string, object>>> GetRatingStats()
    {
        try
        {
            var stats = await _ratingService.GetRatingStatsAsync();
            return Ok(stats);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting rating stats");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }
} 