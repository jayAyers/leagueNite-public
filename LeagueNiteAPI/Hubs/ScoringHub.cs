using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace LeagueNiteAPI.Hubs;

[Authorize]
public class ScoringHub : Hub
{
    public async Task JoinSessionGroup(string sessionId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"Session_{sessionId}");
        await Clients.Group($"Session_{sessionId}").SendAsync("UserJoined", Context.User?.Identity?.Name);
    }

    public async Task LeaveSessionGroup(string sessionId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Session_{sessionId}");
        await Clients.Group($"Session_{sessionId}").SendAsync("UserLeft", Context.User?.Identity?.Name);
    }

    public async Task UpdateScore(string sessionId, object scoreData)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userName = Context.User?.Identity?.Name;

        await Clients.Group($"Session_{sessionId}").SendAsync("ScoreUpdated", new
        {
            userId,
            userName,
            scoreData,
            timestamp = DateTime.UtcNow
        });
    }

    public async Task UpdateFrame(string sessionId, int gameId, int frameNumber, object frameData)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userName = Context.User?.Identity?.Name;

        await Clients.Group($"Session_{sessionId}").SendAsync("FrameUpdated", new
        {
            userId,
            userName,
            gameId,
            frameNumber,
            frameData,
            timestamp = DateTime.UtcNow
        });
    }

    public async Task GameCompleted(string sessionId, int gameId, object gameResults)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userName = Context.User?.Identity?.Name;

        await Clients.Group($"Session_{sessionId}").SendAsync("GameCompleted", new
        {
            userId,
            userName,
            gameId,
            gameResults,
            timestamp = DateTime.UtcNow
        });
    }

    public async Task SessionStatusChanged(string sessionId, string status)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userName = Context.User?.Identity?.Name;

        await Clients.Group($"Session_{sessionId}").SendAsync("SessionStatusChanged", new
        {
            sessionId,
            status,
            changedBy = new { userId, userName },
            timestamp = DateTime.UtcNow
        });
    }

    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userName = Context.User?.Identity?.Name;

        // Add to user's personal group for notifications
        if (!string.IsNullOrEmpty(userId))
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"User_{userId}");
        }

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!string.IsNullOrEmpty(userId))
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"User_{userId}");
        }

        await base.OnDisconnectedAsync(exception);
    }
}

[Authorize]
public class SessionHub : Hub
{
    private readonly LeagueNiteAPI.Data.LeagueNiteDbContext _context;

    public SessionHub(LeagueNiteAPI.Data.LeagueNiteDbContext context)
    {
        _context = context;
    }

    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!string.IsNullOrEmpty(userId))
        {
            // Add user to their personal group for notifications
            await Groups.AddToGroupAsync(Context.ConnectionId, $"User_{userId}");
            
            // Get user's active sessions and add to those groups
            var activeSessions = await _context.Sessions
                .Where(s => s.UserId == userId && s.Status == "In Progress")
                .Select(s => s.Id)
                .ToListAsync();

            foreach (var sessionId in activeSessions)
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, $"Session_{sessionId}");
            }

            await Clients.Caller.SendAsync("Connected", new { userId, connectionId = Context.ConnectionId });
        }

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!string.IsNullOrEmpty(userId))
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"User_{userId}");
        }

        await base.OnDisconnectedAsync(exception);
    }

    /// <summary>
    /// Join a session room for real-time updates
    /// </summary>
    public async Task JoinSession(int sessionId)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            await Clients.Caller.SendAsync("Error", "User not authenticated");
            return;
        }

        // Verify user has access to this session
        var session = await _context.Sessions
            .Include(s => s.League)
                .ThenInclude(l => l.UserLeagues)
            .FirstOrDefaultAsync(s => s.Id == sessionId);

        if (session == null)
        {
            await Clients.Caller.SendAsync("Error", "Session not found");
            return;
        }

        // Check if user is session owner, league member, or session is public
        var hasAccess = session.UserId == userId ||
                       session.League?.UserLeagues.Any(ul => ul.UserId == userId && ul.IsActive) == true ||
                       session.League?.IsPublic == true;

        if (!hasAccess)
        {
            await Clients.Caller.SendAsync("Error", "Access denied to this session");
            return;
        }

        await Groups.AddToGroupAsync(Context.ConnectionId, $"Session_{sessionId}");
        await Clients.Caller.SendAsync("JoinedSession", new { sessionId });
        
        // Notify other session participants
        await Clients.Group($"Session_{sessionId}")
            .SendAsync("UserJoinedSession", new { userId, sessionId });
    }

    /// <summary>
    /// Leave a session room
    /// </summary>
    public async Task LeaveSession(int sessionId)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Session_{sessionId}");
        await Clients.Caller.SendAsync("LeftSession", new { sessionId });
        
        // Notify other session participants
        await Clients.Group($"Session_{sessionId}")
            .SendAsync("UserLeftSession", new { userId, sessionId });
    }

    /// <summary>
    /// Send a message to session chat
    /// </summary>
    public async Task SendMessage(int sessionId, string message)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            await Clients.Caller.SendAsync("Error", "User not authenticated");
            return;
        }

        // Get user info
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
        {
            await Clients.Caller.SendAsync("Error", "User not found");
            return;
        }

        // Validate message
        if (string.IsNullOrWhiteSpace(message) || message.Length > 500)
        {
            await Clients.Caller.SendAsync("Error", "Invalid message");
            return;
        }

        // Broadcast message to session participants
        await Clients.Group($"Session_{sessionId}")
            .SendAsync("MessageReceived", new
            {
                sessionId,
                userId,
                userName = $"{user.FirstName} {user.LastName}",
                message = message.Trim(),
                timestamp = DateTime.UtcNow
            });
    }

    // Legacy methods for backward compatibility
    public async Task JoinLobby()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, "Lobby");
        await Clients.Group("Lobby").SendAsync("UserJoinedLobby", Context.User?.Identity?.Name);
    }

    public async Task LeaveLobby()
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, "Lobby");
        await Clients.Group("Lobby").SendAsync("UserLeftLobby", Context.User?.Identity?.Name);
    }

    public async Task SessionCreated(object sessionData)
    {
        await Clients.Group("Lobby").SendAsync("SessionCreated", new
        {
            sessionData,
            createdBy = Context.User?.Identity?.Name,
            timestamp = DateTime.UtcNow
        });
    }

    public async Task SessionUpdated(string sessionId, object sessionData)
    {
        await Clients.Group("Lobby").SendAsync("SessionUpdated", new
        {
            sessionId,
            sessionData,
            updatedBy = Context.User?.Identity?.Name,
            timestamp = DateTime.UtcNow
        });
    }

    public async Task LeagueStandingsUpdated(string leagueId, object standings)
    {
        await Clients.Group($"League_{leagueId}").SendAsync("StandingsUpdated", new
        {
            leagueId,
            standings,
            timestamp = DateTime.UtcNow
        });
    }

    public async Task JoinLeagueGroup(string leagueId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"League_{leagueId}");
    }

    public async Task LeaveLeagueGroup(string leagueId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"League_{leagueId}");
    }
}