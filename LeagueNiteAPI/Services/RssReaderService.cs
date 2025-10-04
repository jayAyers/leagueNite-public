using CodeHollow.FeedReader;
using LeagueNiteAPI.Services.Interfaces;
using System.Net;
using System.Text.RegularExpressions;

namespace LeagueNiteAPI.Services;

public class RssReaderService : IRssReaderService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<RssReaderService> _logger;
    private readonly Regex _imageRegex;

    public RssReaderService(HttpClient httpClient, ILogger<RssReaderService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;

        // Set user agent to avoid blocking
        _httpClient.DefaultRequestHeaders.Add("User-Agent",
            "LeagueNite RSS Reader 1.0 (https://leaguenite.com)");

        // Timeout for RSS feed requests
        _httpClient.Timeout = TimeSpan.FromSeconds(30);

        // Regex to extract image URLs from HTML content
        _imageRegex = new Regex(
            @"<img[^>]+src=[\""']([^""']+)[\""'][^>]*>|https?://[^\s<>""']+?\.(jpg|jpeg|png|gif|webp)",
            RegexOptions.IgnoreCase | RegexOptions.Compiled
        );
    }

    public async Task<RssParseResult> ParseFeedAsync(string rssUrl, CancellationToken cancellationToken = default)
    {
        try
        {
            _logger.LogInformation("Parsing RSS feed: {RssUrl}", rssUrl);

            var feed = await FeedReader.ReadAsync(rssUrl, cancellationToken);

            var result = new RssParseResult
            {
                Success = true,
                Feed = new RssFeedInfo
                {
                    Title = feed.Title ?? string.Empty,
                    Description = feed.Description ?? string.Empty,
                    Link = feed.Link ?? string.Empty,
                    ImageUrl = feed.ImageUrl,
                    Language = feed.Language,
                    LastBuildDate = feed.LastUpdatedDate
                }
            };

            foreach (var item in feed.Items)
            {
                var article = new RssArticleInfo
                {
                    Guid = item.Id ?? item.Link ?? Guid.NewGuid().ToString(),
                    Title = item.Title ?? "Untitled",
                    Link = item.Link ?? string.Empty,
                    Description = CleanHtmlContent(item.Description),
                    Content = CleanHtmlContent(item.Content),
                    Author = item.Author ?? string.Empty,
                    PublishDate = item.PublishingDate ?? DateTime.UtcNow,
                    Categories = item.Categories?.ToList() ?? new List<string>()
                };

                // Extract image from various sources
                article.ImageUrl = ExtractImageUrl(item);

                result.Articles.Add(article);
            }

            _logger.LogInformation("Successfully parsed {ArticleCount} articles from {RssUrl}",
                result.Articles.Count, rssUrl);

            return result;
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error while parsing RSS feed {RssUrl}: {Error}", rssUrl, ex.Message);
            return new RssParseResult
            {
                Success = false,
                ErrorMessage = $"Network error: {ex.Message}"
            };
        }
        catch (TaskCanceledException ex)
        {
            _logger.LogError(ex, "Timeout while parsing RSS feed {RssUrl}", rssUrl);
            return new RssParseResult
            {
                Success = false,
                ErrorMessage = "Request timeout"
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error parsing RSS feed {RssUrl}: {Error}", rssUrl, ex.Message);
            return new RssParseResult
            {
                Success = false,
                ErrorMessage = ex.Message
            };
        }
    }

    public async Task<bool> ValidateFeedAsync(string rssUrl, CancellationToken cancellationToken = default)
    {
        try
        {
            var result = await ParseFeedAsync(rssUrl, cancellationToken);
            return result.Success && result.Articles.Any();
        }
        catch
        {
            return false;
        }
    }

    public string? ExtractImageFromContent(string? content)
    {
        if (string.IsNullOrEmpty(content))
            return null;

        var matches = _imageRegex.Matches(content);
        foreach (Match match in matches)
        {
            // First group is img src, second is direct URL
            var imageUrl = match.Groups[1].Success ? match.Groups[1].Value : match.Groups[0].Value;

            if (!string.IsNullOrEmpty(imageUrl) && IsValidImageUrl(imageUrl))
            {
                return imageUrl;
            }
        }

        return null;
    }

    private string? ExtractImageUrl(FeedItem item)
    {
        // Try multiple sources for images
        string? imageUrl = null;

        // 1. Check if item has an image property
        if (!string.IsNullOrEmpty(item.SpecificItem?.ToString()))
        {
            // Try to get media content from RSS extensions
            try
            {
                // This is simplified - CodeHollow.FeedReader may not have MediaRSSFeedItem
                // We'll extract images from content instead
                var specificItem = item.SpecificItem?.ToString();
                if (!string.IsNullOrEmpty(specificItem))
                {
                    var mediaMatch = Regex.Match(specificItem,
                        @"<media:content[^>]+url=[\""']([^""']+)[\""']",
                        RegexOptions.IgnoreCase);
                    if (mediaMatch.Success)
                    {
                        imageUrl = mediaMatch.Groups[1].Value;
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogDebug(ex, "Error extracting media content from RSS item");
            }
        }

        // 2. Extract from description
        if (string.IsNullOrEmpty(imageUrl))
        {
            imageUrl = ExtractImageFromContent(item.Description);
        }

        // 3. Extract from content
        if (string.IsNullOrEmpty(imageUrl))
        {
            imageUrl = ExtractImageFromContent(item.Content);
        }

        // 4. Check enclosures for images
        if (string.IsNullOrEmpty(imageUrl) && item.SpecificItem != null)
        {
            try
            {
                // This is a bit hacky but necessary to get enclosures
                var itemString = item.SpecificItem.ToString();
                if (itemString?.Contains("enclosure") == true)
                {
                    var enclosureMatch = Regex.Match(itemString,
                        @"<enclosure[^>]+url=[\""']([^""']+)[\""'][^>]*type=[\""']image/[^""']*[\""']",
                        RegexOptions.IgnoreCase);

                    if (enclosureMatch.Success)
                    {
                        imageUrl = enclosureMatch.Groups[1].Value;
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogDebug(ex, "Error extracting enclosure image from RSS item");
            }
        }

        return IsValidImageUrl(imageUrl) ? imageUrl : null;
    }

    private bool IsValidImageUrl(string? url)
    {
        if (string.IsNullOrWhiteSpace(url))
            return false;

        try
        {
            var uri = new Uri(url);
            var extension = Path.GetExtension(uri.AbsolutePath).ToLowerInvariant();
            var validExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg" };

            return uri.Scheme == "http" || uri.Scheme == "https";
        }
        catch
        {
            return false;
        }
    }

    private string? CleanHtmlContent(string? htmlContent)
    {
        if (string.IsNullOrEmpty(htmlContent))
            return null;

        try
        {
            // Remove HTML tags but preserve line breaks
            var cleaned = Regex.Replace(htmlContent, @"<br\s*/?>", "\n", RegexOptions.IgnoreCase);
            cleaned = Regex.Replace(cleaned, @"<p\s*>", "\n", RegexOptions.IgnoreCase);
            cleaned = Regex.Replace(cleaned, @"</p\s*>", "\n", RegexOptions.IgnoreCase);
            cleaned = Regex.Replace(cleaned, @"<[^>]*>", "", RegexOptions.IgnoreCase);

            // Decode HTML entities
            cleaned = WebUtility.HtmlDecode(cleaned);

            // Clean up extra whitespace
            cleaned = Regex.Replace(cleaned, @"\s+", " ", RegexOptions.Multiline);
            cleaned = Regex.Replace(cleaned, @"\n\s*\n", "\n", RegexOptions.Multiline);

            return cleaned.Trim();
        }
        catch (Exception ex)
        {
            _logger.LogDebug(ex, "Error cleaning HTML content");
            return htmlContent;
        }
    }
}