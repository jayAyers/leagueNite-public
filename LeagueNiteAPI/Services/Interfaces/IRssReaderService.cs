using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Services.Interfaces;

public interface IRssReaderService
{
    /// <summary>
    /// Fetches and parses RSS feed from the given URL
    /// </summary>
    /// <param name="rssUrl">RSS feed URL</param>
    /// <param name="cancellationToken">Cancellation token</param>
    /// <returns>Parsed RSS feed data</returns>
    Task<RssParseResult> ParseFeedAsync(string rssUrl, CancellationToken cancellationToken = default);

    /// <summary>
    /// Validates if the given URL is a valid RSS feed
    /// </summary>
    /// <param name="rssUrl">RSS feed URL to validate</param>
    /// <param name="cancellationToken">Cancellation token</param>
    /// <returns>True if valid RSS feed, false otherwise</returns>
    Task<bool> ValidateFeedAsync(string rssUrl, CancellationToken cancellationToken = default);

    /// <summary>
    /// Extracts image URL from RSS item content
    /// </summary>
    /// <param name="content">RSS item content (description or content)</param>
    /// <returns>First image URL found, or null if none</returns>
    string? ExtractImageFromContent(string? content);
}

public class RssParseResult
{
    public bool Success { get; set; }
    public string? ErrorMessage { get; set; }
    public RssFeedInfo? Feed { get; set; }
    public List<RssArticleInfo> Articles { get; set; } = new();
}

public class RssFeedInfo
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Link { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public string? Language { get; set; }
    public DateTime? LastBuildDate { get; set; }
}

public class RssArticleInfo
{
    public string Guid { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Link { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Content { get; set; }
    public string? Author { get; set; }
    public DateTime PublishDate { get; set; }
    public string? ImageUrl { get; set; }
    public List<string> Categories { get; set; } = new();
}