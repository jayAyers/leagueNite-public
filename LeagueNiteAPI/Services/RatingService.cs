using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LeagueNiteAPI.Services;

public class RatingService : IRatingService
{
    private readonly LeagueNiteDbContext _context;
    private readonly ILogger<RatingService> _logger;

    // ELO Rating System Configuration
    private const int BaseRating = 1200;
    private const int KFactor = 32;
    
    private readonly Dictionary<string, double> MatchMultipliers = new()
    {
        { "Casual", 0.5 },
        { "Regular", 1.0 },
        { "Tournament", 1.5 },
        { "Championship", 2.0 }
    };

    public RatingService(LeagueNiteDbContext context, ILogger<RatingService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<RatingMatch> ProcessMatchResultAsync(
        string winnerId, 
        string loserId, 
        int winnerScore, 
        int loserScore, 
        string matchType = "Regular",
        int? winnerGameId = null,
        int? loserGameId = null,
        string? matchNotes = null)
    {
        var winner = await _context.Users.FindAsync(winnerId);
        var loser = await _context.Users.FindAsync(loserId);

        if (winner == null || loser == null)
            throw new ArgumentException("Winner or loser not found");

        // Store ratings before match
        var winnerRatingBefore = winner.CurrentRating;
        var loserRatingBefore = loser.CurrentRating;

        // Calculate expected scores
        var winnerExpectedScore = CalculateExpectedScore(winner.CurrentRating, loser.CurrentRating);
        var loserExpectedScore = 1 - winnerExpectedScore;

        // Calculate rating changes
        var multiplier = MatchMultipliers.GetValueOrDefault(matchType, 1.0);
        var baseChange = KFactor * (1 - winnerExpectedScore);
        
        // Check for upset
        var isUpset = winner.CurrentRating < loser.CurrentRating && 
                     (loser.CurrentRating - winner.CurrentRating) > 200;
        var upsetMultiplier = isUpset ? 1.5 : 1.0;
        
        var winnerGain = (int)Math.Round(baseChange * multiplier * upsetMultiplier);
        var loserLoss = (int)Math.Round(baseChange * multiplier * 0.8); // Softer loss penalty

        // Apply streak bonus
        var streakBonus = 0;
        if (winner.CurrentStreak >= 3)
        {
            streakBonus = Math.Min((winner.CurrentStreak - 2) * 5, 25);
        }

        // Update ratings
        winner.CurrentRating += winnerGain + streakBonus;
        loser.CurrentRating -= loserLoss;

        // Update highest rating if applicable
        if (winner.CurrentRating > winner.HighestRating)
            winner.HighestRating = winner.CurrentRating;

        // Update match statistics
        winner.TotalMatches++;
        winner.Wins++;
        winner.CurrentStreak++;
        winner.LastMatchDate = DateTime.UtcNow;

        loser.TotalMatches++;
        loser.Losses++;
        loser.CurrentStreak = 0;
        loser.LastMatchDate = DateTime.UtcNow;

        // Update longest streaks
        if (winner.CurrentStreak > winner.LongestStreak)
            winner.LongestStreak = winner.CurrentStreak;

        // Update biggest upset
        if (isUpset)
        {
            var upsetMagnitude = Math.Abs(winnerRatingBefore - loserRatingBefore);
            if (upsetMagnitude > winner.BiggestUpset)
                winner.BiggestUpset = upsetMagnitude;
        }

        // Create rating match record
        var ratingMatch = new RatingMatch
        {
            WinnerId = winnerId,
            LoserId = loserId,
            WinnerScore = winnerScore,
            LoserScore = loserScore,
            WinnerRatingBefore = winnerRatingBefore,
            LoserRatingBefore = loserRatingBefore,
            WinnerRatingAfter = winner.CurrentRating,
            LoserRatingAfter = loser.CurrentRating,
            WinnerRatingChange = winnerGain + streakBonus,
            LoserRatingChange = loserLoss,
            MatchType = matchType,
            IsUpset = isUpset,
            UpsetMagnitude = isUpset ? Math.Abs(winnerRatingBefore - loserRatingBefore) : 0,
            StreakBonus = streakBonus > 0 ? streakBonus : null,
            MatchNotes = matchNotes,
            WinnerGameId = winnerGameId,
            LoserGameId = loserGameId,
            MatchDate = DateTime.UtcNow
        };

        _context.RatingMatches.Add(ratingMatch);
        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Rating match processed: {Winner} ({WinnerRatingBefore}→{WinnerRatingAfter}) vs {Loser} ({LoserRatingBefore}→{LoserRatingAfter})",
            winner.FullName, winnerRatingBefore, winner.CurrentRating,
            loser.FullName, loserRatingBefore, loser.CurrentRating);

        return ratingMatch;
    }

    public async Task<List<ApplicationUser>> GetLeaderboardAsync(int top = 50)
    {
        return await _context.Users
            .Where(u => u.IsActive && u.TotalMatches > 0)
            .OrderByDescending(u => u.CurrentRating)
            .ThenByDescending(u => u.WinRate)
            .Take(top)
            .ToListAsync();
    }

    public async Task<List<RatingMatch>> GetMatchHistoryAsync(string userId, int limit = 20)
    {
        return await _context.RatingMatches
            .Include(rm => rm.Winner)
            .Include(rm => rm.Loser)
            .Where(rm => rm.WinnerId == userId || rm.LoserId == userId)
            .OrderByDescending(rm => rm.MatchDate)
            .Take(limit)
            .ToListAsync();
    }

    public async Task<ApplicationUser?> GetUserRatingAsync(string userId)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u => u.Id == userId);
    }

    public async Task<List<RatingMatch>> GetRecentUpsetsAsync(int limit = 10)
    {
        return await _context.RatingMatches
            .Include(rm => rm.Winner)
            .Include(rm => rm.Loser)
            .Where(rm => rm.IsUpset)
            .OrderByDescending(rm => rm.MatchDate)
            .Take(limit)
            .ToListAsync();
    }

    public async Task<Dictionary<string, object>> GetRatingStatsAsync()
    {
        var totalUsers = await _context.Users.CountAsync(u => u.IsActive);
        var activePlayers = await _context.Users.CountAsync(u => u.IsActive && u.TotalMatches > 0);
        var totalMatches = await _context.RatingMatches.CountAsync();
        var totalUpsets = await _context.RatingMatches.CountAsync(rm => rm.IsUpset);
        var avgRating = await _context.Users
            .Where(u => u.IsActive && u.TotalMatches > 0)
            .AverageAsync(u => u.CurrentRating);

        return new Dictionary<string, object>
        {
            { "TotalUsers", totalUsers },
            { "ActivePlayers", activePlayers },
            { "TotalMatches", totalMatches },
            { "TotalUpsets", totalUpsets },
            { "AverageRating", Math.Round(avgRating, 0) },
            { "UpsetRate", totalMatches > 0 ? Math.Round((double)totalUpsets / totalMatches * 100, 1) : 0 }
        };
    }

    private double CalculateExpectedScore(int playerRating, int opponentRating)
    {
        return 1.0 / (1.0 + Math.Pow(10, (opponentRating - playerRating) / 400.0));
    }
} 