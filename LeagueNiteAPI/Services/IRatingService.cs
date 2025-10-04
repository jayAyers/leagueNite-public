using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Services;

public interface IRatingService
{
    Task<RatingMatch> ProcessMatchResultAsync(
        string winnerId, 
        string loserId, 
        int winnerScore, 
        int loserScore, 
        string matchType = "Regular",
        int? winnerGameId = null,
        int? loserGameId = null,
        string? matchNotes = null);

    Task<List<ApplicationUser>> GetLeaderboardAsync(int top = 50);
    Task<List<RatingMatch>> GetMatchHistoryAsync(string userId, int limit = 20);
    Task<ApplicationUser?> GetUserRatingAsync(string userId);
    Task<List<RatingMatch>> GetRecentUpsetsAsync(int limit = 10);
    Task<Dictionary<string, object>> GetRatingStatsAsync();
} 