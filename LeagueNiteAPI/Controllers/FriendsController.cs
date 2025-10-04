using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Models.Enums;
using System.Security.Claims;

namespace LeagueNiteAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class FriendsController : ControllerBase
    {
        private readonly LeagueNiteDbContext _context;
        private readonly ILogger<FriendsController> _logger;

        public FriendsController(LeagueNiteDbContext context, ILogger<FriendsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpGet("test")]
        public ActionResult TestAuth()
        {
            var userId = GetCurrentUserId();
            var claims = User.Claims.Select(c => new { c.Type, c.Value }).ToList();
            var subClaim = User.FindFirst("sub")?.Value;
            var userIdClaim = User.FindFirst("user_id")?.Value;
            var nameClaim = User.FindFirst("name")?.Value;
            var emailClaim = User.FindFirst("email")?.Value;
            
            return Ok(new { 
                message = "Authentication test successful",
                userId = userId,
                subClaim = subClaim,
                userIdClaim = userIdClaim,
                nameClaim = nameClaim,
                emailClaim = emailClaim,
                claims = claims,
                isAuthenticated = User.Identity?.IsAuthenticated ?? false
            });
        }

        [HttpGet("debug/users")]
        public async Task<ActionResult> DebugUsers()
        {
            try
            {
                var allUsers = await _context.Users
                    .Select(u => new { u.Id, u.Email, u.FirstName, u.LastName, u.IsActive })
                    .ToListAsync();
                
                return Ok(new { 
                    totalUsers = allUsers.Count,
                    users = allUsers,
                    database = "Main API Database (Port 7003)"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("debug/auth-users")]
        public async Task<ActionResult> DebugAuthUsers()
        {
            try
            {
                // This will show us what's in the current database context
                var allUsers = await _context.Users
                    .Select(u => new { u.Id, u.Email, u.FirstName, u.LastName, u.IsActive })
                    .ToListAsync();
                
                return Ok(new { 
                    totalUsers = allUsers.Count,
                    users = allUsers,
                    database = "Current Database Context",
                    connectionString = _context.Database.GetConnectionString()
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<FriendDto>>> GetFriends()
        {
            var userId = GetCurrentUserId();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var friends = await _context.Friendships
                .Include(f => f.Requester)
                .Include(f => f.Addressee)
                .Where(f => (f.RequesterId == userId || f.AddresseeId == userId) && 
                           f.Status == FriendshipStatus.Accepted)
                .Select(f => new FriendDto
                {
                    Id = f.RequesterId == userId ? f.AddresseeId : f.RequesterId,
                    Name = f.RequesterId == userId ? 
                           (f.Addressee.FirstName + " " + f.Addressee.LastName).Trim() : 
                           (f.Requester.FirstName + " " + f.Requester.LastName).Trim(),
                    Email = f.RequesterId == userId ? f.Addressee.Email : f.Requester.Email,
                    AcceptedAt = f.AcceptedAt
                })
                .ToListAsync();

            return Ok(friends);
        }

        [HttpGet("requests")]
        public async Task<ActionResult<IEnumerable<FriendRequestDto>>> GetFriendRequests()
        {
            var userId = GetCurrentUserId();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var requests = await _context.Friendships
                .Include(f => f.Requester)
                .Where(f => f.AddresseeId == userId && f.Status == FriendshipStatus.Pending)
                .Select(f => new FriendRequestDto
                {
                    Id = f.Id,
                    RequesterId = f.RequesterId,
                    RequesterName = (f.Requester.FirstName + " " + f.Requester.LastName).Trim(),
                    RequesterEmail = f.Requester.Email,
                    Message = f.Message,
                    CreatedAt = f.CreatedAt
                })
                .ToListAsync();

            return Ok(requests);
        }

        [HttpGet("requests/sent")]
        public async Task<ActionResult<IEnumerable<SentFriendRequestDto>>> GetSentFriendRequests()
        {
            var userId = GetCurrentUserId();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var sentRequests = await _context.Friendships
                .Include(f => f.Addressee)
                .Where(f => f.RequesterId == userId && f.Status == FriendshipStatus.Pending)
                .Select(f => new SentFriendRequestDto
                {
                    Id = f.Id,
                    AddresseeId = f.AddresseeId,
                    AddresseeName = (f.Addressee.FirstName + " " + f.Addressee.LastName).Trim(),
                    AddresseeEmail = f.Addressee.Email,
                    Message = f.Message,
                    CreatedAt = f.CreatedAt
                })
                .ToListAsync();

            return Ok(sentRequests);
        }

        [HttpPost("send")]
        public async Task<ActionResult> SendFriendRequest([FromBody] SendFriendRequestDto request)
        {
            var userId = GetCurrentUserId();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            if (userId == request.AddresseeId)
            {
                return BadRequest("Cannot send friend request to yourself");
            }

            // Check if user exists
            var addressee = await _context.Users.FindAsync(request.AddresseeId);
            if (addressee == null)
            {
                return NotFound("User not found");
            }

            // Check if friendship already exists
            var existingFriendship = await _context.Friendships
                .FirstOrDefaultAsync(f => 
                    (f.RequesterId == userId && f.AddresseeId == request.AddresseeId) ||
                    (f.RequesterId == request.AddresseeId && f.AddresseeId == userId));

            if (existingFriendship != null)
            {
                if (existingFriendship.Status == FriendshipStatus.Accepted)
                {
                    return BadRequest("Already friends with this user");
                }
                else if (existingFriendship.Status == FriendshipStatus.Pending)
                {
                    return BadRequest("Friend request already pending");
                }
                else if (existingFriendship.Status == FriendshipStatus.Declined)
                {
                    // Update existing declined request
                    existingFriendship.Status = FriendshipStatus.Pending;
                    existingFriendship.Message = request.Message;
                    existingFriendship.CreatedAt = DateTime.UtcNow;
                    existingFriendship.DeclinedAt = null;
                }
            }
            else
            {
                // Create new friendship request
                var friendship = new Friendship
                {
                    RequesterId = userId,
                    AddresseeId = request.AddresseeId,
                    Status = FriendshipStatus.Pending,
                    Message = request.Message,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Friendships.Add(friendship);
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Friend request sent successfully" });
        }

        [HttpPost("{requestId}/accept")]
        public async Task<ActionResult> AcceptFriendRequest(Guid requestId)
        {
            var userId = GetCurrentUserId();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var friendship = await _context.Friendships
                .FirstOrDefaultAsync(f => f.Id == requestId && f.AddresseeId == userId);

            if (friendship == null)
            {
                return NotFound("Friend request not found");
            }

            if (friendship.Status != FriendshipStatus.Pending)
            {
                return BadRequest("Friend request is not pending");
            }

            friendship.Status = FriendshipStatus.Accepted;
            friendship.AcceptedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Friend request accepted successfully" });
        }

        [HttpPost("{requestId}/decline")]
        public async Task<ActionResult> DeclineFriendRequest(Guid requestId)
        {
            var userId = GetCurrentUserId();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var friendship = await _context.Friendships
                .FirstOrDefaultAsync(f => f.Id == requestId && f.AddresseeId == userId);

            if (friendship == null)
            {
                return NotFound("Friend request not found");
            }

            if (friendship.Status != FriendshipStatus.Pending)
            {
                return BadRequest("Friend request is not pending");
            }

            friendship.Status = FriendshipStatus.Declined;
            friendship.DeclinedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Friend request declined successfully" });
        }

        [HttpDelete("{friendId}")]
        public async Task<ActionResult> RemoveFriend(string friendId)
        {
            var userId = GetCurrentUserId();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var friendship = await _context.Friendships
                .FirstOrDefaultAsync(f => 
                    ((f.RequesterId == userId && f.AddresseeId == friendId) ||
                     (f.RequesterId == friendId && f.AddresseeId == userId)) &&
                    f.Status == FriendshipStatus.Accepted);

            if (friendship == null)
            {
                return NotFound("Friendship not found");
            }

            _context.Friendships.Remove(friendship);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Friend removed successfully" });
        }

        [HttpGet("search")]
        public async Task<ActionResult<IEnumerable<UserSearchDto>>> SearchUsers([FromQuery] string query)
        {
            var userId = GetCurrentUserId();
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            if (string.IsNullOrEmpty(query) || query.Length < 2)
            {
                return BadRequest("Search query must be at least 2 characters");
            }

            // Get existing friends and pending requests
            var existingRelationships = await _context.Friendships
                .Where(f => f.RequesterId == userId || f.AddresseeId == userId)
                .Select(f => f.RequesterId == userId ? f.AddresseeId : f.RequesterId)
                .ToListAsync();

            var users = await _context.Users
                .Where(u => u.Id != userId && 
                           !existingRelationships.Contains(u.Id) &&
                           (u.Email.Contains(query) || 
                            (u.FirstName + " " + u.LastName).Contains(query)))
                .Select(u => new UserSearchDto
                {
                    Id = u.Id,
                    Name = (u.FirstName + " " + u.LastName).Trim(),
                    Email = u.Email
                })
                .Take(10)
                .ToListAsync();

            return Ok(users);
        }

        private string? GetCurrentUserId()
        {
            return User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
                   User.FindFirst("sub")?.Value ??
                   User.FindFirst("user_id")?.Value;
        }
    }

    // DTOs
    public class FriendDto
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public DateTime? AcceptedAt { get; set; }
    }

    public class FriendRequestDto
    {
        public Guid Id { get; set; }
        public string RequesterId { get; set; } = string.Empty;
        public string RequesterName { get; set; } = string.Empty;
        public string RequesterEmail { get; set; } = string.Empty;
        public string? Message { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class SendFriendRequestDto
    {
        public string AddresseeId { get; set; } = string.Empty;
        public string? Message { get; set; }
    }

    public class SentFriendRequestDto
    {
        public Guid Id { get; set; }
        public string AddresseeId { get; set; } = string.Empty;
        public string AddresseeName { get; set; } = string.Empty;
        public string AddresseeEmail { get; set; } = string.Empty;
        public string? Message { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class UserSearchDto
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }
}
