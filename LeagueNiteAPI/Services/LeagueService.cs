using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Services;

public class LeagueService : ILeagueService
{
    private readonly LeagueNiteDbContext _context;

    public LeagueService(LeagueNiteDbContext context)
    {
        _context = context;
    }

    public async Task<object> GetPublicLeaguesAsync(int page, int pageSize)
    {
        var skip = (page - 1) * pageSize;
        
        var query = _context.Leagues
            .Where(l => l.IsPublic && l.IsActive)
            .OrderByDescending(l => l.CreatedAt);

        var totalCount = await query.CountAsync();
        var leagues = await query
            .Skip(skip)
            .Take(pageSize)
            .Select(l => new
            {
                l.Id,
                l.Name,
                l.Description,
                l.Season,
                l.StartDate,
                l.EndDate,
                l.BowlingDay,
                l.BowlingTime,
                l.Format,
                l.NumberOfWeeks,
                l.GamesPerWeek,
                l.VenueLocation,
                l.MaxTeams,
                CurrentTeams = l.Teams.Count(t => t.IsActive),
                l.EntryFee,
                l.PrizePool,
                l.CreatedAt,
                RegistrationOpen = l.StartDate > DateTime.UtcNow,
                Status = l.StartDate > DateTime.UtcNow ? "Upcoming" :
                        l.EndDate < DateTime.UtcNow ? "Completed" : "Active"
            })
            .ToListAsync();

        return new
        {
            leagues,
            totalCount,
            page,
            pageSize,
            totalPages = (int)Math.Ceiling((double)totalCount / pageSize)
        };
    }

    public async Task<object> GetUserLeaguesAsync(string userId)
    {
        var userLeagues = await _context.UserLeagues
            .Where(ul => ul.UserId == userId && ul.IsActive)
            .Include(ul => ul.League)
            .Include(ul => ul.Team)
            .Select(ul => new
            {
                ul.Id,
                ul.Role,
                ul.JoinedDate,
                League = new
                {
                    ul.League.Id,
                    ul.League.Name,
                    ul.League.Description,
                    ul.League.Season,
                    ul.League.StartDate,
                    ul.League.EndDate,
                    ul.League.BowlingDay,
                    ul.League.BowlingTime,
                    ul.League.Format,
                    ul.League.VenueLocation,
                    ul.League.GamesPerWeek,
                    Status = ul.League.StartDate > DateTime.UtcNow ? "Upcoming" :
                            ul.League.EndDate < DateTime.UtcNow ? "Completed" : "Active"
                },
                Team = ul.Team != null ? new
                {
                    ul.Team.Id,
                    ul.Team.Name,
                    ul.Team.Division
                } : null
            })
            .OrderByDescending(ul => ul.League.StartDate)
            .ToListAsync();

        return new
        {
            userLeagues,
            totalLeagues = userLeagues.Count,
            activeLeagues = userLeagues.Count(ul => ul.League.Status == "Active"),
            upcomingLeagues = userLeagues.Count(ul => ul.League.Status == "Upcoming")
        };
    }

    public async Task<object?> GetLeagueByIdAsync(int leagueId)
    {
        var league = await _context.Leagues
            .Include(l => l.Teams.Where(t => t.IsActive))
            .Include(l => l.Sessions.Take(5)) // Recent sessions
            .FirstOrDefaultAsync(l => l.Id == leagueId);

        if (league == null)
        {
            return null;
        }

        var totalParticipants = await _context.UserLeagues
            .CountAsync(ul => ul.LeagueId == leagueId && ul.IsActive);

        var standings = await _context.LeagueStandings
            .Where(ls => ls.LeagueId == leagueId)
            .OrderBy(ls => ls.Position)
            .Take(10) // Top 10 standings
            .Include(ls => ls.User)
            .Include(ls => ls.Team)
            .Select(ls => new
            {
                ls.Position,
                ls.GamesPlayed,
                ls.Wins,
                ls.Losses,
                ls.Points,
                ls.Average,
                ls.HighGame,
                ls.HighSeries,
                Player = ls.User != null ? new
                {
                    ls.User.Id,
                    Name = $"{ls.User.FirstName} {ls.User.LastName}"
                } : null,
                Team = ls.Team != null ? new
                {
                    ls.Team.Id,
                    ls.Team.Name
                } : null
            })
            .ToListAsync();

        return new
        {
            league.Id,
            league.Name,
            league.Description,
            league.Season,
            league.StartDate,
            league.EndDate,
            league.BowlingDay,
            league.BowlingTime,
            league.Format,
            league.NumberOfWeeks,
            league.GamesPerWeek,
            league.VenueLocation,
            league.MaxTeams,
            CurrentTeams = league.Teams.Count,
            TotalParticipants = totalParticipants,
            league.EntryFee,
            league.PrizePool,
            league.IsPublic,
            league.CreatedAt,
            league.UpdatedAt,
            Status = league.StartDate > DateTime.UtcNow ? "Upcoming" :
                    league.EndDate < DateTime.UtcNow ? "Completed" : "Active",
            RegistrationOpen = league.StartDate > DateTime.UtcNow && league.Teams.Count < league.MaxTeams,
            Teams = league.Teams.Select(t => new
            {
                t.Id,
                t.Name,
                t.Division,
                t.CreatedAt
            }),
            TopStandings = standings,
            RecentSessions = league.Sessions.Select(s => new
            {
                s.Id,
                s.Name,
                s.ScheduledDate,
                s.Status,
                s.TotalGames,
                s.CompletedGames
            })
        };
    }

    public async Task<LeagueResponseDto> CreateLeagueAsync(CreateLeagueDto createLeagueDto, string userId)
    {
        // Validate dates
        if (createLeagueDto.StartDate >= createLeagueDto.EndDate)
        {
            throw new ArgumentException("Start date must be before end date");
        }

        if (createLeagueDto.StartDate <= DateTime.UtcNow.AddDays(1))
        {
            throw new ArgumentException("Start date must be at least 24 hours in the future");
        }

        var league = new League
        {
            Name = createLeagueDto.Name,
            Description = createLeagueDto.Description,
            Season = createLeagueDto.Season,
            StartDate = createLeagueDto.StartDate,
            EndDate = createLeagueDto.EndDate,
            BowlingDay = createLeagueDto.BowlingDay,
            BowlingTime = createLeagueDto.BowlingTime,
            Format = createLeagueDto.Format,
            NumberOfWeeks = createLeagueDto.NumberOfWeeks,
            GamesPerWeek = createLeagueDto.GamesPerWeek,
            VenueLocation = createLeagueDto.VenueLocation,
            MaxTeams = createLeagueDto.MaxTeams,
            EntryFee = createLeagueDto.EntryFee,
            PrizePool = createLeagueDto.PrizePool,
            IsActive = true,
            IsPublic = true
        };

        _context.Leagues.Add(league);
        await _context.SaveChangesAsync();

        // Add the creator as a league secretary
        var userLeague = new UserLeague
        {
            UserId = userId,
            LeagueId = league.Id,
            Role = "LeagueSecretary",
            JoinedDate = DateTime.UtcNow,
            IsActive = true
        };

        _context.UserLeagues.Add(userLeague);
        await _context.SaveChangesAsync();

        return new LeagueResponseDto
        {
            Id = league.Id,
            Name = league.Name,
            Description = league.Description,
            Season = league.Season,
            StartDate = league.StartDate,
            EndDate = league.EndDate,
            BowlingDay = league.BowlingDay,
            BowlingTime = league.BowlingTime,
            Format = league.Format,
            NumberOfWeeks = league.NumberOfWeeks,
            GamesPerWeek = league.GamesPerWeek,
            IsActive = league.IsActive,
            IsPublic = league.IsPublic,
            VenueLocation = league.VenueLocation,
            MaxTeams = league.MaxTeams,
            CurrentTeams = 1, // Creator just joined
            TotalParticipants = 1,
            EntryFee = league.EntryFee,
            PrizePool = league.PrizePool,
            RegistrationOpen = true,
            CreatedAt = league.CreatedAt,
            UpdatedAt = league.UpdatedAt
        };
    }

    public async Task<(bool Success, string Message)> JoinLeagueAsync(int leagueId, string userId)
    {
        var league = await _context.Leagues
            .Include(l => l.Teams)
            .FirstOrDefaultAsync(l => l.Id == leagueId && l.IsActive);

        if (league == null)
        {
            return (false, "League not found or inactive");
        }

        if (league.StartDate <= DateTime.UtcNow)
        {
            return (false, "Cannot join league after it has started");
        }

        // Check if user is already in this league
        var existingMembership = await _context.UserLeagues
            .FirstOrDefaultAsync(ul => ul.LeagueId == leagueId && ul.UserId == userId && ul.IsActive);

        if (existingMembership != null)
        {
            return (false, "You are already a member of this league");
        }

        // Check if league is full
        var currentParticipants = await _context.UserLeagues
            .CountAsync(ul => ul.LeagueId == leagueId && ul.IsActive);

        if (currentParticipants >= league.MaxTeams * 4) // Assuming max 4 players per team
        {
            return (false, "League is full");
        }

        var userLeague = new UserLeague
        {
            UserId = userId,
            LeagueId = leagueId,
            Role = "Member",
            JoinedDate = DateTime.UtcNow,
            IsActive = true
        };

        _context.UserLeagues.Add(userLeague);
        await _context.SaveChangesAsync();

        return (true, "Successfully joined the league");
    }

    public async Task<(bool Success, string Message)> LeaveLeagueAsync(int leagueId, string userId)
    {
        var userLeague = await _context.UserLeagues
            .Include(ul => ul.League)
            .FirstOrDefaultAsync(ul => ul.LeagueId == leagueId && ul.UserId == userId && ul.IsActive);

        if (userLeague == null)
        {
            return (false, "You are not a member of this league");
        }

        if (userLeague.League.StartDate <= DateTime.UtcNow.AddDays(7))
        {
            return (false, "Cannot leave league within 7 days of start date");
        }

        // Don't allow league secretary to leave if there are other members
        if (userLeague.Role == "LeagueSecretary")
        {
            var otherMembers = await _context.UserLeagues
                .CountAsync(ul => ul.LeagueId == leagueId && ul.UserId != userId && ul.IsActive);

            if (otherMembers > 0)
            {
                return (false, "League secretary cannot leave while there are other members. Transfer leadership first.");
            }
        }

        userLeague.IsActive = false;
        await _context.SaveChangesAsync();

        return (true, "Successfully left the league");
    }

    public async Task<object> GetLeagueStandingsAsync(int leagueId)
    {
        var league = await _context.Leagues
            .FirstOrDefaultAsync(l => l.Id == leagueId);

        if (league == null)
        {
            return new { error = "League not found" };
        }

        var standings = await _context.LeagueStandings
            .Where(ls => ls.LeagueId == leagueId)
            .Include(ls => ls.User)
            .Include(ls => ls.Team)
            .OrderBy(ls => ls.Position)
            .Select(ls => new
            {
                ls.Position,
                ls.GamesPlayed,
                ls.Wins,
                ls.Losses,
                ls.Ties,
                ls.Points,
                ls.TotalPinfall,
                ls.Average,
                ls.HandicapAverage,
                ls.HighGame,
                ls.HighSeries,
                ls.LastUpdated,
                Player = ls.User != null ? new
                {
                    ls.User.Id,
                    Name = $"{ls.User.FirstName} {ls.User.LastName}",
                    ls.User.AverageScore
                } : null,
                Team = ls.Team != null ? new
                {
                    ls.Team.Id,
                    ls.Team.Name,
                    ls.Team.Division
                } : null
            })
            .ToListAsync();

        return new
        {
            leagueId,
            leagueName = league.Name,
            season = league.Season,
            lastUpdated = standings.FirstOrDefault()?.LastUpdated ?? DateTime.UtcNow,
            standings
        };
    }

    public async Task<object> GetLeagueStatisticsAsync(int leagueId)
    {
        var league = await _context.Leagues
            .FirstOrDefaultAsync(l => l.Id == leagueId);

        if (league == null)
        {
            return new { error = "League not found" };
        }

        // Get all sessions and games for this league
        var sessions = await _context.Sessions
            .Where(s => s.LeagueId == leagueId && s.Status == "Completed")
            .Include(s => s.Games)
            .ToListAsync();

        var allGames = sessions.SelectMany(s => s.Games).Where(g => g.Status == "Completed").ToList();

        if (!allGames.Any())
        {
            return new
            {
                leagueId,
                leagueName = league.Name,
                message = "No completed games found for statistics"
            };
        }

        // Calculate league-wide statistics
        var totalGames = allGames.Count;
        var averageScore = allGames.Where(g => g.FinalScore.HasValue).Average(g => g.FinalScore.Value);
        var highGame = allGames.Max(g => g.FinalScore ?? 0);
        var highSeries = sessions
            .Where(s => s.TotalGames >= 3)
            .Max(s => s.HighSeries ?? 0);

        var totalStrikes = allGames.Sum(g => g.Strikes);
        var totalSpares = allGames.Sum(g => g.Spares);
        var totalFrames = totalGames * 10; // 10 frames per game
        var strikePercentage = totalFrames > 0 ? (double)totalStrikes / totalFrames * 100 : 0;
        var sparePercentage = totalFrames > 0 ? (double)totalSpares / totalFrames * 100 : 0;

        // Top performers
        var topAverages = await _context.LeagueStandings
            .Where(ls => ls.LeagueId == leagueId && ls.GamesPlayed >= 6) // Minimum games for qualification
            .Include(ls => ls.User)
            .OrderByDescending(ls => ls.Average)
            .Take(10)
            .Select(ls => new
            {
                Player = $"{ls.User.FirstName} {ls.User.LastName}",
                ls.Average,
                ls.GamesPlayed,
                ls.HighGame,
                ls.HighSeries
            })
            .ToListAsync();

        return new
        {
            leagueId,
            leagueName = league.Name,
            season = league.Season,
            totalParticipants = await _context.UserLeagues.CountAsync(ul => ul.LeagueId == leagueId && ul.IsActive),
            statistics = new
            {
                totalGames,
                averageScore = Math.Round(averageScore, 2),
                highGame,
                highSeries,
                totalStrikes,
                totalSpares,
                strikePercentage = Math.Round(strikePercentage, 2),
                sparePercentage = Math.Round(sparePercentage, 2)
            },
            topPerformers = topAverages,
            weeklyProgress = sessions
                .OrderBy(s => s.ScheduledDate)
                .GroupBy(s => s.ScheduledDate.Date)
                .Select(g => new
                {
                    week = g.Key,
                    gamesPlayed = g.Sum(s => s.CompletedGames),
                    averageScore = g.SelectMany(s => s.Games)
                                    .Where(game => game.FinalScore.HasValue)
                                    .Average(game => game.FinalScore.Value)
                })
                .ToList()
        };
    }
}