using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Models;
using System.Text.Json;

namespace LeagueNiteAPI.Services;

public class ScoringService : IScoringService
{
    private readonly LeagueNiteDbContext _context;

    public ScoringService(LeagueNiteDbContext context)
    {
        _context = context;
    }

    public async Task<object> GetGamesBySessionAsync(int sessionId, string userId)
    {
        var session = await _context.Sessions
            .FirstOrDefaultAsync(s => s.Id == sessionId && s.UserId == userId);

        if (session == null)
        {
            return new { error = "Session not found or access denied" };
        }

        var games = await _context.Games
            .Where(g => g.SessionId == sessionId && g.UserId == userId)
            .Include(g => g.Frames.OrderBy(f => f.FrameNumber))
            .Include(g => g.OilPattern)
            .OrderBy(g => g.GameNumber)
            .Select(g => new
            {
                g.Id,
                g.GameNumber,
                g.Status,
                g.FinalScore,
                g.Strikes,
                g.Spares,
                g.OpenFrames,
                g.SplitCount,
                g.LaneNumber,
                g.StartTime,
                g.EndTime,
                g.GameNotes,
                OilPattern = g.OilPattern != null ? new { g.OilPattern.Name, g.OilPattern.Type } : null,
                FrameCount = g.Frames.Count,
                Frames = g.Frames.Select(f => new
                {
                    f.Id,
                    f.FrameNumber,
                    f.Ball1Pins,
                    f.Ball2Pins,
                    f.Ball3Pins,
                    f.TotalPins,
                    f.RunningTotal,
                    f.IsStrike,
                    f.IsSpare,
                    f.IsSplit,
                    f.FrameType
                })
            })
            .ToListAsync();

        return new
        {
            sessionId,
            games,
            totalGames = games.Count,
            completedGames = games.Count(g => g.Status == "Completed"),
            averageScore = games.Where(g => g.FinalScore.HasValue).Average(g => g.FinalScore ?? 0),
            highGame = games.Max(g => g.FinalScore ?? 0)
        };
    }

    public async Task<object?> GetGameByIdAsync(int gameId, string userId)
    {
        var game = await _context.Games
            .Include(g => g.Session)
            .Include(g => g.Frames.OrderBy(f => f.FrameNumber))
            .Include(g => g.OilPattern)
            .FirstOrDefaultAsync(g => g.Id == gameId && g.UserId == userId);

        if (game == null)
        {
            return null;
        }

        return new
        {
            game.Id,
            game.SessionId,
            SessionName = game.Session.Name,
            game.GameNumber,
            game.Status,
            game.FinalScore,
            game.Strikes,
            game.Spares,
            game.OpenFrames,
            game.SplitCount,
            game.LaneNumber,
            game.StartTime,
            game.EndTime,
            game.GameNotes,
            game.CreatedAt,
            game.UpdatedAt,
            OilPattern = game.OilPattern != null ? new
            {
                game.OilPattern.Id,
                game.OilPattern.Name,
                game.OilPattern.Type,
                game.OilPattern.LengthFeet,
                game.OilPattern.Difficulty
            } : null,
            Frames = game.Frames.Select(f => new
            {
                f.Id,
                f.FrameNumber,
                f.Ball1Pins,
                f.Ball2Pins,
                f.Ball3Pins,
                f.TotalPins,
                f.RunningTotal,
                f.IsStrike,
                f.IsSpare,
                f.IsSplit,
                f.FrameType
            })
        };
    }

    public async Task<object> CreateGameAsync(CreateGameDto createGameDto, string userId)
    {
        // Verify session exists and belongs to user
        var session = await _context.Sessions
            .FirstOrDefaultAsync(s => s.Id == createGameDto.SessionId && s.UserId == userId);

        if (session == null)
        {
            return new { error = "Session not found or access denied" };
        }

        // Check if game number already exists for this session
        var existingGame = await _context.Games
            .FirstOrDefaultAsync(g => g.SessionId == createGameDto.SessionId && 
                                   g.GameNumber == createGameDto.GameNumber && 
                                   g.UserId == userId);

        if (existingGame != null)
        {
            return new { error = $"Game {createGameDto.GameNumber} already exists for this session" };
        }

        var game = new Game
        {
            SessionId = createGameDto.SessionId,
            UserId = userId,
            GameNumber = createGameDto.GameNumber,
            Status = "Not Started",
            LaneNumber = createGameDto.LaneNumber,
            OilPatternId = createGameDto.OilPatternId,
            GameNotes = createGameDto.GameNotes
        };

        _context.Games.Add(game);
        await _context.SaveChangesAsync();

        // Create 10 empty frames for the game
        var frames = new List<Frame>();
        for (int i = 1; i <= 10; i++)
        {
            frames.Add(new Frame
            {
                GameId = game.Id,
                FrameNumber = i
            });
        }

        _context.Frames.AddRange(frames);
        await _context.SaveChangesAsync();

        return new
        {
            game.Id,
            game.SessionId,
            game.GameNumber,
            game.Status,
            game.LaneNumber,
            game.OilPatternId,
            game.GameNotes,
            game.CreatedAt,
            framesCreated = frames.Count
        };
    }

    public async Task<(bool Success, string Message, object? Game)> UpdateGameScoreAsync(int gameId, UpdateGameScoreDto updateScoreDto, string userId)
    {
        var game = await _context.Games
            .Include(g => g.Frames.OrderBy(f => f.FrameNumber))
            .FirstOrDefaultAsync(g => g.Id == gameId && g.UserId == userId);

        if (game == null)
        {
            return (false, "Game not found or access denied", null);
        }

        if (game.Status == "Completed")
        {
            return (false, "Cannot update a completed game", null);
        }

        // Update game properties
        if (updateScoreDto.FinalScore.HasValue)
        {
            game.FinalScore = updateScoreDto.FinalScore.Value;
        }

        game.Strikes = updateScoreDto.Strikes;
        game.Spares = updateScoreDto.Spares;
        game.OpenFrames = updateScoreDto.OpenFrames;
        game.SplitCount = updateScoreDto.SplitCount;
        game.GameNotes = updateScoreDto.GameNotes;
        game.FrameScores = updateScoreDto.FrameScores;
        game.UpdatedAt = DateTime.UtcNow;

        // If this is in progress or starting, set appropriate status
        if (game.Status == "Not Started")
        {
            game.Status = "In Progress";
            game.StartTime = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        var updatedGame = new
        {
            game.Id,
            game.SessionId,
            game.GameNumber,
            game.Status,
            game.FinalScore,
            game.Strikes,
            game.Spares,
            game.OpenFrames,
            game.SplitCount,
            game.GameNotes,
            game.UpdatedAt
        };

        return (true, "Game score updated successfully", updatedGame);
    }

    public async Task<(bool Success, string Message, object? Game)> CompleteGameAsync(int gameId, string userId)
    {
        var game = await _context.Games
            .Include(g => g.Frames.OrderBy(f => f.FrameNumber))
            .Include(g => g.Session)
            .FirstOrDefaultAsync(g => g.Id == gameId && g.UserId == userId);

        if (game == null)
        {
            return (false, "Game not found or access denied", null);
        }

        if (game.Status == "Completed")
        {
            return (false, "Game is already completed", null);
        }

        // Calculate final score from frames if not already set
        if (!game.FinalScore.HasValue && game.Frames.Any())
        {
            var lastFrame = game.Frames.OrderBy(f => f.FrameNumber).LastOrDefault();
            if (lastFrame != null)
            {
                game.FinalScore = lastFrame.RunningTotal;
            }
        }

        game.Status = "Completed";
        game.EndTime = DateTime.UtcNow;
        game.UpdatedAt = DateTime.UtcNow;

        // Update session stats
        var sessionGames = await _context.Games
            .Where(g => g.SessionId == game.SessionId && g.UserId == userId && g.Status == "Completed")
            .ToListAsync();

        sessionGames.Add(game); // Include the current game being completed

        var completedCount = sessionGames.Count;
        var highGame = sessionGames.Max(g => g.FinalScore ?? 0);
        var averageScore = sessionGames.Where(g => g.FinalScore.HasValue).Average(g => g.FinalScore ?? 0);

        game.Session.CompletedGames = completedCount;
        game.Session.HighGame = highGame;
        game.Session.AverageScore = (decimal)averageScore;

        // Calculate high series if this is a 3-game session
        if (completedCount >= 3)
        {
            var seriesTotal = sessionGames.Take(3).Sum(g => g.FinalScore ?? 0);
            game.Session.HighSeries = seriesTotal;
        }

        game.Session.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var completedGame = new
        {
            game.Id,
            game.SessionId,
            game.GameNumber,
            game.Status,
            game.FinalScore,
            game.Strikes,
            game.Spares,
            game.OpenFrames,
            game.EndTime,
            SessionStats = new
            {
                CompletedGames = completedCount,
                AverageScore = averageScore,
                HighGame = highGame,
                HighSeries = game.Session.HighSeries
            }
        };

        return (true, "Game completed successfully", completedGame);
    }

    public async Task<object> GetFramesByGameAsync(int gameId, string userId)
    {
        var game = await _context.Games
            .Include(g => g.Frames.OrderBy(f => f.FrameNumber))
            .FirstOrDefaultAsync(g => g.Id == gameId && g.UserId == userId);

        if (game == null)
        {
            return new { error = "Game not found or access denied" };
        }

        return new
        {
            gameId,
            gameNumber = game.GameNumber,
            gameStatus = game.Status,
            frames = game.Frames.Select(f => new
            {
                f.Id,
                f.FrameNumber,
                f.Ball1Pins,
                f.Ball2Pins,
                f.Ball3Pins,
                f.TotalPins,
                f.RunningTotal,
                f.IsStrike,
                f.IsSpare,
                f.IsSplit,
                f.FrameType
            })
        };
    }

    public async Task<(bool Success, string Message)> UpdateFrameAsync(int frameId, UpdateFrameDto updateFrameDto, string userId)
    {
        var frame = await _context.Frames
            .Include(f => f.Game)
            .FirstOrDefaultAsync(f => f.Id == frameId && f.Game.UserId == userId);

        if (frame == null)
        {
            return (false, "Frame not found or access denied");
        }

        if (frame.Game.Status == "Completed")
        {
            return (false, "Cannot update frame for a completed game");
        }

        // Update frame data
        frame.Ball1Pins = updateFrameDto.Ball1Pins;
        frame.Ball2Pins = updateFrameDto.Ball2Pins;
        frame.Ball3Pins = updateFrameDto.Ball3Pins;
        frame.IsStrike = updateFrameDto.IsStrike;
        frame.IsSpare = updateFrameDto.IsSpare;
        frame.IsSplit = updateFrameDto.IsSplit;

        // Calculate frame totals
        CalculateFrameScore(frame);

        // Recalculate running totals for all frames in the game
        await RecalculateGameScoring(frame.GameId);

        return (true, "Frame updated successfully");
    }

    private void CalculateFrameScore(Frame frame)
    {
        // Calculate total pins for this frame
        if (frame.FrameNumber < 10)
        {
            // Standard frames (1-9)
            frame.TotalPins = (frame.Ball1Pins ?? 0) + (frame.Ball2Pins ?? 0);
            
            // Determine frame type
            if (frame.Ball1Pins == 10)
            {
                frame.IsStrike = true;
                frame.FrameType = "Strike";
            }
            else if (frame.TotalPins == 10)
            {
                frame.IsSpare = true;
                frame.FrameType = "Spare";
            }
            else
            {
                frame.FrameType = "Open";
            }
        }
        else
        {
            // 10th frame - special scoring rules
            frame.TotalPins = (frame.Ball1Pins ?? 0) + (frame.Ball2Pins ?? 0) + (frame.Ball3Pins ?? 0);
            
            if (frame.Ball1Pins == 10)
            {
                frame.IsStrike = true;
                frame.FrameType = "Strike";
            }
            else if ((frame.Ball1Pins ?? 0) + (frame.Ball2Pins ?? 0) == 10)
            {
                frame.IsSpare = true;
                frame.FrameType = "Spare";
            }
            else
            {
                frame.FrameType = "Open";
            }
        }
    }

    private async Task RecalculateGameScoring(int gameId)
    {
        var frames = await _context.Frames
            .Where(f => f.GameId == gameId)
            .OrderBy(f => f.FrameNumber)
            .ToListAsync();

        int runningTotal = 0;

        for (int i = 0; i < frames.Count; i++)
        {
            var frame = frames[i];
            
            if (frame.FrameNumber < 10)
            {
                if (frame.IsStrike)
                {
                    // Strike: 10 + next two balls
                    runningTotal += 10;
                    if (i + 1 < frames.Count)
                    {
                        var nextFrame = frames[i + 1];
                        if (nextFrame.FrameNumber < 10)
                        {
                            if (nextFrame.IsStrike)
                            {
                                runningTotal += 10;
                                // Need one more ball
                                if (i + 2 < frames.Count)
                                {
                                    var nextNextFrame = frames[i + 2];
                                    runningTotal += nextNextFrame.Ball1Pins ?? 0;
                                }
                            }
                            else
                            {
                                runningTotal += (nextFrame.Ball1Pins ?? 0) + (nextFrame.Ball2Pins ?? 0);
                            }
                        }
                        else
                        {
                            // Next frame is 10th frame
                            runningTotal += (nextFrame.Ball1Pins ?? 0) + (nextFrame.Ball2Pins ?? 0);
                        }
                    }
                }
                else if (frame.IsSpare)
                {
                    // Spare: 10 + next ball
                    runningTotal += 10;
                    if (i + 1 < frames.Count)
                    {
                        var nextFrame = frames[i + 1];
                        runningTotal += nextFrame.Ball1Pins ?? 0;
                    }
                }
                else
                {
                    // Open frame
                    runningTotal += frame.TotalPins;
                }
            }
            else
            {
                // 10th frame - just add all pins
                runningTotal += frame.TotalPins;
            }

            frame.RunningTotal = runningTotal;
        }

        await _context.SaveChangesAsync();
    }
}