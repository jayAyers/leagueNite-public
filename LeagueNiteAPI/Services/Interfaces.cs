using LeagueNiteAPI.Models;
using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Services;

public interface ISessionService
{
    Task<object> GetUserSessionsAsync(string userId, string? status, int page, int pageSize);
    Task<object?> GetSessionByIdAsync(int sessionId, string userId);
    Task<object?> GetSessionForScoringAsync(int sessionId);
    Task<SessionResponseDto> CreateSessionAsync(CreateSessionDto createSessionDto, string userId);
    Task<(bool Success, string Message, object? Session)> UpdateSessionAsync(int sessionId, UpdateSessionDto updateSessionDto, string userId);
    Task<(bool Success, string Message, object? Session)> StartSessionAsync(int sessionId, string userId);
    Task<(bool Success, string Message, object? Session)> EndSessionAsync(int sessionId, string userId);
    Task<(bool Success, string Message)> DeleteSessionAsync(int sessionId, string userId);
    Task<object> GetUserDashboardDataAsync(string userId);
}

public interface IScoringService
{
    Task<object> GetGamesBySessionAsync(int sessionId, string userId);
    Task<object?> GetGameByIdAsync(int gameId, string userId);
    Task<object> CreateGameAsync(CreateGameDto createGameDto, string userId);
    Task<(bool Success, string Message, object? Game)> UpdateGameScoreAsync(int gameId, UpdateGameScoreDto updateScoreDto, string userId);
    Task<(bool Success, string Message, object? Game)> CompleteGameAsync(int gameId, string userId);
    Task<object> GetFramesByGameAsync(int gameId, string userId);
    Task<(bool Success, string Message)> UpdateFrameAsync(int frameId, UpdateFrameDto updateFrameDto, string userId);
}

public interface ILeagueService
{
    Task<object> GetPublicLeaguesAsync(int page, int pageSize);
    Task<object> GetUserLeaguesAsync(string userId);
    Task<object?> GetLeagueByIdAsync(int leagueId);
    Task<LeagueResponseDto> CreateLeagueAsync(CreateLeagueDto createLeagueDto, string userId);
    Task<(bool Success, string Message)> JoinLeagueAsync(int leagueId, string userId);
    Task<(bool Success, string Message)> LeaveLeagueAsync(int leagueId, string userId);
    Task<object> GetLeagueStandingsAsync(int leagueId);
    Task<object> GetLeagueStatisticsAsync(int leagueId);
}

public interface IShopService
{
    Task<object> GetProductsAsync(string? category, string? search, int page, int pageSize);
    Task<object?> GetProductByIdAsync(int productId);
    Task<object> GetFeaturedProductsAsync();
    Task<object> GetCartItemsAsync(string userId);
    Task<(bool Success, string Message)> AddToCartAsync(AddToCartDto addToCartDto, string userId);
    Task<(bool Success, string Message)> UpdateCartItemAsync(int cartItemId, int quantity, string userId);
    Task<(bool Success, string Message)> RemoveFromCartAsync(int cartItemId, string userId);
    Task<(bool Success, string Message, object? Order)> CreateOrderAsync(CreateOrderDto createOrderDto, string userId);
    Task<object> GetUserOrdersAsync(string userId);
    Task<object?> GetOrderByIdAsync(int orderId, string userId);
}

public interface IOilPatternService
{
    Task<object> GetPublicPatternsAsync(string? type, int page, int pageSize);
    Task<object> GetUserPatternsAsync(string userId);
    Task<object?> GetPatternByIdAsync(int patternId);
    Task<OilPatternResponseDto> CreatePatternAsync(CreateOilPatternDto createPatternDto, string userId);
    Task<(bool Success, string Message, object? Pattern)> UpdatePatternAsync(int patternId, UpdateOilPatternDto updatePatternDto, string userId);
    Task<(bool Success, string Message)> DeletePatternAsync(int patternId, string userId);
    Task<object> GetPatternStatisticsAsync(int patternId);
}

public interface IStatisticsService
{
    Task<object> GetUserStatisticsAsync(string userId, string period);
    Task<object> CalculateUserAverageAsync(string userId);
    Task<object> GetUserPerformanceTrendsAsync(string userId, int days);
    Task<object> GetLeaderboardAsync(string type, int limit);
    Task<(bool Success, string Message)> RecalculateStatisticsAsync(string userId);
}