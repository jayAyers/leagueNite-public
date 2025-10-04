using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;

namespace LeagueNiteAPI.Services;

public interface ICachingService
{
    Task<T?> GetAsync<T>(string key) where T : class;
    Task SetAsync<T>(string key, T value, TimeSpan? expiration = null) where T : class;
    Task RemoveAsync(string key);
    Task RemoveByPatternAsync(string pattern);
    Task<T> GetOrSetAsync<T>(string key, Func<Task<T>> getItem, TimeSpan? expiration = null) where T : class;
}

public class CachingService : ICachingService
{
    private readonly IDistributedCache _distributedCache;
    private readonly ILogger<CachingService> _logger;
    private readonly JsonSerializerOptions _jsonOptions;

    public CachingService(IDistributedCache distributedCache, ILogger<CachingService> logger)
    {
        _distributedCache = distributedCache;
        _logger = logger;
        _jsonOptions = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = false
        };
    }

    public async Task<T?> GetAsync<T>(string key) where T : class
    {
        try
        {
            var cachedValue = await _distributedCache.GetStringAsync(key);
            if (cachedValue == null)
                return null;

            return JsonSerializer.Deserialize<T>(cachedValue, _jsonOptions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving cached value for key: {Key}", key);
            return null;
        }
    }

    public async Task SetAsync<T>(string key, T value, TimeSpan? expiration = null) where T : class
    {
        try
        {
            var serializedValue = JsonSerializer.Serialize(value, _jsonOptions);
            
            var options = new DistributedCacheEntryOptions();
            if (expiration.HasValue)
            {
                options.SetAbsoluteExpiration(expiration.Value);
            }
            else
            {
                // Default expiration of 30 minutes
                options.SetAbsoluteExpiration(TimeSpan.FromMinutes(30));
            }

            await _distributedCache.SetStringAsync(key, serializedValue, options);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error setting cached value for key: {Key}", key);
        }
    }

    public async Task RemoveAsync(string key)
    {
        try
        {
            await _distributedCache.RemoveAsync(key);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error removing cached value for key: {Key}", key);
        }
    }

    public async Task RemoveByPatternAsync(string pattern)
    {
        // Note: This is a basic implementation. For Redis, you'd want to use Redis-specific commands
        // For now, we'll just log this as it requires Redis-specific implementation
        _logger.LogWarning("Pattern-based cache removal requested for pattern: {Pattern}. This requires Redis-specific implementation.", pattern);
        await Task.CompletedTask;
    }

    public async Task<T> GetOrSetAsync<T>(string key, Func<Task<T>> getItem, TimeSpan? expiration = null) where T : class
    {
        var cachedValue = await GetAsync<T>(key);
        if (cachedValue != null)
        {
            return cachedValue;
        }

        var item = await getItem();
        await SetAsync(key, item, expiration);
        return item;
    }
}

// Cache key helper class
public static class CacheKeys
{
    public static class Leagues
    {
        public const string PublicLeagues = "leagues:public:{0}:{1}"; // page, pageSize
        public const string UserLeagues = "leagues:user:{0}"; // userId
        public const string LeagueById = "leagues:id:{0}"; // leagueId
        public const string LeagueStandings = "leagues:standings:{0}"; // leagueId
        public const string LeagueStatistics = "leagues:statistics:{0}"; // leagueId
    }

    public static class Sessions
    {
        public const string UserSessions = "sessions:user:{0}:{1}:{2}:{3}"; // userId, status, page, pageSize
        public const string SessionById = "sessions:id:{0}"; // sessionId
        public const string DashboardData = "sessions:dashboard:{0}"; // userId
    }

    public static class Statistics
    {
        public const string UserStatistics = "statistics:user:{0}:{1}"; // userId, period
        public const string UserPerformanceTrends = "statistics:trends:{0}:{1}"; // userId, days
        public const string Leaderboard = "statistics:leaderboard:{0}:{1}"; // type, limit
    }

    public static class Shop
    {
        public const string Products = "shop:products:{0}:{1}:{2}:{3}"; // category, search, page, pageSize
        public const string ProductById = "shop:product:{0}"; // productId
        public const string FeaturedProducts = "shop:featured";
    }

    public static class OilPatterns
    {
        public const string PublicPatterns = "patterns:public:{0}:{1}:{2}"; // type, page, pageSize
        public const string UserPatterns = "patterns:user:{0}"; // userId
        public const string PatternById = "patterns:id:{0}"; // patternId
        public const string PatternStatistics = "patterns:statistics:{0}"; // patternId
    }

    // Cache expiration times
    public static class Expiration
    {
        public static readonly TimeSpan Short = TimeSpan.FromMinutes(5);
        public static readonly TimeSpan Medium = TimeSpan.FromMinutes(30);
        public static readonly TimeSpan Long = TimeSpan.FromHours(2);
        public static readonly TimeSpan VeryLong = TimeSpan.FromHours(24);
    }
}