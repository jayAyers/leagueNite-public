using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;

namespace LeagueNiteAPI.Hubs;

[Authorize]
public class VoiceHub : Hub
{
	public override async Task OnConnectedAsync()
	{
		var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
		if (!string.IsNullOrEmpty(userId))
		{
			await Groups.AddToGroupAsync(Context.ConnectionId, $"User_{userId}");
			await Clients.Caller.SendAsync("VoiceConnected", new { userId, connectionId = Context.ConnectionId });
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
	/// Broadcast minimal voice clause state to all connections of this user.
	/// Caller provides a lightweight payload; hub tags it with user and timestamp.
	/// </summary>
	public async Task BroadcastClauseUpdate(object state)
	{
		var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
		if (string.IsNullOrEmpty(userId))
		{
			await Clients.Caller.SendAsync("Error", "User not authenticated");
			return;
		}

		await Clients.Group($"User_{userId}").SendAsync("VoiceClauseUpdated", new
		{
			state,
			userId,
			sourceConnectionId = Context.ConnectionId,
			timestamp = DateTime.UtcNow
		});
	}
}
