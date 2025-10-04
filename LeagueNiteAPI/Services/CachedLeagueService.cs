using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Services;

public class CachedLeagueService : ILeagueService
{
    private readonly ILeagueService _leagueService;
    private readonly ICachingService _cachingService;
    private readonly ILogger<CachedLeagueService> _logger;

    public CachedLeagueService(
        ILeagueService leagueService, 
        ICachingService cachingService,
        ILogger<CachedLeagueService> logger)
    {
        _leagueService = leagueService;
        _cachingService = cachingService;
        _logger = logger;
    }

    public async Task<object> GetPublicLeaguesAsync(int page, int pageSize)
    {
        var cacheKey = string.Format(CacheKeys.Leagues.PublicLeagues, page, pageSize);
        
        return await _cachingService.GetOrSetAsync(cacheKey, async () =>
        {
            _logger.LogInformation("Cache miss for public leagues - fetching from database");
            return await _leagueService.GetPublicLeaguesAsync(page, pageSize);
        }, CacheKeys.Expiration.Medium);
    }

    public async Task<object> GetUserLeaguesAsync(string userId)
    {
        var cacheKey = string.Format(CacheKeys.Leagues.UserLeagues, userId);
        
        return await _cachingService.GetOrSetAsync(cacheKey, async () =>
        {
            _logger.LogInformation("Cache miss for user leagues - fetching from database for user {UserId}", userId);
            return await _leagueService.GetUserLeaguesAsync(userId);
        }, CacheKeys.Expiration.Medium);
    }

    public async Task<object?> GetLeagueByIdAsync(int leagueId)
    {
        var cacheKey = string.Format(CacheKeys.Leagues.LeagueById, leagueId);
        
        return await _cachingService.GetOrSetAsync(cacheKey, async () =>
        {
            _logger.LogInformation("Cache miss for league by ID - fetching from database for league {LeagueId}", leagueId);
            return await _leagueService.GetLeagueByIdAsync(leagueId);
        }, CacheKeys.Expiration.Long);
    }

    public async Task<LeagueResponseDto> CreateLeagueAsync(CreateLeagueDto createLeagueDto, string userId)
    {
        // Create league (no caching needed for create operations)
        var result = await _leagueService.CreateLeagueAsync(createLeagueDto, userId);
        
        // Invalidate related caches
        await InvalidateLeagueCaches(userId);
        
        return result;
    }

    public async Task<(bool Success, string Message)> JoinLeagueAsync(int leagueId, string userId)
    {
        var result = await _leagueService.JoinLeagueAsync(leagueId, userId);
        
        if (result.Success)
        {
            // Invalidate caches when user joins a league
            await InvalidateLeagueCaches(userId, leagueId);
        }
        
        return result;
    }

    public async Task<(bool Success, string Message)> LeaveLeagueAsync(int leagueId, string userId)
    {
        var result = await _leagueService.LeaveLeagueAsync(leagueId, userId);
        
        if (result.Success)
        {
            // Invalidate caches when user leaves a league
            await InvalidateLeagueCaches(userId, leagueId);
        }
        
        return result;
    }

    public async Task<object> GetLeagueStandingsAsync(int leagueId)
    {
        var cacheKey = string.Format(CacheKeys.Leagues.LeagueStandings, leagueId);
        
        return await _cachingService.GetOrSetAsync(cacheKey, async () =>
        {
            _logger.LogInformation("Cache miss for league standings - fetching from database for league {LeagueId}", leagueId);
            return await _leagueService.GetLeagueStandingsAsync(leagueId);
        }, CacheKeys.Expiration.Short); // Standings change frequently, so short cache
    }

    public async Task<object> GetLeagueStatisticsAsync(int leagueId)
    {
        var cacheKey = string.Format(CacheKeys.Leagues.LeagueStatistics, leagueId);
        
        return await _cachingService.GetOrSetAsync(cacheKey, async () =>
        {
            _logger.LogInformation("Cache miss for league statistics - fetching from database for league {LeagueId}", leagueId);
            return await _leagueService.GetLeagueStatisticsAsync(leagueId);
        }, CacheKeys.Expiration.Medium);
    }

    private async Task InvalidateLeagueCaches(string userId, int? leagueId = null)
    {
        try
        {
            // Invalidate user-specific league cache
            var userLeaguesCacheKey = string.Format(CacheKeys.Leagues.UserLeagues, userId);
            await _cachingService.RemoveAsync(userLeaguesCacheKey);

            if (leagueId.HasValue)
            {
                // Invalidate specific league caches
                var leagueByIdCacheKey = string.Format(CacheKeys.Leagues.LeagueById, leagueId.Value);
                var standingsCacheKey = string.Format(CacheKeys.Leagues.LeagueStandings, leagueId.Value);
                var statisticsCacheKey = string.Format(CacheKeys.Leagues.LeagueStatistics, leagueId.Value);

                await _cachingService.RemoveAsync(leagueByIdCacheKey);
                await _cachingService.RemoveAsync(standingsCacheKey);
                await _cachingService.RemoveAsync(statisticsCacheKey);
            }

            // Note: For public leagues, we could invalidate all pages, but for simplicity
            // we'll let them expire naturally. In production, consider implementing
            // pattern-based cache invalidation for Redis.

            _logger.LogInformation("Invalidated league caches for user {UserId} and league {LeagueId}", userId, leagueId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error invalidating league caches for user {UserId} and league {LeagueId}", userId, leagueId);
        }
    }
}