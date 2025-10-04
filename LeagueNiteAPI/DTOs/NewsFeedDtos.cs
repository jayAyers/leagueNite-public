using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.DTOs;

// Feed DTOs
public class FeedDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string RssUrl { get; set; } = string.Empty;
    public string? WebsiteUrl { get; set; }
    public FeedCategory Category { get; set; }
    public List<string> Tags { get; set; } = new();
    public string? LogoUrl { get; set; }
    public bool IsActive { get; set; }
    public bool IsApproved { get; set; }
    public ApprovalStatus ApprovalStatus { get; set; }
    public DateTime? LastFetchDate { get; set; }
    public FeedStatus FetchStatus { get; set; }
    public int? ArticleCount { get; set; }
    public FeedStatisticsDto? Statistics { get; set; }
}

public class FeedStatisticsDto
{
    public int TotalArticles { get; set; }
    public int ArticlesThisWeek { get; set; }
    public double AveragePerDay { get; set; }
    public DateTime? LastArticleDate { get; set; }
}

public class FeedCreateDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string RssUrl { get; set; } = string.Empty;
    public string? WebsiteUrl { get; set; }
    public FeedCategory Category { get; set; }
    public List<string> Tags { get; set; } = new();
}

public class FeedUpdateDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public string? RssUrl { get; set; }
    public string? WebsiteUrl { get; set; }
    public FeedCategory? Category { get; set; }
    public List<string>? Tags { get; set; }
    public bool? IsActive { get; set; }
}

// Article DTOs
public class ArticleDto
{
    public int Id { get; set; }
    public int FeedId { get; set; }
    public string FeedName { get; set; } = string.Empty;
    public string FeedCategory { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Link { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Author { get; set; }
    public DateTime PublishDate { get; set; }
    public string? ImageUrl { get; set; }
    public string? ThumbnailUrl { get; set; }
    public List<string> Categories { get; set; } = new();
    public List<string> Tags { get; set; } = new();
    public ArticleEngagementDto? Engagement { get; set; }
    public ArticleMetadataDto? Metadata { get; set; }
}

public class ArticleEngagementDto
{
    public int Views { get; set; }
    public int Saves { get; set; }
    public int Shares { get; set; }
    public int Clicks { get; set; }
}

public class ArticleMetadataDto
{
    public int? ReadTime { get; set; } // Estimated minutes
    public int? WordCount { get; set; }
    public bool? HasVideo { get; set; }
    public string? Language { get; set; }
}

// User Preference DTOs
public class UserFeedPreferenceDto
{
    public int FeedId { get; set; }
    public string FeedName { get; set; } = string.Empty;
    public bool IsEnabled { get; set; }
    public bool NotificationsEnabled { get; set; }
    public List<NotificationType> NotificationTypes { get; set; } = new();
    public int Priority { get; set; }
    public List<string>? CustomTags { get; set; }
    public UserFeedSettingsDto? Settings { get; set; }
}

public class UserFeedSettingsDto
{
    public bool? EmailDigest { get; set; }
    public string? DigestFrequency { get; set; } // daily, weekly
    public List<string>? MuteKeywords { get; set; }
    public List<string>? HighlightKeywords { get; set; }
}

public class UserFeedPreferenceUpdateDto
{
    public bool? IsEnabled { get; set; }
    public bool? NotificationsEnabled { get; set; }
    public List<NotificationType>? NotificationTypes { get; set; }
    public int? Priority { get; set; }
    public List<string>? CustomTags { get; set; }
    public UserFeedSettingsDto? Settings { get; set; }
}

public class UserGlobalSettingsDto
{
    public bool EmailDigest { get; set; }
    public string DigestFrequency { get; set; } = "daily";
    public string DigestTime { get; set; } = "09:00";
    public string Timezone { get; set; } = "UTC";
}

// Search and Filter DTOs
public class ArticleSearchDto
{
    public string? Query { get; set; }
    public List<int>? FeedIds { get; set; }
    public List<FeedCategory>? Categories { get; set; }
    public DateTime? DateFrom { get; set; }
    public DateTime? DateTo { get; set; }
    public string? SortBy { get; set; } = "date"; // date, relevance, popularity
    public int Page { get; set; } = 1;
    public int Limit { get; set; } = 20;
}

public class ArticleSearchResultDto
{
    public string Query { get; set; } = string.Empty;
    public List<ArticleDto> Results { get; set; } = new();
    public int TotalResults { get; set; }
    public SearchFacetsDto? Facets { get; set; }
    public PaginationDto Pagination { get; set; } = new();
}

public class SearchFacetsDto
{
    public Dictionary<string, int> Categories { get; set; } = new();
    public Dictionary<string, int> Feeds { get; set; } = new();
}

// Interaction DTOs
public class ArticleInteractionDto
{
    public InteractionType InteractionType { get; set; }
    public int? ViewDuration { get; set; } // seconds
    public string? Referrer { get; set; } // feed, search, notification
    public string? DeviceType { get; set; }
}

public class ArticleShareDto
{
    public string Platform { get; set; } = string.Empty; // twitter, facebook, email, copy
    public DateTime Timestamp { get; set; }
}

// Analytics DTOs
public class PopularArticleDto
{
    public int ArticleId { get; set; }
    public string Title { get; set; } = string.Empty;
    public ArticleEngagementDto Metrics { get; set; } = new();
    public double AvgViewTime { get; set; }
}

public class UserReadingStatsDto
{
    public int TotalArticlesRead { get; set; }
    public int ReadingStreak { get; set; } // days
    public List<CategoryCountDto> FavoriteCategories { get; set; } = new();
    public ReadingTimeDto ReadingTime { get; set; } = new();
    public int SavedArticles { get; set; }
    public int SharedArticles { get; set; }
}

public class CategoryCountDto
{
    public string Category { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class ReadingTimeDto
{
    public int Today { get; set; } // minutes
    public int ThisWeek { get; set; }
    public int ThisMonth { get; set; }
}

// Pagination and Response DTOs
public class PaginationDto
{
    public int Page { get; set; }
    public int Limit { get; set; }
    public int Total { get; set; }
    public int Pages { get; set; }
    public bool HasMore { get; set; }
}

public class FeedListResponseDto
{
    public List<FeedDto> Feeds { get; set; } = new();
    public PaginationDto Pagination { get; set; } = new();
}

public class ArticleListResponseDto
{
    public List<ArticleDto> Articles { get; set; } = new();
    public bool HasMore { get; set; }
    public int? NextOffset { get; set; }
}

public class LatestNewsResponseDto
{
    public List<ArticleDto> Articles { get; set; } = new();
    public bool HasMore { get; set; }
    public int? NextOffset { get; set; }
    public DateTime LastUpdated { get; set; }
}