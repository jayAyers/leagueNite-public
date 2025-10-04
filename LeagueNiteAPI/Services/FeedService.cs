using LeagueNiteAPI.Data;
using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;

namespace LeagueNiteAPI.Services;

public class FeedService : IFeedService
{
    private readonly LeagueNiteDbContext _context;
    private readonly IRssReaderService _rssReader;
    private readonly IDistributedCache _cache;
    private readonly ILogger<FeedService> _logger;

    private const string CACHE_KEY_FEEDS = "feeds:all";
    private const string CACHE_KEY_ARTICLES_PREFIX = "articles:feed:";
    private const string CACHE_KEY_LATEST_PREFIX = "articles:latest:";
    private const int CACHE_EXPIRY_MINUTES = 15;

    public FeedService(
        LeagueNiteDbContext context,
        IRssReaderService rssReader,
        IDistributedCache cache,
        ILogger<FeedService> logger)
    {
        _context = context;
        _rssReader = rssReader;
        _cache = cache;
        _logger = logger;
    }

    public async Task<IEnumerable<FeedDto>> GetAllFeedsAsync(bool includeInactive = false)
    {
        try
        {
            var cacheKey = $"{CACHE_KEY_FEEDS}:{includeInactive}";
            var cachedFeeds = await _cache.GetStringAsync(cacheKey);

            if (!string.IsNullOrEmpty(cachedFeeds))
            {
                return JsonSerializer.Deserialize<IEnumerable<FeedDto>>(cachedFeeds) ?? Enumerable.Empty<FeedDto>();
            }

            var query = _context.Feeds.AsQueryable();

            if (!includeInactive)
            {
                query = query.Where(f => f.IsActive && f.IsApproved);
            }

            var feeds = await query
                .OrderBy(f => f.Name)
                .Select(f => new FeedDto
                {
                    Id = f.Id,
                    Name = f.Name,
                    Description = f.Description,
                    RssUrl = f.RssUrl,
                    WebsiteUrl = f.WebsiteUrl,
                    Category = f.Category,
                    Tags = new List<string>(), // Will be populated after query
                    LogoUrl = f.LogoUrl,
                    IsActive = f.IsActive,
                    IsApproved = f.IsApproved,
                    ApprovalStatus = f.ApprovalStatus,
                    LastFetchDate = f.LastFetchDate,
                    FetchStatus = f.FetchStatus,
                    ArticleCount = f.Articles.Count
                })
                .ToListAsync();

            // Populate Tags after the query
            foreach (var feed in feeds)
            {
                var feedEntity = await _context.Feeds.FindAsync(feed.Id);
                if (!string.IsNullOrEmpty(feedEntity?.Tags))
                {
                    feed.Tags = JsonSerializer.Deserialize<List<string>>(feedEntity.Tags) ?? new List<string>();
                }
            }

            // Cache for 15 minutes
            var cacheOptions = new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(CACHE_EXPIRY_MINUTES)
            };

            await _cache.SetStringAsync(cacheKey, JsonSerializer.Serialize(feeds), cacheOptions);

            return feeds;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting all feeds");
            throw;
        }
    }

    public async Task<FeedDto?> GetFeedByIdAsync(int feedId)
    {
        try
        {
            var feed = await _context.Feeds
                .Include(f => f.Articles)
                .FirstOrDefaultAsync(f => f.Id == feedId);

            if (feed == null)
                return null;

            return new FeedDto
            {
                Id = feed.Id,
                Name = feed.Name,
                Description = feed.Description,
                RssUrl = feed.RssUrl,
                WebsiteUrl = feed.WebsiteUrl,
                Category = feed.Category,
                Tags = new List<string>(), // Will be populated below
                LogoUrl = feed.LogoUrl,
                IsActive = feed.IsActive,
                IsApproved = feed.IsApproved,
                ApprovalStatus = feed.ApprovalStatus,
                LastFetchDate = feed.LastFetchDate,
                FetchStatus = feed.FetchStatus,
                ArticleCount = feed.Articles.Count,
                Statistics = new FeedStatisticsDto
                {
                    TotalArticles = feed.Articles.Count,
                    ArticlesThisWeek = feed.Articles.Count(a => a.PublishDate >= DateTime.UtcNow.AddDays(-7)),
                    AveragePerDay = feed.AverageArticlesPerDay ?? 0,
                    LastArticleDate = feed.Articles.Any() ? feed.Articles.Max(a => a.PublishDate) : null
                }
            };

            // Populate tags
            if (!string.IsNullOrEmpty(feed.Tags))
            {
                var dto = new FeedDto
                {
                    Id = feed.Id,
                    Name = feed.Name,
                    Description = feed.Description,
                    RssUrl = feed.RssUrl,
                    WebsiteUrl = feed.WebsiteUrl,
                    Category = feed.Category,
                    Tags = JsonSerializer.Deserialize<List<string>>(feed.Tags) ?? new List<string>(),
                    LogoUrl = feed.LogoUrl,
                    IsActive = feed.IsActive,
                    IsApproved = feed.IsApproved,
                    ApprovalStatus = feed.ApprovalStatus,
                    LastFetchDate = feed.LastFetchDate,
                    FetchStatus = feed.FetchStatus,
                    ArticleCount = feed.Articles.Count,
                    Statistics = new FeedStatisticsDto
                    {
                        TotalArticles = feed.Articles.Count,
                        ArticlesThisWeek = feed.Articles.Count(a => a.PublishDate >= DateTime.UtcNow.AddDays(-7)),
                        AveragePerDay = feed.AverageArticlesPerDay ?? 0,
                        LastArticleDate = feed.Articles.Any() ? feed.Articles.Max(a => a.PublishDate) : null
                    }
                };
                return dto;
            }

            return new FeedDto
            {
                Id = feed.Id,
                Name = feed.Name,
                Description = feed.Description,
                RssUrl = feed.RssUrl,
                WebsiteUrl = feed.WebsiteUrl,
                Category = feed.Category,
                Tags = new List<string>(),
                LogoUrl = feed.LogoUrl,
                IsActive = feed.IsActive,
                IsApproved = feed.IsApproved,
                ApprovalStatus = feed.ApprovalStatus,
                LastFetchDate = feed.LastFetchDate,
                FetchStatus = feed.FetchStatus,
                ArticleCount = feed.Articles.Count,
                Statistics = new FeedStatisticsDto
                {
                    TotalArticles = feed.Articles.Count,
                    ArticlesThisWeek = feed.Articles.Count(a => a.PublishDate >= DateTime.UtcNow.AddDays(-7)),
                    AveragePerDay = feed.AverageArticlesPerDay ?? 0,
                    LastArticleDate = feed.Articles.Any() ? feed.Articles.Max(a => a.PublishDate) : null
                }
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting feed {FeedId}", feedId);
            throw;
        }
    }

    public async Task<FeedDto> CreateFeedAsync(FeedCreateDto createDto, string? submittedByUserId = null)
    {
        try
        {
            // Validate RSS URL
            var isValid = await _rssReader.ValidateFeedAsync(createDto.RssUrl);
            if (!isValid)
            {
                throw new ArgumentException("Invalid RSS feed URL or feed is not accessible");
            }

            // Check for duplicate URL
            var existingFeed = await _context.Feeds
                .FirstOrDefaultAsync(f => f.RssUrl == createDto.RssUrl);

            if (existingFeed != null)
            {
                throw new ArgumentException("A feed with this URL already exists");
            }

            var feed = new Feed
            {
                Name = createDto.Name,
                Description = createDto.Description,
                RssUrl = createDto.RssUrl,
                WebsiteUrl = createDto.WebsiteUrl,
                Category = createDto.Category,
                Tags = JsonSerializer.Serialize(createDto.Tags),
                IsActive = true,
                IsApproved = string.IsNullOrEmpty(submittedByUserId), // Auto-approve if admin created
                ApprovalStatus = string.IsNullOrEmpty(submittedByUserId) ? ApprovalStatus.Approved : ApprovalStatus.Pending,
                SubmittedBy = submittedByUserId,
                SubmittedDate = DateTime.UtcNow,
                FetchStatus = FeedStatus.Active
            };

            if (feed.IsApproved)
            {
                feed.ApprovedDate = DateTime.UtcNow;
            }

            _context.Feeds.Add(feed);
            await _context.SaveChangesAsync();

            // Clear cache
            await InvalidateFeedCacheAsync();

            // Try to fetch initial articles
            if (feed.IsApproved)
            {
                _ = Task.Run(async () =>
                {
                    try
                    {
                        await RefreshFeedAsync(feed.Id);
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, "Failed to fetch initial articles for feed {FeedId}", feed.Id);
                    }
                });
            }

            return new FeedDto
            {
                Id = feed.Id,
                Name = feed.Name,
                Description = feed.Description,
                RssUrl = feed.RssUrl,
                WebsiteUrl = feed.WebsiteUrl,
                Category = feed.Category,
                Tags = createDto.Tags,
                LogoUrl = feed.LogoUrl,
                IsActive = feed.IsActive,
                IsApproved = feed.IsApproved,
                ApprovalStatus = feed.ApprovalStatus,
                LastFetchDate = feed.LastFetchDate,
                FetchStatus = feed.FetchStatus,
                ArticleCount = 0
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating feed with URL {RssUrl}", createDto.RssUrl);
            throw;
        }
    }

    public async Task<bool> RefreshFeedAsync(int feedId)
    {
        try
        {
            var feed = await _context.Feeds.FindAsync(feedId);
            if (feed == null || !feed.IsActive || !feed.IsApproved)
            {
                return false;
            }

            _logger.LogInformation("Refreshing feed {FeedId}: {FeedName}", feedId, feed.Name);

            var parseResult = await _rssReader.ParseFeedAsync(feed.RssUrl);

            if (!parseResult.Success)
            {
                feed.FetchStatus = FeedStatus.Error;
                feed.FetchErrorCount++;
                _logger.LogWarning("Failed to parse feed {FeedId}: {Error}", feedId, parseResult.ErrorMessage);
                await _context.SaveChangesAsync();
                return false;
            }

            var articlesAdded = 0;
            var now = DateTime.UtcNow;

            foreach (var articleInfo in parseResult.Articles)
            {
                // Check if article already exists
                var existingArticle = await _context.Articles
                    .FirstOrDefaultAsync(a => a.FeedId == feedId && a.Guid == articleInfo.Guid);

                if (existingArticle == null)
                {
                    var article = new Article
                    {
                        FeedId = feedId,
                        Guid = articleInfo.Guid,
                        Title = articleInfo.Title,
                        Link = articleInfo.Link,
                        Description = articleInfo.Description,
                        Content = articleInfo.Content,
                        Author = articleInfo.Author,
                        PublishDate = articleInfo.PublishDate,
                        FetchedDate = now,
                        ImageUrl = articleInfo.ImageUrl,
                        Categories = JsonSerializer.Serialize(articleInfo.Categories),
                        Tags = JsonSerializer.Serialize(GetArticleTags(articleInfo, feed))
                    };

                    _context.Articles.Add(article);
                    articlesAdded++;
                }
            }

            // Update feed status
            feed.LastFetchDate = now;
            feed.FetchStatus = FeedStatus.Active;
            feed.FetchErrorCount = 0; // Reset error count on success

            await _context.SaveChangesAsync();

            // Update average articles per day
            await UpdateFeedStatisticsAsync(feedId);

            // Clear relevant caches
            await InvalidateArticleCacheAsync(feedId);

            _logger.LogInformation("Successfully refreshed feed {FeedId}, added {ArticlesAdded} new articles",
                feedId, articlesAdded);

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error refreshing feed {FeedId}", feedId);

            // Update error status
            var feed = await _context.Feeds.FindAsync(feedId);
            if (feed != null)
            {
                feed.FetchStatus = FeedStatus.Error;
                feed.FetchErrorCount++;
                await _context.SaveChangesAsync();
            }

            return false;
        }
    }

    public async Task<LatestNewsResponseDto> GetLatestArticlesAsync(int limit = 50, int offset = 0,
        List<int>? feedIds = null, List<FeedCategory>? categories = null)
    {
        try
        {
            var cacheKey = $"{CACHE_KEY_LATEST_PREFIX}{limit}:{offset}:{string.Join(",", feedIds ?? new List<int>())}:{string.Join(",", categories?.Select(c => c.ToString()) ?? new List<string>())}";
            var cachedArticles = await _cache.GetStringAsync(cacheKey);

            if (!string.IsNullOrEmpty(cachedArticles))
            {
                return JsonSerializer.Deserialize<LatestNewsResponseDto>(cachedArticles) ?? new LatestNewsResponseDto();
            }

            var query = _context.Articles
                .Include(a => a.Feed)
                .Where(a => a.Feed.IsActive && a.Feed.IsApproved);

            if (feedIds?.Any() == true)
            {
                query = query.Where(a => feedIds.Contains(a.FeedId));
            }

            if (categories?.Any() == true)
            {
                query = query.Where(a => categories.Contains(a.Feed.Category));
            }

            var articles = await query
                .OrderByDescending(a => a.PublishDate)
                .Skip(offset)
                .Take(limit + 1) // Take one extra to check if there are more
                .Select(a => new ArticleDto
                {
                    Id = a.Id,
                    FeedId = a.FeedId,
                    FeedName = a.Feed.Name,
                    FeedCategory = a.Feed.Category.ToString(),
                    Title = a.Title,
                    Link = a.Link,
                    Description = a.Description,
                    Author = a.Author,
                    PublishDate = a.PublishDate,
                    ImageUrl = a.ImageUrl,
                    ThumbnailUrl = a.ThumbnailUrl,
                    Categories = new List<string>(), // Will be populated after query
                    Tags = new List<string>(), // Will be populated after query
                    Engagement = new ArticleEngagementDto
                    {
                        Views = a.Views,
                        Saves = a.Saves,
                        Shares = a.Shares,
                        Clicks = a.Clicks
                    }
                })
                .ToListAsync();

            var hasMore = articles.Count > limit;
            if (hasMore)
            {
                articles = articles.Take(limit).ToList();
            }

            // Populate Categories and Tags after the query
            foreach (var article in articles)
            {
                var articleEntity = await _context.Articles.FindAsync(article.Id);
                if (articleEntity != null)
                {
                    if (!string.IsNullOrEmpty(articleEntity.Categories))
                    {
                        article.Categories = JsonSerializer.Deserialize<List<string>>(articleEntity.Categories) ?? new List<string>();
                    }
                    if (!string.IsNullOrEmpty(articleEntity.Tags))
                    {
                        article.Tags = JsonSerializer.Deserialize<List<string>>(articleEntity.Tags) ?? new List<string>();
                    }
                }
            }

            var result = new LatestNewsResponseDto
            {
                Articles = articles,
                HasMore = hasMore,
                NextOffset = hasMore ? offset + limit : null,
                LastUpdated = DateTime.UtcNow
            };

            // Cache for 5 minutes
            var cacheOptions = new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
            };

            await _cache.SetStringAsync(cacheKey, JsonSerializer.Serialize(result), cacheOptions);

            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting latest articles");
            throw;
        }
    }

    // Implement remaining interface methods...
    public Task<FeedDto?> UpdateFeedAsync(int feedId, FeedUpdateDto updateDto) => throw new NotImplementedException();
    public Task<bool> DeleteFeedAsync(int feedId) => throw new NotImplementedException();
    public Task<bool> ToggleFeedStatusAsync(int feedId, bool isActive) => throw new NotImplementedException();
    public Task<bool> ApproveFeedAsync(int feedId, string approvedByUserId, string? reason = null) => throw new NotImplementedException();
    public Task<bool> RejectFeedAsync(int feedId, string rejectedByUserId, string? reason = null) => throw new NotImplementedException();
    public Task<IEnumerable<FeedDto>> GetPendingFeedsAsync() => throw new NotImplementedException();
    public Task<ArticleListResponseDto> GetFeedArticlesAsync(int feedId, int limit = 20, DateTime? since = null, DateTime? until = null) => throw new NotImplementedException();
    public Task<ArticleDto?> GetArticleByIdAsync(int articleId) => throw new NotImplementedException();
    public Task<int> RefreshAllActiveFeedsAsync() => throw new NotImplementedException();
    public Task<bool> ValidateFeedUrlAsync(string rssUrl) => throw new NotImplementedException();
    public Task<ArticleSearchResultDto> SearchArticlesAsync(ArticleSearchDto searchDto) => throw new NotImplementedException();
    public Task<IEnumerable<UserFeedPreferenceDto>> GetUserFeedPreferencesAsync(string userId) => throw new NotImplementedException();
    public Task<UserFeedPreferenceDto?> UpdateUserFeedPreferenceAsync(string userId, int feedId, UserFeedPreferenceUpdateDto updateDto) => throw new NotImplementedException();
    public Task<bool> DeleteUserFeedPreferenceAsync(string userId, int feedId) => throw new NotImplementedException();
    public Task<bool> TrackArticleInteractionAsync(string userId, int articleId, ArticleInteractionDto interactionDto) => throw new NotImplementedException();
    public Task<PopularArticleDto[]> GetPopularArticlesAsync(string period = "week", FeedCategory? category = null, int limit = 10) => throw new NotImplementedException();
    public Task<UserReadingStatsDto> GetUserReadingStatsAsync(string userId) => throw new NotImplementedException();
    public Task<FeedHealthStatusDto[]> GetFeedHealthStatusAsync() => throw new NotImplementedException();

    // Helper methods
    private async Task InvalidateFeedCacheAsync()
    {
        await _cache.RemoveAsync($"{CACHE_KEY_FEEDS}:true");
        await _cache.RemoveAsync($"{CACHE_KEY_FEEDS}:false");
    }

    private async Task InvalidateArticleCacheAsync(int feedId)
    {
        await _cache.RemoveAsync($"{CACHE_KEY_ARTICLES_PREFIX}{feedId}");

        // Clear latest articles cache (pattern-based removal would be ideal)
        // For now, we'll let it expire naturally
    }

    private List<string> GetArticleTags(RssArticleInfo articleInfo, Feed feed)
    {
        var tags = new List<string>();

        // Add feed category as tag
        tags.Add(feed.Category.ToString().ToLower());

        // Add article categories as tags
        if (articleInfo.Categories?.Any() == true)
        {
            tags.AddRange(articleInfo.Categories.Select(c => c.ToLower()));
        }

        // Add bowling-specific tags based on content
        var content = $"{articleInfo.Title} {articleInfo.Description}".ToLower();

        if (content.Contains("tournament") || content.Contains("championship"))
            tags.Add("tournament");

        if (content.Contains("pba") || content.Contains("professional"))
            tags.Add("professional");

        if (content.Contains("ball") || content.Contains("equipment"))
            tags.Add("equipment");

        if (content.Contains("perfect game") || content.Contains("300"))
            tags.Add("perfect-game");

        return tags.Distinct().ToList();
    }

    private async Task UpdateFeedStatisticsAsync(int feedId)
    {
        var feed = await _context.Feeds.FindAsync(feedId);
        if (feed == null) return;

        var totalArticles = await _context.Articles.CountAsync(a => a.FeedId == feedId);

        if (totalArticles > 0)
        {
            var oldestArticle = await _context.Articles
                .Where(a => a.FeedId == feedId)
                .MinAsync(a => a.PublishDate);

            var daysSinceOldest = (DateTime.UtcNow - oldestArticle).TotalDays;
            if (daysSinceOldest > 0)
            {
                feed.AverageArticlesPerDay = totalArticles / daysSinceOldest;
                await _context.SaveChangesAsync();
            }
        }
    }
}