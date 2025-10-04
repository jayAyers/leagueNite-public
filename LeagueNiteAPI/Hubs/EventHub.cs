using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using LeagueNiteAPI.Data;

namespace LeagueNiteAPI.Hubs;

[Authorize]
public class EventHub : Hub
{
    private readonly LeagueNiteDbContext _context;

    public EventHub(LeagueNiteDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Join an event room for real-time updates
    /// </summary>
    public async Task JoinEvent(string eventId)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            throw new UnauthorizedAccessException("User not authenticated");
        }

        var groupName = $"event-{eventId}";
        await Groups.AddToGroupAsync(Context.ConnectionId, groupName);
        
        Console.WriteLine($"🔧 EventHub: User {userId} joined event group {groupName}");
        
        // Notify others in the group
        await Clients.Group(groupName).SendAsync("UserJoinedEvent", userId, eventId);
    }

    /// <summary>
    /// Leave an event room
    /// </summary>
    public async Task LeaveEvent(string eventId)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var groupName = $"event-{eventId}";
        
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, groupName);
        
        Console.WriteLine($"🔧 EventHub: User {userId} left event group {groupName}");
        
        // Notify others in the group
        await Clients.Group(groupName).SendAsync("UserLeftEvent", userId, eventId);
    }

    /// <summary>
    /// Notify all users in an event about updates
    /// </summary>
    public async Task NotifyEventUpdate(string eventId, string updateType, object data)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var groupName = $"event-{eventId}";
        
        Console.WriteLine($"🔧 EventHub: Broadcasting {updateType} update for event {eventId} by user {userId}");
        
        await Clients.Group(groupName).SendAsync("EventUpdated", eventId, updateType, data, userId);
    }

    /// <summary>
    /// Join the global events room for general event updates
    /// </summary>
    public async Task JoinEventsRoom()
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId))
        {
            throw new UnauthorizedAccessException("User not authenticated");
        }

        await Groups.AddToGroupAsync(Context.ConnectionId, "events-room");
        Console.WriteLine($"🔧 EventHub: User {userId} joined global events room");
    }

    /// <summary>
    /// Leave the global events room
    /// </summary>
    public async Task LeaveEventsRoom()
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, "events-room");
        Console.WriteLine($"🔧 EventHub: User {userId} left global events room");
    }

    /// <summary>
    /// Broadcast event creation to all users
    /// </summary>
    public async Task BroadcastEventCreated(object eventData)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        Console.WriteLine($"🔧 EventHub: Broadcasting event creation by user {userId}");
        
        await Clients.Group("events-room").SendAsync("EventCreated", eventData, userId);
    }

    /// <summary>
    /// Broadcast event deletion to all users
    /// </summary>
    public async Task BroadcastEventDeleted(string eventId)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        Console.WriteLine($"🔧 EventHub: Broadcasting event deletion {eventId} by user {userId}");
        
        await Clients.Group("events-room").SendAsync("EventDeleted", eventId, userId);
    }

    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userEmail = Context.User?.FindFirst(ClaimTypes.Email)?.Value;
        
        Console.WriteLine($"🔧 EventHub: User connected - ID: {userId}, Email: {userEmail}");
        
        // Automatically join the global events room
        await JoinEventsRoom();
        
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        Console.WriteLine($"🔧 EventHub: User disconnected - ID: {userId}");
        
        if (exception != null)
        {
            Console.WriteLine($"🔧 EventHub: Disconnection exception: {exception.Message}");
        }
        
        await base.OnDisconnectedAsync(exception);
    }
}
