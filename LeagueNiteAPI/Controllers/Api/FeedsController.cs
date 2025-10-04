using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LeagueNiteAPI.Controllers.Api;

[ApiController]
[Route("api/[controller]")]
public class FeedsController : ControllerBase
{
    private readonly IFeedService _feedService;
    private readonly ILogger<FeedsController> _logger;

    public FeedsController(IFeedService feedService, ILogger<FeedsController> logger)
    {
        _feedService = feedService;
        _logger = logger;
    }

    /// <summary>
    /// Get all active and approved feeds
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(FeedListResponseDto), 200)]
    public async Task<ActionResult<FeedListResponseDto>> GetFeeds(
        [FromQuery] FeedCategory? category = null,
        [FromQuery] string? tags = null,
        [FromQuery] string? status = "active",
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20,
        [FromQuery] string? sort = "name")
    {
        try
        {
            var includeInactive = status == "all";
            var feeds = await _feedService.GetAllFeedsAsync(includeInactive);

            // Apply filters
            if (category.HasValue)
            {
                feeds = feeds.Where(f => f.Category == category.Value);
            }

            if (!string.IsNullOrEmpty(tags))
            {
                var tagList = tags.Split(',').Select(t => t.Trim().ToLower());
                feeds = feeds.Where(f => f.Tags.Any(tag => tagList.Contains(tag.ToLower())));
            }

            // Apply sorting
            feeds = sort?.ToLower() switch
            {
                "category" => feeds.OrderBy(f => f.Category).ThenBy(f => f.Name),
                "lastfetch" => feeds.OrderByDescending(f => f.LastFetchDate),
                _ => feeds.OrderBy(f => f.Name)
            };

            // Apply pagination
            var totalFeeds = feeds.Count();
            var pagedFeeds = feeds.Skip((page - 1) * limit).Take(limit).ToList();

            var response = new FeedListResponseDto
            {
                Feeds = pagedFeeds,
                Pagination = new PaginationDto
                {
                    Page = page,
                    Limit = limit,
                    Total = totalFeeds,
                    Pages = (int)Math.Ceiling((double)totalFeeds / limit),
                    HasMore = page * limit < totalFeeds
                }
            };

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting feeds");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Get a specific feed by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(FeedDto), 200)]
    [ProducesResponseType(404)]
    public async Task<ActionResult<FeedDto>> GetFeed(int id)
    {
        try
        {
            var feed = await _feedService.GetFeedByIdAsync(id);

            if (feed == null)
            {
                return NotFound(new { error = "Feed not found" });
            }

            return Ok(feed);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting feed {FeedId}", id);
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Get articles from a specific feed
    /// </summary>
    [HttpGet("{id}/articles")]
    [ProducesResponseType(typeof(ArticleListResponseDto), 200)]
    [ProducesResponseType(404)]
    public async Task<ActionResult<ArticleListResponseDto>> GetFeedArticles(
        int id,
        [FromQuery] DateTime? since = null,
        [FromQuery] DateTime? until = null,
        [FromQuery] int limit = 20,
        [FromQuery] int page = 1)
    {
        try
        {
            var feed = await _feedService.GetFeedByIdAsync(id);
            if (feed == null)
            {
                return NotFound(new { error = "Feed not found" });
            }

            var articles = await _feedService.GetFeedArticlesAsync(id, limit, since, until);
            return Ok(articles);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting articles for feed {FeedId}", id);
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Submit a new RSS feed for approval
    /// </summary>
    [HttpPost("submit")]
    [ProducesResponseType(typeof(FeedDto), 201)]
    [ProducesResponseType(400)]
    public async Task<ActionResult<FeedDto>> SubmitFeed([FromBody] FeedCreateDto createDto)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var feed = await _feedService.CreateFeedAsync(createDto, userId);

            var message = feed.IsApproved
                ? "Feed created and approved successfully"
                : "Feed submitted for review. You'll be notified once approved.";

            return CreatedAtAction(nameof(GetFeed), new { id = feed.Id }, new
            {
                feed,
                message
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error submitting feed");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Validate an RSS feed URL
    /// </summary>
    [HttpPost("validate")]
    [ProducesResponseType(typeof(object), 200)]
    public async Task<ActionResult> ValidateFeedUrl([FromBody] ValidateFeedUrlDto validateDto)
    {
        try
        {
            var isValid = await _feedService.ValidateFeedUrlAsync(validateDto.RssUrl);

            return Ok(new
            {
                isValid,
                message = isValid ? "RSS feed is valid and accessible" : "RSS feed is invalid or not accessible"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error validating feed URL {RssUrl}", validateDto.RssUrl);
            return Ok(new
            {
                isValid = false,
                message = "Error validating RSS feed"
            });
        }
    }

    /// <summary>
    /// Refresh a specific feed (force fetch new articles)
    /// </summary>
    [HttpPost("{id}/refresh")]
    [Authorize]
    [ProducesResponseType(200)]
    [ProducesResponseType(404)]
    public async Task<ActionResult> RefreshFeed(int id)
    {
        try
        {
            var feed = await _feedService.GetFeedByIdAsync(id);
            if (feed == null)
            {
                return NotFound(new { error = "Feed not found" });
            }

            var success = await _feedService.RefreshFeedAsync(id);

            return Ok(new
            {
                success,
                message = success ? "Feed refreshed successfully" : "Failed to refresh feed",
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error refreshing feed {FeedId}", id);
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Get feed health status (admin only)
    /// </summary>
    [HttpGet("health")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(FeedHealthStatusDto[]), 200)]
    public async Task<ActionResult<FeedHealthStatusDto[]>> GetFeedHealth()
    {
        try
        {
            var healthStatus = await _feedService.GetFeedHealthStatusAsync();
            return Ok(healthStatus);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting feed health status");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }
}

public class ValidateFeedUrlDto
{
    public string RssUrl { get; set; } = string.Empty;
}