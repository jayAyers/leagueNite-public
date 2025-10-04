using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Services;

public class StatisticsService : IStatisticsService
{
    private readonly LeagueNiteDbContext _context;

    public StatisticsService(LeagueNiteDbContext context)
    {
        _context = context;
    }

    public async Task<object> GetUserStatisticsAsync(string userId, string period)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return new { error = "User not found" };
        }

        // Calculate date range based on period
        var startDate = period.ToLower() switch
        {
            "week" => DateTime.UtcNow.AddDays(-7),
            "month" => DateTime.UtcNow.AddDays(-30),
            "quarter" => DateTime.UtcNow.AddDays(-90),
            "year" => DateTime.UtcNow.AddDays(-365),
            "all" => DateTime.MinValue,
            _ => DateTime.UtcNow.AddDays(-30) // Default to month
        };

        var userGames = await _context.Games
            .Where(g => g.UserId == userId && 
                       g.Status == "Completed" && 
                       g.FinalScore.HasValue &&
                       g.CreatedAt >= startDate)
            .Include(g => g.Session)
            .OrderByDescending(g => g.CreatedAt)
            .ToListAsync();

        if (!userGames.Any())
        {
            return new
            {
                userId,
                userName = $"{user.FirstName} {user.LastName}",
                period,
                message = "No completed games found for this period",
                statistics = new
                {
                    totalGames = 0,
                    average = 0m,
                    highGame = 0,
                    highSeries = 0
                }
            };
        }

        // Calculate basic statistics
        var scores = userGames.Select(g => g.FinalScore!.Value).ToList();
        var totalGames = userGames.Count;
        var totalPinfall = scores.Sum();
        var average = totalPinfall / totalGames;
        var highGame = scores.Max();

        // Calculate series (groups of 3+ consecutive games)
        var sessions = userGames.GroupBy(g => g.SessionId).ToList();
        var seriesScores = sessions
            .Where(s => s.Count() >= 3)
            .Select(s => s.Take(3).Sum(g => g.FinalScore!.Value))
            .ToList();
        var highSeries = seriesScores.Any() ? seriesScores.Max() : 0;

        // Strike and spare calculations
        var totalStrikes = userGames.Sum(g => g.Strikes);
        var totalSpares = userGames.Sum(g => g.Spares);
        var totalSplits = userGames.Sum(g => g.SplitCount);
        var totalFrames = totalGames * 10;
        var strikePercentage = totalFrames > 0 ? (decimal)totalStrikes / totalFrames * 100 : 0;
        var sparePercentage = totalFrames > 0 ? (decimal)totalSpares / totalFrames * 100 : 0;

        // Performance metrics
        var games200Plus = scores.Count(s => s >= 200);
        var games250Plus = scores.Count(s => s >= 250);
        var games300 = scores.Count(s => s == 300);

        // Consistency metrics
        var standardDeviation = CalculateStandardDeviation(scores.Select(s => (double)s).ToList());
        var consistency = standardDeviation < 15 ? "Excellent" :
                         standardDeviation < 25 ? "Good" :
                         standardDeviation < 35 ? "Average" : "Needs Improvement";

        // Recent trend (last 10 games vs previous 10)
        var recentGames = userGames.Take(10).Select(g => g.FinalScore!.Value).ToList();
        var previousGames = userGames.Skip(10).Take(10).Select(g => g.FinalScore!.Value).ToList();
        var trend = "Stable";
        if (recentGames.Count >= 5 && previousGames.Count >= 5)
        {
            var recentAvg = recentGames.Average();
            var previousAvg = previousGames.Average();
            var difference = recentAvg - previousAvg;
            
            trend = difference > 5 ? "Improving" :
                   difference < -5 ? "Declining" : "Stable";
        }

        // Game-by-game breakdown for charts
        var gameHistory = userGames
            .OrderBy(g => g.CreatedAt)
            .Select(g => new
            {
                gameId = g.Id,
                date = g.CreatedAt.ToString("yyyy-MM-dd"),
                score = g.FinalScore!.Value,
                strikes = g.Strikes,
                spares = g.Spares,
                splits = g.SplitCount,
                sessionName = g.Session?.Name ?? "Unknown"
            })
            .ToList();

        // Weekly aggregation for trend charts
        var weeklyStats = userGames
            .GroupBy(g => new
            {
                Year = g.CreatedAt.Year,
                Week = System.Globalization.CultureInfo.CurrentCulture.Calendar.GetWeekOfYear(
                    g.CreatedAt,
                    System.Globalization.CalendarWeekRule.FirstDay,
                    DayOfWeek.Monday)
            })
            .Select(group => new
            {
                week = $"{group.Key.Year}-W{group.Key.Week:D2}",
                gamesPlayed = group.Count(),
                averageScore = Math.Round(group.Average(g => g.FinalScore!.Value), 2),
                highScore = group.Max(g => g.FinalScore!.Value),
                totalStrikes = group.Sum(g => g.Strikes),
                totalSpares = group.Sum(g => g.Spares)
            })
            .OrderBy(w => w.week)
            .ToList();

        return new
        {
            userId,
            userName = $"{user.FirstName} {user.LastName}",
            period,
            dateRange = new
            {
                start = startDate == DateTime.MinValue ? "All Time" : startDate.ToString("yyyy-MM-dd"),
                end = DateTime.UtcNow.ToString("yyyy-MM-dd")
            },
            statistics = new
            {
                totalGames,
                totalPinfall,
                average = Math.Round((decimal)average, 2),
                highGame,
                highSeries,
                totalStrikes,
                totalSpares,
                totalSplits,
                strikePercentage = Math.Round(strikePercentage, 2),
                sparePercentage = Math.Round(sparePercentage, 2),
                games200Plus,
                games250Plus,
                games300,
                standardDeviation = Math.Round(standardDeviation, 2),
                consistency,
                trend
            },
            performance = new
            {
                bestStreak = CalculateBestStreak(scores.Select(s => (decimal)s).ToList()),
                worstStreak = CalculateWorstStreak(scores.Select(s => (decimal)s).ToList()),
                improvementRate = CalculateImprovementRate(gameHistory),
                averageByDay = CalculateAverageByDayOfWeek(userGames)
            },
            gameHistory,
            weeklyTrends = weeklyStats,
            lastCalculated = DateTime.UtcNow
        };
    }

    public async Task<object> CalculateUserAverageAsync(string userId)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return new { error = "User not found" };
        }

        var allGames = await _context.Games
            .Where(g => g.UserId == userId && g.Status == "Completed" && g.FinalScore.HasValue)
            .OrderBy(g => g.CreatedAt)
            .ToListAsync();

        if (!allGames.Any())
        {
            return new
            {
                userId,
                currentAverage = 0m,
                handicap = 0,
                gamesPlayed = 0,
                message = "No completed games found"
            };
        }

        // Calculate different types of averages
        var allTimeAverage = allGames.Average(g => g.FinalScore!.Value);
        
        // Last 21 games average (standard for league play)
        var recentGames = allGames.TakeLast(21).ToList();
        var recentAverage = recentGames.Average(g => g.FinalScore!.Value);

        // Current season average (if user is in active leagues)
        var currentSeasonGames = await _context.Games
            .Where(g => g.UserId == userId && 
                       g.Status == "Completed" && 
                       g.FinalScore.HasValue &&
                       g.Session != null &&
                       g.Session.League != null &&
                       g.Session.League.StartDate <= DateTime.UtcNow &&
                       g.Session.League.EndDate >= DateTime.UtcNow)
            .ToListAsync();

        var seasonAverage = currentSeasonGames.Any() ? 
            currentSeasonGames.Average(g => g.FinalScore!.Value) : allTimeAverage;

        // Calculate handicap (typically 90% of 200 minus average)
        var handicap = Math.Max(0, (int)Math.Round((200 - (double)recentAverage) * 0.9));

        // Update user's stored average
        user.AverageScore = (decimal?)recentAverage;
        user.HandicapScore = handicap;
        await _context.SaveChangesAsync();

        return new
        {
            userId,
            userName = $"{user.FirstName} {user.LastName}",
            averages = new
            {
                allTime = Math.Round(allTimeAverage, 2),
                recent21Games = Math.Round(recentAverage, 2),
                currentSeason = Math.Round(seasonAverage, 2)
            },
            handicap,
            gamesPlayed = allGames.Count,
            recentGamesCount = recentGames.Count,
            seasonGamesCount = currentSeasonGames.Count,
            lastUpdated = DateTime.UtcNow
        };
    }

    public async Task<object> GetUserPerformanceTrendsAsync(string userId, int days)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return new { error = "User not found" };
        }

        var startDate = DateTime.UtcNow.AddDays(-days);
        var games = await _context.Games
            .Where(g => g.UserId == userId && 
                       g.Status == "Completed" && 
                       g.FinalScore.HasValue &&
                       g.CreatedAt >= startDate)
            .OrderBy(g => g.CreatedAt)
            .ToListAsync();

        if (!games.Any())
        {
            return new
            {
                userId,
                days,
                message = "No games found in the specified period"
            };
        }

        // Daily trends
        var dailyTrends = games
            .GroupBy(g => g.CreatedAt.Date)
            .Select(group => new
            {
                date = group.Key.ToString("yyyy-MM-dd"),
                gamesPlayed = group.Count(),
                averageScore = Math.Round(group.Average(g => g.FinalScore!.Value), 2),
                highScore = group.Max(g => g.FinalScore!.Value),
                lowScore = group.Min(g => g.FinalScore!.Value),
                totalStrikes = group.Sum(g => g.Strikes),
                totalSpares = group.Sum(g => g.Spares),
                consistency = CalculateStandardDeviation(group.Select(g => (double)g.FinalScore!.Value).ToList())
            })
            .OrderBy(d => d.date)
            .ToList();

        // Moving averages
        var movingAverages = CalculateMovingAverages(games.Select(g => (decimal)g.FinalScore!.Value).ToList(), 5);

        // Performance indicators
        var totalGames = games.Count;
        var averageScore = games.Average(g => g.FinalScore!.Value);
        var improvement = CalculateLinearTrend(games.Select(g => (decimal)g.FinalScore!.Value).ToList());

        return new
        {
            userId,
            userName = $"{user.FirstName} {user.LastName}",
            period = new
            {
                days,
                startDate = startDate.ToString("yyyy-MM-dd"),
                endDate = DateTime.UtcNow.ToString("yyyy-MM-dd")
            },
            summary = new
            {
                totalGames,
                averageScore = Math.Round(averageScore, 2),
                improvement = Math.Round(improvement, 2),
                trend = improvement > 1 ? "Improving" : improvement < -1 ? "Declining" : "Stable"
            },
            dailyTrends,
            movingAverages = movingAverages.Select((avg, index) => new
            {
                gameNumber = index + 1,
                movingAverage = Math.Round(avg, 2)
            }),
            lastCalculated = DateTime.UtcNow
        };
    }

    public async Task<object> GetLeaderboardAsync(string type, int limit)
    {
        var leaderboard = type.ToLower() switch
        {
            "average" => await GetAverageLeaderboard(limit),
            "highgame" => await GetHighGameLeaderboard(limit),
            "highseries" => await GetHighSeriesLeaderboard(limit),
            "strikes" => await GetStrikesLeaderboard(limit),
            "improvement" => await GetImprovementLeaderboard(limit),
            _ => await GetAverageLeaderboard(limit)
        };

        return new
        {
            type,
            limit,
            leaderboard,
            lastUpdated = DateTime.UtcNow
        };
    }

    public async Task<(bool Success, string Message)> RecalculateStatisticsAsync(string userId)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return (false, "User not found");
        }

        try
        {
            // Recalculate user averages
            await CalculateUserAverageAsync(userId);

            // Update or create statistics record
            var existingStats = await _context.Statistics
                .FirstOrDefaultAsync(s => s.UserId == userId && s.Period == "AllTime");

            var allGames = await _context.Games
                .Where(g => g.UserId == userId && g.Status == "Completed" && g.FinalScore.HasValue)
                .ToListAsync();

            if (!allGames.Any())
            {
                return (true, "No games found to calculate statistics from");
            }

            var scores = allGames.Select(g => g.FinalScore!.Value).ToList();
            var totalGames = allGames.Count;
            var totalPinfall = scores.Sum();
            var average = totalPinfall / totalGames;
            var highGame = scores.Max();

            // Calculate high series
            var sessions = allGames.GroupBy(g => g.SessionId).ToList();
            var seriesScores = sessions
                .Where(s => s.Count() >= 3)
                .Select(s => s.Take(3).Sum(g => g.FinalScore!.Value))
                .ToList();
            var highSeries = seriesScores.Any() ? seriesScores.Max() : 0;

            var totalStrikes = allGames.Sum(g => g.Strikes);
            var totalSpares = allGames.Sum(g => g.Spares);
            var totalSplits = allGames.Sum(g => g.SplitCount);
            var totalFrames = totalGames * 10;

            var strikePercentage = totalFrames > 0 ? (decimal)totalStrikes / totalFrames * 100 : 0;
            var sparePercentage = totalFrames > 0 ? (decimal)totalSpares / totalFrames * 100 : 0;
            var firstBallAverage = allGames.Any() ? 
                allGames.Average(g => (g.FinalScore!.Value - (g.Spares * 10)) / 10m) : 0;

            var games200Plus = scores.Count(s => s >= 200);
            var games250Plus = scores.Count(s => s >= 250);
            var games300 = scores.Count(s => s == 300);

            if (existingStats == null)
            {
                var newStats = new Statistics
                {
                    UserId = userId,
                    Period = "AllTime",
                    TotalGames = totalGames,
                    TotalPinfall = (int)totalPinfall,
                    Average = average,
                    HighGame = (int)highGame,
                    HighSeries = (int)highSeries,
                    TotalStrikes = totalStrikes,
                    TotalSpares = totalSpares,
                    TotalSplits = (int)totalSplits,
                    StrikePercentage = strikePercentage,
                    SparePercentage = sparePercentage,
                    FirstBallAverage = firstBallAverage,
                    Games200Plus = games200Plus,
                    Games250Plus = games250Plus,
                    Games300 = games300,
                    LastCalculated = DateTime.UtcNow
                };

                _context.Statistics.Add(newStats);
            }
            else
            {
                existingStats.TotalGames = totalGames;
                existingStats.TotalPinfall = (int)totalPinfall;
                existingStats.Average = average;
                existingStats.HighGame = (int)highGame;
                existingStats.HighSeries = (int)highSeries;
                existingStats.TotalStrikes = totalStrikes;
                existingStats.TotalSpares = totalSpares;
                existingStats.TotalSplits = (int)totalSplits;
                existingStats.StrikePercentage = strikePercentage;
                existingStats.SparePercentage = sparePercentage;
                existingStats.FirstBallAverage = firstBallAverage;
                existingStats.Games200Plus = games200Plus;
                existingStats.Games250Plus = games250Plus;
                existingStats.Games300 = games300;
                existingStats.LastCalculated = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return (true, "Statistics recalculated successfully");
        }
        catch (Exception ex)
        {
            return (false, $"Error recalculating statistics: {ex.Message}");
        }
    }

    // Helper methods

    private static double CalculateStandardDeviation(List<double> values)
    {
        if (!values.Any()) return 0;
        
        var average = values.Average();
        var sumOfSquares = values.Sum(x => Math.Pow(x - average, 2));
        return Math.Sqrt(sumOfSquares / values.Count);
    }

    private static int CalculateBestStreak(List<decimal> scores)
    {
        if (!scores.Any()) return 0;
        
        var average = scores.Average();
        var currentStreak = 0;
        var bestStreak = 0;

        foreach (var score in scores)
        {
            if (score >= average)
            {
                currentStreak++;
                bestStreak = Math.Max(bestStreak, currentStreak);
            }
            else
            {
                currentStreak = 0;
            }
        }

        return bestStreak;
    }

    private static int CalculateWorstStreak(List<decimal> scores)
    {
        if (!scores.Any()) return 0;
        
        var average = scores.Average();
        var currentStreak = 0;
        var worstStreak = 0;

        foreach (var score in scores)
        {
            if (score < average)
            {
                currentStreak++;
                worstStreak = Math.Max(worstStreak, currentStreak);
            }
            else
            {
                currentStreak = 0;
            }
        }

        return worstStreak;
    }

    private static double CalculateImprovementRate(IEnumerable<object> gameHistory)
    {
        // Simple linear regression slope calculation
        var games = gameHistory.ToList();
        if (games.Count < 2) return 0;

        // This would need to access the score property - simplified for now
        return 0; // Placeholder
    }

    private static Dictionary<string, decimal> CalculateAverageByDayOfWeek(List<Game> games)
    {
        return games
            .GroupBy(g => g.CreatedAt.DayOfWeek.ToString())
            .ToDictionary(
                group => group.Key,
                group => (decimal)Math.Round(group.Average(g => g.FinalScore!.Value), 2)
            );
    }

    private static List<decimal> CalculateMovingAverages(List<decimal> scores, int windowSize)
    {
        var movingAverages = new List<decimal>();
        
        for (int i = 0; i < scores.Count; i++)
        {
            var start = Math.Max(0, i - windowSize + 1);
            var window = scores.Skip(start).Take(i - start + 1);
            movingAverages.Add(window.Average());
        }

        return movingAverages;
    }

    private static double CalculateLinearTrend(List<decimal> scores)
    {
        if (scores.Count < 2) return 0;

        var n = scores.Count;
        var sumX = n * (n + 1) / 2; // Sum of 1, 2, 3, ..., n
        var sumY = (double)scores.Sum();
        var sumXY = scores.Select((score, index) => (index + 1) * (double)score).Sum();
        var sumXSquared = n * (n + 1) * (2 * n + 1) / 6; // Sum of 1², 2², 3², ..., n²

        var slope = (n * sumXY - sumX * sumY) / (n * sumXSquared - sumX * sumX);
        return slope;
    }

    private async Task<List<object>> GetAverageLeaderboard(int limit)
    {
        return await _context.Users
            .Where(u => u.IsActive && u.AverageScore > 0)
            .OrderByDescending(u => u.AverageScore)
            .Take(limit)
            .Select(u => new
            {
                userId = u.Id,
                name = $"{u.FirstName} {u.LastName}",
                average = u.AverageScore,
                gamesPlayed = u.Games.Count(g => g.Status == "Completed")
            })
            .ToListAsync<object>();
    }

    private async Task<List<object>> GetHighGameLeaderboard(int limit)
    {
        return await _context.Games
            .Where(g => g.Status == "Completed" && g.FinalScore.HasValue)
            .Include(g => g.User)
            .OrderByDescending(g => g.FinalScore)
            .Take(limit)
            .Select(g => new
            {
                userId = g.UserId,
                name = $"{g.User.FirstName} {g.User.LastName}",
                score = g.FinalScore,
                date = g.CreatedAt.ToString("yyyy-MM-dd")
            })
            .ToListAsync<object>();
    }

    private async Task<List<object>> GetHighSeriesLeaderboard(int limit)
    {
        return await _context.Sessions
            .Where(s => s.HighSeries.HasValue && s.HighSeries > 0)
            .Include(s => s.User)
            .OrderByDescending(s => s.HighSeries)
            .Take(limit)
            .Select(s => new
            {
                userId = s.UserId,
                name = $"{s.User.FirstName} {s.User.LastName}",
                series = s.HighSeries,
                date = s.ScheduledDate.ToString("yyyy-MM-dd")
            })
            .ToListAsync<object>();
    }

    private async Task<List<object>> GetStrikesLeaderboard(int limit)
    {
        return await _context.Users
            .Where(u => u.IsActive)
            .Select(u => new
            {
                userId = u.Id,
                name = $"{u.FirstName} {u.LastName}",
                totalStrikes = u.Games
                    .Where(g => g.Status == "Completed")
                    .Sum(g => g.Strikes),
                gamesPlayed = u.Games.Count(g => g.Status == "Completed"),
                strikeRate = u.Games.Any(g => g.Status == "Completed") ?
                    (double)u.Games.Where(g => g.Status == "Completed").Sum(g => g.Strikes) /
                    (u.Games.Count(g => g.Status == "Completed") * 10) * 100 : 0
            })
            .OrderByDescending(u => u.totalStrikes)
            .Take(limit)
            .ToListAsync<object>();
    }

    private async Task<List<object>> GetImprovementLeaderboard(int limit)
    {
        var users = await _context.Users
            .Where(u => u.IsActive)
            .Include(u => u.Games.Where(g => g.Status == "Completed" && g.FinalScore.HasValue))
            .Where(u => u.Games.Count >= 10) // Minimum games for improvement calculation
            .ToListAsync();

        var improvements = users.Select(u =>
        {
            var games = u.Games.OrderBy(g => g.CreatedAt).ToList();
            var firstHalf = games.Take(games.Count / 2).Average(g => g.FinalScore!.Value);
            var secondHalf = games.Skip(games.Count / 2).Average(g => g.FinalScore!.Value);
            var improvement = secondHalf - firstHalf;

            return new
            {
                userId = u.Id,
                name = $"{u.FirstName} {u.LastName}",
                improvement = Math.Round(improvement, 2),
                gamesPlayed = games.Count,
                currentAverage = u.AverageScore
            };
        })
        .OrderByDescending(u => u.improvement)
        .Take(limit)
        .ToList<object>();

        return improvements;
    }
}