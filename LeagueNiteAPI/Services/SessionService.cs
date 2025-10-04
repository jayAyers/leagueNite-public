using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Services;

public class SessionService : ISessionService
{
    private readonly LeagueNiteDbContext _context;

    public SessionService(LeagueNiteDbContext context)
    {
        _context = context;
    }

    public async Task<object> GetUserSessionsAsync(string userId, string? status, int page, int pageSize)
    {
        var query = _context.Sessions
            .Where(s => s.UserId == userId)
            .Include(s => s.League)
            .Include(s => s.Tournament)
            .Include(s => s.Games)
            .AsQueryable();

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(s => s.Status.ToLower() == status.ToLower());
        }

        var totalCount = await query.CountAsync();
        var sessions = await query
            .OrderByDescending(s => s.ScheduledDate)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Type,
                s.Status,
                s.ScheduledDate,
                s.StartTime,
                s.EndTime,
                s.Location,
                s.Notes,
                s.TotalGames,
                s.CompletedGames,
                s.HighGame,
                s.HighSeries,
                s.AverageScore,
                League = s.League != null ? new { s.League.Id, s.League.Name } : null,
                Tournament = s.Tournament != null ? new { s.Tournament.Id, s.Tournament.Name } : null,
                GamesCount = s.Games.Count,
                s.CreatedAt,
                s.UpdatedAt
            })
            .ToListAsync();

        return new
        {
            sessions,
            totalCount,
            page,
            pageSize,
            totalPages = (int)Math.Ceiling((double)totalCount / pageSize)
        };
    }

    public async Task<object?> GetSessionByIdAsync(int sessionId, string userId)
    {
        var session = await _context.Sessions
            .Where(s => s.Id == sessionId && s.UserId == userId)
            .Include(s => s.League)
            .Include(s => s.Tournament)
            .Include(s => s.Games)
                .ThenInclude(g => g.Frames)
            .Include(s => s.Participants)
                .ThenInclude(p => p.User)
            .FirstOrDefaultAsync();

        if (session == null)
            return null;

        return new
        {
            session.Id,
            session.Name,
            session.Type,
            session.Status,
            session.ScheduledDate,
            session.StartTime,
            session.EndTime,
            session.Location,
            session.Notes,
            session.TotalGames,
            session.CompletedGames,
            session.HighGame,
            session.HighSeries,
            session.AverageScore,
            League = session.League != null ? new { session.League.Id, session.League.Name, session.League.Format } : null,
            Tournament = session.Tournament != null ? new { session.Tournament.Id, session.Tournament.Name, session.Tournament.Format } : null,
            Games = session.Games.Select(g => new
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
                FramesCount = g.Frames.Count
            }).OrderBy(g => g.GameNumber),
            Participants = session.Participants.Where(p => p.IsActive).Select(p => new
            {
                p.Id,
                p.Role,
                p.JoinedAt,
                User = new
                {
                    p.User.Id,
                    p.User.FirstName,
                    p.User.LastName,
                    p.User.FullName,
                    p.User.AverageScore
                }
            }),
            session.CreatedAt,
            session.UpdatedAt
        };
    }

    public async Task<object?> GetSessionForScoringAsync(int sessionId)
    {
        var session = await _context.Sessions
            .Where(s => s.Id == sessionId)
            .Include(s => s.League)
            .Include(s => s.Tournament)
            .Include(s => s.Games)
                .ThenInclude(g => g.Frames)
            .Include(s => s.Participants)
                .ThenInclude(p => p.User)
            .FirstOrDefaultAsync();

        if (session == null)
            return null;

        return new
        {
            session.Id,
            session.Name,
            session.Type,
            session.Status,
            session.ScheduledDate,
            session.StartTime,
            session.EndTime,
            session.Location,
            session.Notes,
            session.TotalGames,
            session.CompletedGames,
            League = session.League != null ? new { session.League.Id, session.League.Name, session.League.Format } : null,
            Tournament = session.Tournament != null ? new { session.Tournament.Id, session.Tournament.Name, session.Tournament.Format } : null,
            Games = session.Games.Select(g => new
            {
                g.Id,
                g.GameNumber,
                g.Status,
                g.FinalScore,
                FramesCount = g.Frames.Count
            }).OrderBy(g => g.GameNumber),
            Participants = session.Participants.Where(p => p.IsActive).Select(p => new
            {
                p.Id,
                p.Role,
                User = new
                {
                    p.User.Id,
                    p.User.FirstName,
                    p.User.LastName,
                    p.User.FullName,
                    p.User.AverageScore
                }
            })
        };
    }

    public async Task<SessionResponseDto> CreateSessionAsync(CreateSessionDto createSessionDto, string userId)
    {
        var session = new Session
        {
            Name = createSessionDto.Name,
            Type = createSessionDto.Type,
            Status = "Scheduled",
            ScheduledDate = createSessionDto.ScheduledDate,
            Location = createSessionDto.Location,
            Notes = createSessionDto.Notes,
            LeagueId = createSessionDto.LeagueId,
            TournamentId = createSessionDto.TournamentId,
            UserId = userId,
            TotalGames = createSessionDto.TotalGames,
            CompletedGames = 0
        };

        _context.Sessions.Add(session);
        await _context.SaveChangesAsync();

        // Add creator as participant
        var participant = new SessionParticipant
        {
            SessionId = session.Id,
            UserId = userId,
            Role = "Player",
            IsActive = true
        };

        _context.SessionParticipants.Add(participant);
        await _context.SaveChangesAsync();

        return new SessionResponseDto
        {
            Id = session.Id,
            Name = session.Name,
            Type = session.Type,
            Status = session.Status,
            ScheduledDate = session.ScheduledDate,
            Location = session.Location,
            Notes = session.Notes,
            TotalGames = session.TotalGames,
            CompletedGames = session.CompletedGames,
            LeagueId = session.LeagueId,
            TournamentId = session.TournamentId,
            UserId = session.UserId,
            CreatedAt = session.CreatedAt,
            UpdatedAt = session.UpdatedAt
        };
    }

    public async Task<(bool Success, string Message, object? Session)> UpdateSessionAsync(int sessionId, UpdateSessionDto updateSessionDto, string userId)
    {
        var session = await _context.Sessions
            .FirstOrDefaultAsync(s => s.Id == sessionId && s.UserId == userId);

        if (session == null)
        {
            return (false, "Session not found", null);
        }

        if (session.Status == "Active")
        {
            return (false, "Cannot update an active session", null);
        }

        session.Name = updateSessionDto.Name;
        session.ScheduledDate = updateSessionDto.ScheduledDate;
        session.Location = updateSessionDto.Location;
        session.Notes = updateSessionDto.Notes;
        session.TotalGames = updateSessionDto.TotalGames;
        session.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var sessionData = new
        {
            session.Id,
            session.Name,
            session.Type,
            session.Status,
            session.ScheduledDate,
            session.Location,
            session.Notes,
            session.TotalGames,
            session.CompletedGames,
            session.UpdatedAt
        };

        return (true, "Session updated successfully", sessionData);
    }

    public async Task<(bool Success, string Message, object? Session)> StartSessionAsync(int sessionId, string userId)
    {
        var session = await _context.Sessions
            .FirstOrDefaultAsync(s => s.Id == sessionId && s.UserId == userId);

        if (session == null)
        {
            return (false, "Session not found", null);
        }

        if (session.Status == "Active")
        {
            return (false, "Session is already active", null);
        }

        if (session.Status == "Completed")
        {
            return (false, "Cannot start a completed session", null);
        }

        session.Status = "Active";
        session.StartTime = DateTime.UtcNow;
        session.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var sessionData = new
        {
            session.Id,
            session.Name,
            session.Type,
            session.Status,
            session.StartTime,
            session.UpdatedAt
        };

        return (true, "Session started successfully", sessionData);
    }

    public async Task<(bool Success, string Message, object? Session)> EndSessionAsync(int sessionId, string userId)
    {
        var session = await _context.Sessions
            .Include(s => s.Games)
            .FirstOrDefaultAsync(s => s.Id == sessionId && s.UserId == userId);

        if (session == null)
        {
            return (false, "Session not found", null);
        }

        if (session.Status == "Completed")
        {
            return (false, "Session is already completed", null);
        }

        // Calculate session statistics
        var completedGames = session.Games.Where(g => g.Status == "Completed").ToList();
        if (completedGames.Any())
        {
            session.CompletedGames = completedGames.Count;
            session.HighGame = completedGames.Max(g => g.FinalScore);
            session.HighSeries = completedGames.Sum(g => g.FinalScore ?? 0);
            session.AverageScore = (decimal?)completedGames.Average(g => g.FinalScore ?? 0);
        }

        session.Status = "Completed";
        session.EndTime = DateTime.UtcNow;
        session.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var sessionData = new
        {
            session.Id,
            session.Name,
            session.Type,
            session.Status,
            session.EndTime,
            session.CompletedGames,
            session.HighGame,
            session.HighSeries,
            session.AverageScore,
            session.UpdatedAt
        };

        return (true, "Session completed successfully", sessionData);
    }

    public async Task<(bool Success, string Message)> DeleteSessionAsync(int sessionId, string userId)
    {
        var session = await _context.Sessions
            .Include(s => s.Games)
            .ThenInclude(g => g.Frames)
            .Include(s => s.Participants)
            .FirstOrDefaultAsync(s => s.Id == sessionId && s.UserId == userId);

        if (session == null)
        {
            return (false, "Session not found");
        }

        if (session.Status == "Active")
        {
            return (false, "Cannot delete an active session");
        }

        // Remove all related data
        _context.Frames.RemoveRange(session.Games.SelectMany(g => g.Frames));
        _context.Games.RemoveRange(session.Games);
        _context.SessionParticipants.RemoveRange(session.Participants);
        _context.Sessions.Remove(session);

        await _context.SaveChangesAsync();

        return (true, "Session deleted successfully");
    }

    public async Task<object> GetUserDashboardDataAsync(string userId)
    {
        var sessions = await _context.Sessions
            .Where(s => s.UserId == userId)
            .Include(s => s.Games)
            .ToListAsync();

        var upcomingSessions = sessions
            .Where(s => s.Status == "Scheduled" && s.ScheduledDate >= DateTime.UtcNow)
            .OrderBy(s => s.ScheduledDate)
            .Take(5)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Type,
                s.ScheduledDate,
                s.Location
            });

        var recentSessions = sessions
            .Where(s => s.Status == "Completed")
            .OrderByDescending(s => s.EndTime)
            .Take(5)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Type,
                s.EndTime,
                s.HighGame,
                s.AverageScore
            });

        var completedGames = sessions
            .SelectMany(s => s.Games)
            .Where(g => g.Status == "Completed" && g.FinalScore.HasValue)
            .ToList();

        var stats = new
        {
            TotalSessions = sessions.Count,
            CompletedSessions = sessions.Count(s => s.Status == "Completed"),
            ActiveSessions = sessions.Count(s => s.Status == "Active"),
            ScheduledSessions = sessions.Count(s => s.Status == "Scheduled"),
            TotalGames = completedGames.Count,
            HighGame = completedGames.Any() ? completedGames.Max(g => g.FinalScore) : 0,
            AverageScore = completedGames.Any() ? Math.Round(completedGames.Average(g => g.FinalScore ?? 0), 1) : 0,
            Last10Average = completedGames.Any() 
                ? Math.Round(completedGames.OrderByDescending(g => g.CreatedAt).Take(10).Average(g => g.FinalScore ?? 0), 1)
                : 0
        };

        return new
        {
            upcomingSessions,
            recentSessions,
            stats
        };
    }
}