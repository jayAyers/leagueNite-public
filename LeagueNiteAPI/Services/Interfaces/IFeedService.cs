using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Services.Interfaces;

public interface IFeedService
{
    // Feed Management
    Task<IEnumerable<FeedDto>> GetAllFeedsAsync(bool includeInactive = false);
    Task<FeedDto?> GetFeedByIdAsync(int feedId);
    Task<FeedDto> CreateFeedAsync(FeedCreateDto createDto, string? submittedByUserId = null);
    Task<FeedDto?> UpdateFeedAsync(int feedId, FeedUpdateDto updateDto);
    Task<bool> DeleteFeedAsync(int feedId);
    Task<bool> ToggleFeedStatusAsync(int feedId, bool isActive);

    // Feed Approval
    Task<bool> ApproveFeedAsync(int feedId, string approvedByUserId, string? reason = null);
    Task<bool> RejectFeedAsync(int feedId, string rejectedByUserId, string? reason = null);
    Task<IEnumerable<FeedDto>> GetPendingFeedsAsync();

    // Article Retrieval
    Task<LatestNewsResponseDto> GetLatestArticlesAsync(int limit = 50, int offset = 0,
        List<int>? feedIds = null, List<FeedCategory>? categories = null);
    Task<ArticleListResponseDto> GetFeedArticlesAsync(int feedId, int limit = 20,
        DateTime? since = null, DateTime? until = null);
    Task<ArticleDto?> GetArticleByIdAsync(int articleId);

    // RSS Processing
    Task<bool> RefreshFeedAsync(int feedId);
    Task<int> RefreshAllActiveFeedsAsync();
    Task<bool> ValidateFeedUrlAsync(string rssUrl);

    // Search
    Task<ArticleSearchResultDto> SearchArticlesAsync(ArticleSearchDto searchDto);

    // User Preferences
    Task<IEnumerable<UserFeedPreferenceDto>> GetUserFeedPreferencesAsync(string userId);
    Task<UserFeedPreferenceDto?> UpdateUserFeedPreferenceAsync(string userId, int feedId,
        UserFeedPreferenceUpdateDto updateDto);
    Task<bool> DeleteUserFeedPreferenceAsync(string userId, int feedId);

    // Interactions
    Task<bool> TrackArticleInteractionAsync(string userId, int articleId,
        ArticleInteractionDto interactionDto);
    Task<PopularArticleDto[]> GetPopularArticlesAsync(string period = "week",
        FeedCategory? category = null, int limit = 10);

    // Analytics
    Task<UserReadingStatsDto> GetUserReadingStatsAsync(string userId);

    // Health Monitoring
    Task<FeedHealthStatusDto[]> GetFeedHealthStatusAsync();
}

public class FeedHealthStatusDto
{
    public int FeedId { get; set; }
    public string FeedName { get; set; } = string.Empty;
    public FeedStatus Status { get; set; }
    public DateTime? LastSuccessfulFetch { get; set; }
    public int ErrorCount { get; set; }
    public string? LastError { get; set; }
    public int ArticlesLastHour { get; set; }
    public int ArticlesLastDay { get; set; }
}