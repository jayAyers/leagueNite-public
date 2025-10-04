using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LeagueNiteAPI.Controllers.Api;

[ApiController]
[Route("api/[controller]")]
public class NewsController : ControllerBase
{
    private readonly IFeedService _feedService;
    private readonly ILogger<NewsController> _logger;

    public NewsController(IFeedService feedService, ILogger<NewsController> logger)
    {
        _feedService = feedService;
        _logger = logger;
    }

    /// <summary>
    /// Get latest news articles from all active feeds
    /// </summary>
    [HttpGet("latest")]
    [ProducesResponseType(typeof(LatestNewsResponseDto), 200)]
    public async Task<ActionResult<LatestNewsResponseDto>> GetLatestNews(
        [FromQuery] List<int>? feeds = null,
        [FromQuery] List<FeedCategory>? categories = null,
        [FromQuery] DateTime? since = null,
        [FromQuery] int limit = 50,
        [FromQuery] int offset = 0)
    {
        try
        {
            var articles = await _feedService.GetLatestArticlesAsync(limit, offset, feeds, categories);
            return Ok(articles);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting latest news");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Search articles across all feeds
    /// </summary>
    [HttpGet("search")]
    [ProducesResponseType(typeof(ArticleSearchResultDto), 200)]
    public async Task<ActionResult<ArticleSearchResultDto>> SearchArticles(
        [FromQuery] string? q = null,
        [FromQuery] List<int>? feeds = null,
        [FromQuery] List<FeedCategory>? categories = null,
        [FromQuery] DateTime? dateFrom = null,
        [FromQuery] DateTime? dateTo = null,
        [FromQuery] string? sortBy = "date",
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20)
    {
        try
        {
            var searchDto = new ArticleSearchDto
            {
                Query = q,
                FeedIds = feeds,
                Categories = categories,
                DateFrom = dateFrom,
                DateTo = dateTo,
                SortBy = sortBy,
                Page = page,
                Limit = limit
            };

            var results = await _feedService.SearchArticlesAsync(searchDto);
            return Ok(results);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error searching articles with query '{Query}'", q);
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Get popular articles
    /// </summary>
    [HttpGet("popular")]
    [ProducesResponseType(typeof(PopularArticleDto[]), 200)]
    public async Task<ActionResult<PopularArticleDto[]>> GetPopularArticles(
        [FromQuery] string period = "week",
        [FromQuery] FeedCategory? category = null,
        [FromQuery] int limit = 10)
    {
        try
        {
            var articles = await _feedService.GetPopularArticlesAsync(period, category, limit);
            return Ok(articles);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting popular articles");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Get a specific article by ID
    /// </summary>
    [HttpGet("articles/{id}")]
    [ProducesResponseType(typeof(ArticleDto), 200)]
    [ProducesResponseType(404)]
    public async Task<ActionResult<ArticleDto>> GetArticle(int id)
    {
        try
        {
            var article = await _feedService.GetArticleByIdAsync(id);

            if (article == null)
            {
                return NotFound(new { error = "Article not found" });
            }

            return Ok(article);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting article {ArticleId}", id);
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Track user interaction with an article
    /// </summary>
    [HttpPost("articles/{id}/interact")]
    [Authorize]
    [ProducesResponseType(200)]
    [ProducesResponseType(404)]
    public async Task<ActionResult> TrackInteraction(int id, [FromBody] ArticleInteractionDto interactionDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var success = await _feedService.TrackArticleInteractionAsync(userId, id, interactionDto);

            if (!success)
            {
                return NotFound(new { error = "Article not found" });
            }

            return Ok(new { message = "Interaction tracked successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error tracking interaction for article {ArticleId}", id);
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Share an article
    /// </summary>
    [HttpPost("articles/{id}/share")]
    [Authorize]
    [ProducesResponseType(200)]
    [ProducesResponseType(404)]
    public async Task<ActionResult> ShareArticle(int id, [FromBody] ArticleShareDto shareDto)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var interactionDto = new ArticleInteractionDto
            {
                InteractionType = InteractionType.Share
            };

            var success = await _feedService.TrackArticleInteractionAsync(userId, id, interactionDto);

            if (!success)
            {
                return NotFound(new { error = "Article not found" });
            }

            return Ok(new { message = "Share tracked successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error tracking share for article {ArticleId}", id);
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>
    /// Get user's reading statistics
    /// </summary>
    [HttpGet("stats")]
    [Authorize]
    [ProducesResponseType(typeof(UserReadingStatsDto), 200)]
    public async Task<ActionResult<UserReadingStatsDto>> GetUserStats()
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var stats = await _feedService.GetUserReadingStatsAsync(userId);
            return Ok(stats);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting user reading stats");
            return StatusCode(500, new { error = "Internal server error" });
        }
    }
}