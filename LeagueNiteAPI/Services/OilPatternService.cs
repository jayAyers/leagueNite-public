using Microsoft.EntityFrameworkCore;
using AutoMapper;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Models;
using System.Text.Json;

namespace LeagueNiteAPI.Services;

public class OilPatternService : IOilPatternService
{
    private readonly LeagueNiteDbContext _context;
    private readonly IMapper _mapper;

    public OilPatternService(LeagueNiteDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<object> GetPublicPatternsAsync(string? type, int page, int pageSize)
    {
        var skip = (page - 1) * pageSize;
        
        var query = _context.OilPatterns
            .Where(p => p.IsPublic && p.IsActive);

        // Apply type filter
        if (!string.IsNullOrEmpty(type))
        {
            query = query.Where(p => p.Type.ToLower() == type.ToLower());
        }

        var totalCount = await query.CountAsync();
        var patterns = await query
            .OrderByDescending(p => p.IsOfficial)
            .ThenByDescending(p => p.UsageCount)
            .ThenByDescending(p => p.CreatedAt)
            .Skip(skip)
            .Take(pageSize)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.Description,
                p.Type,
                p.LengthFeet,
                p.TotalVolume,
                p.Difficulty,
                p.HueValue,
                p.IsOfficial,
                p.CreatedBy,
                p.Tags,
                p.CreatedAt,
                p.UsageCount,
                p.AverageScore,
                p.GamesPlayed,
                PatternPreview = !string.IsNullOrEmpty(p.PatternData) ? 
                    GetPatternPreview(p.PatternData) : null,
                PopularityRank = p.UsageCount > 50 ? "High" : 
                               p.UsageCount > 20 ? "Medium" : "Low"
            })
            .ToListAsync();

        var availableTypes = await _context.OilPatterns
            .Where(p => p.IsPublic && p.IsActive)
            .Select(p => p.Type)
            .Distinct()
            .OrderBy(t => t)
            .ToListAsync();

        return new
        {
            patterns,
            totalCount,
            page,
            pageSize,
            totalPages = (int)Math.Ceiling((double)totalCount / pageSize),
            availableTypes,
            appliedFilters = new
            {
                type
            }
        };
    }

    public async Task<object> GetUserPatternsAsync(string userId)
    {
        var userPatterns = await _context.OilPatterns
            .Where(p => p.CreatedBy == userId && p.IsActive)
            .OrderByDescending(p => p.UpdatedAt)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.Description,
                p.Type,
                p.LengthFeet,
                p.TotalVolume,
                p.Difficulty,
                p.IsPublic,
                p.IsOfficial,
                p.Tags,
                p.CreatedAt,
                p.UpdatedAt,
                p.UsageCount,
                p.AverageScore,
                p.GamesPlayed,
                PatternPreview = !string.IsNullOrEmpty(p.PatternData) ? 
                    GetPatternPreview(p.PatternData) : null,
                RecentUsage = p.Games.Where(g => g.CreatedAt > DateTime.UtcNow.AddDays(-30)).Count()
            })
            .ToListAsync();

        var statistics = new
        {
            totalPatterns = userPatterns.Count,
            publicPatterns = userPatterns.Count(p => p.IsPublic),
            privatePatterns = userPatterns.Count(p => !p.IsPublic),
            totalUsage = userPatterns.Sum(p => p.UsageCount),
            averageScore = userPatterns.Where(p => p.AverageScore.HasValue).Any() ?
                userPatterns.Where(p => p.AverageScore.HasValue).Average(p => p.AverageScore!.Value) : 0,
            mostUsedPattern = userPatterns.OrderByDescending(p => p.UsageCount).FirstOrDefault()?.Name
        };

        return new
        {
            patterns = userPatterns,
            statistics
        };
    }

    public async Task<object?> GetPatternByIdAsync(int patternId)
    {
        var pattern = await _context.OilPatterns
            .Include(p => p.Games.Where(g => g.Status == "Completed").Take(20))
                .ThenInclude(g => g.User)
            .Include(p => p.LaneConditions.OrderByDescending(lc => lc.ConditionDate).Take(10))
            .FirstOrDefaultAsync(p => p.Id == patternId && p.IsActive);

        if (pattern == null)
        {
            return null;
        }

        var recentGames = pattern.Games
            .Where(g => g.FinalScore.HasValue)
            .OrderByDescending(g => g.CreatedAt)
            .Select(g => new
            {
                g.Id,
                PlayerName = $"{g.User.FirstName} {g.User.LastName}",
                g.FinalScore,
                g.Strikes,
                g.Spares,
                g.StartTime,
                g.EndTime
            })
            .ToList();

        var laneConditions = pattern.LaneConditions
            .Select(lc => new
            {
                lc.Id,
                lc.VenueName,
                lc.LaneNumber,
                lc.ConditionDate,
                lc.MaintenanceType,
                lc.Notes,
                lc.TechnicianName,
                lc.OilVolumeAdjustment,
                lc.LengthAdjustment
            })
            .ToList();

        return new
        {
            pattern.Id,
            pattern.Name,
            pattern.Description,
            pattern.Type,
            pattern.LengthFeet,
            pattern.TotalVolume,
            pattern.Difficulty,
            PatternData = !string.IsNullOrEmpty(pattern.PatternData) ?
                JsonSerializer.Deserialize<object>(pattern.PatternData) : null,
            WoodConditionData = !string.IsNullOrEmpty(pattern.WoodConditionData) ?
                JsonSerializer.Deserialize<object>(pattern.WoodConditionData) : null,
            pattern.HueValue,
            pattern.IsPublic,
            pattern.IsOfficial,
            pattern.CreatedBy,
            pattern.Tags,
            pattern.CreatedAt,
            pattern.UpdatedAt,
            Statistics = new
            {
                pattern.UsageCount,
                pattern.AverageScore,
                pattern.GamesPlayed,
                HighScore = recentGames.Any() ? recentGames.Max(g => g.FinalScore) : 0,
                LowScore = recentGames.Any() ? recentGames.Min(g => g.FinalScore) : 0,
                StrikeRate = recentGames.Any() ? 
                    Math.Round((double)recentGames.Sum(g => g.Strikes) / (recentGames.Count * 10) * 100, 2) : 0,
                SpareRate = recentGames.Any() ? 
                    Math.Round((double)recentGames.Sum(g => g.Spares) / (recentGames.Count * 10) * 100, 2) : 0
            },
            RecentGames = recentGames,
            LaneConditions = laneConditions
        };
    }

    public async Task<OilPatternResponseDto> CreatePatternAsync(CreateOilPatternDto createPatternDto, string userId)
    {
        // Validate pattern data JSON
        try
        {
            JsonSerializer.Deserialize<object>(createPatternDto.PatternData);
        }
        catch (JsonException)
        {
            throw new ArgumentException("Invalid pattern data format. Must be valid JSON.");
        }

        // Validate wood condition data if provided
        if (!string.IsNullOrEmpty(createPatternDto.WoodConditionData))
        {
            try
            {
                JsonSerializer.Deserialize<object>(createPatternDto.WoodConditionData);
            }
            catch (JsonException)
            {
                throw new ArgumentException("Invalid wood condition data format. Must be valid JSON.");
            }
        }

        // Check for duplicate pattern names by the same user
        var existingPattern = await _context.OilPatterns
            .FirstOrDefaultAsync(p => p.Name == createPatternDto.Name && 
                                    p.CreatedBy == userId && 
                                    p.IsActive);

        if (existingPattern != null)
        {
            throw new InvalidOperationException("You already have a pattern with this name. Please choose a different name.");
        }

        var pattern = _mapper.Map<OilPattern>(createPatternDto);
        pattern.CreatedBy = userId;
        pattern.IsOfficial = false; // User-created patterns are never official
        pattern.UsageCount = 0;

        _context.OilPatterns.Add(pattern);
        await _context.SaveChangesAsync();

        return new OilPatternResponseDto
        {
            Id = pattern.Id,
            Name = pattern.Name,
            Description = pattern.Description,
            Type = pattern.Type,
            Length = pattern.LengthFeet,
            Volume = pattern.TotalVolume,
            Difficulty = pattern.Difficulty,
            IsPublic = pattern.IsPublic,
            CreatedBy = pattern.CreatedBy,
            CreatedAt = pattern.CreatedAt
        };
    }

    public async Task<(bool Success, string Message, object? Pattern)> UpdatePatternAsync(int patternId, UpdateOilPatternDto updatePatternDto, string userId)
    {
        var pattern = await _context.OilPatterns
            .FirstOrDefaultAsync(p => p.Id == patternId && p.IsActive);

        if (pattern == null)
        {
            return (false, "Pattern not found", null);
        }

        // Only allow updates by pattern creator or admin
        if (pattern.CreatedBy != userId)
        {
            return (false, "You can only edit patterns you created", null);
        }

        // Validate pattern data JSON
        try
        {
            JsonSerializer.Deserialize<object>(updatePatternDto.PatternData);
        }
        catch (JsonException)
        {
            return (false, "Invalid pattern data format. Must be valid JSON.", null);
        }

        // Validate wood condition data if provided
        if (!string.IsNullOrEmpty(updatePatternDto.WoodConditionData))
        {
            try
            {
                JsonSerializer.Deserialize<object>(updatePatternDto.WoodConditionData);
            }
            catch (JsonException)
            {
                return (false, "Invalid wood condition data format. Must be valid JSON.", null);
            }
        }

        // Check for duplicate names (excluding current pattern)
        var duplicateName = await _context.OilPatterns
            .FirstOrDefaultAsync(p => p.Name == updatePatternDto.Name && 
                                    p.CreatedBy == userId && 
                                    p.Id != patternId &&
                                    p.IsActive);

        if (duplicateName != null)
        {
            return (false, "You already have another pattern with this name", null);
        }

        // Update pattern
        _mapper.Map(updatePatternDto, pattern);
        pattern.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var updatedPattern = new
        {
            pattern.Id,
            pattern.Name,
            pattern.Description,
            pattern.Type,
            pattern.LengthFeet,
            pattern.TotalVolume,
            pattern.Difficulty,
            pattern.IsPublic,
            pattern.Tags,
            pattern.UpdatedAt
        };

        return (true, "Pattern updated successfully", updatedPattern);
    }

    public async Task<(bool Success, string Message)> DeletePatternAsync(int patternId, string userId)
    {
        var pattern = await _context.OilPatterns
            .Include(p => p.Games)
            .FirstOrDefaultAsync(p => p.Id == patternId && p.IsActive);

        if (pattern == null)
        {
            return (false, "Pattern not found");
        }

        // Only allow deletion by pattern creator
        if (pattern.CreatedBy != userId)
        {
            return (false, "You can only delete patterns you created");
        }

        // Check if pattern is being used in any games
        if (pattern.Games.Any())
        {
            // Soft delete - mark as inactive instead of hard delete
            pattern.IsActive = false;
            pattern.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            
            return (true, "Pattern archived successfully. It remains visible in historical games.");
        }

        // Hard delete if no games reference it
        _context.OilPatterns.Remove(pattern);
        await _context.SaveChangesAsync();

        return (true, "Pattern deleted successfully");
    }

    public async Task<object> GetPatternStatisticsAsync(int patternId)
    {
        var pattern = await _context.OilPatterns
            .Include(p => p.Games.Where(g => g.Status == "Completed" && g.FinalScore.HasValue))
                .ThenInclude(g => g.User)
            .FirstOrDefaultAsync(p => p.Id == patternId && p.IsActive);

        if (pattern == null)
        {
            return new { error = "Pattern not found" };
        }

        var games = pattern.Games.Where(g => g.FinalScore.HasValue).ToList();

        if (!games.Any())
        {
            return new
            {
                patternId,
                patternName = pattern.Name,
                message = "No completed games found for this pattern",
                statistics = new
                {
                    totalGames = 0,
                    averageScore = 0,
                    highScore = 0,
                    lowScore = 0
                }
            };
        }

        // Calculate comprehensive statistics
        var scores = games.Select(g => (decimal)g.FinalScore!.Value).ToList();
        var strikes = games.Sum(g => g.Strikes);
        var spares = games.Sum(g => g.Spares);
        var totalFrames = games.Count * 10;

        // Score distribution
        var scoreRanges = new[]
        {
            new { Range = "0-99", Count = scores.Count(s => s < 100) },
            new { Range = "100-149", Count = scores.Count(s => s >= 100 && s < 150) },
            new { Range = "150-199", Count = scores.Count(s => s >= 150 && s < 200) },
            new { Range = "200-249", Count = scores.Count(s => s >= 200 && s < 250) },
            new { Range = "250-299", Count = scores.Count(s => s >= 250 && s < 300) },
            new { Range = "300", Count = scores.Count(s => s == 300) }
        };

        // Performance by player
        var playerStats = games
            .GroupBy(g => g.User)
            .Select(group => new
            {
                PlayerId = group.Key.Id,
                PlayerName = $"{group.Key.FirstName} {group.Key.LastName}",
                GamesPlayed = group.Count(),
                AverageScore = Math.Round(group.Average(g => g.FinalScore!.Value), 2),
                HighScore = group.Max(g => g.FinalScore!.Value),
                TotalStrikes = group.Sum(g => g.Strikes),
                TotalSpares = group.Sum(g => g.Spares)
            })
            .OrderByDescending(p => p.AverageScore)
            .Take(10)
            .ToList();

        // Weekly trends (last 12 weeks)
        var weeklyStats = games
            .Where(g => g.CreatedAt > DateTime.UtcNow.AddDays(-84)) // 12 weeks
            .GroupBy(g => new { 
                Year = g.CreatedAt.Year, 
                Week = System.Globalization.CultureInfo.CurrentCulture.Calendar.GetWeekOfYear(
                    g.CreatedAt, 
                    System.Globalization.CalendarWeekRule.FirstDay, 
                    DayOfWeek.Monday) 
            })
            .Select(group => new
            {
                Week = $"{group.Key.Year}-W{group.Key.Week:D2}",
                GamesPlayed = group.Count(),
                AverageScore = Math.Round(group.Average(g => g.FinalScore!.Value), 2),
                HighScore = group.Max(g => g.FinalScore!.Value)
            })
            .OrderBy(w => w.Week)
            .ToList();

        return new
        {
            patternId,
            patternName = pattern.Name,
            patternType = pattern.Type,
            difficulty = pattern.Difficulty,
            statistics = new
            {
                totalGames = games.Count,
                averageScore = Math.Round(scores.Average(), 2),
                highScore = scores.Max(),
                lowScore = scores.Min(),
                medianScore = GetMedian(scores),
                standardDeviation = Math.Round(CalculateStandardDeviation(scores), 2),
                totalStrikes = strikes,
                totalSpares = spares,
                strikePercentage = Math.Round((double)strikes / totalFrames * 100, 2),
                sparePercentage = Math.Round((double)spares / totalFrames * 100, 2),
                perfectGames = scores.Count(s => s == 300),
                games200Plus = scores.Count(s => s >= 200),
                games250Plus = scores.Count(s => s >= 250)
            },
            scoreDistribution = scoreRanges,
            topPerformers = playerStats,
            weeklyTrends = weeklyStats,
            lastUpdated = DateTime.UtcNow
        };
    }

    private static object? GetPatternPreview(string patternData)
    {
        try
        {
            var data = JsonSerializer.Deserialize<JsonElement>(patternData);
            // Return a simplified preview of the pattern data
            return new
            {
                hasData = true,
                complexity = data.GetArrayLength() > 100 ? "Complex" : "Simple"
            };
        }
        catch
        {
            return null;
        }
    }

    private static double GetMedian(List<decimal> values)
    {
        var sorted = values.OrderBy(x => x).ToList();
        var mid = sorted.Count / 2;
        
        if (sorted.Count % 2 == 0)
        {
            return (double)(sorted[mid - 1] + sorted[mid]) / 2;
        }
        
        return (double)sorted[mid];
    }

    private static double CalculateStandardDeviation(List<decimal> values)
    {
        var average = (double)values.Average();
        var sumOfSquares = values.Sum(x => Math.Pow((double)x - average, 2));
        return Math.Sqrt(sumOfSquares / values.Count);
    }
}