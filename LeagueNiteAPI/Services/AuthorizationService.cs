using LeagueNiteAPI.Models;
using LeagueNiteAPI.Models.Enums;
using System.Security.Claims;

namespace LeagueNiteAPI.Services
{
    public interface IAuthorizationService
    {
        bool HasPermission(ClaimsPrincipal user, Permission permission);
        bool HasRole(ClaimsPrincipal user, UserRole role);
        bool IsResourceOwner(ClaimsPrincipal user, string resourceOwnerId);
        bool CanAccessResource(ClaimsPrincipal user, string resourceOwnerId, Permission requiredPermission);
        UserRole GetUserRole(ClaimsPrincipal user);
        Permission GetUserPermissions(ClaimsPrincipal user);
    }

    public class AuthorizationService : IAuthorizationService
    {
        private readonly Dictionary<UserRole, Permission> _rolePermissions = new()
        {
            [UserRole.Guest] = Permission.ViewPublicEvents,
            
            [UserRole.Player] = Permission.ViewOwnProfile | Permission.EditOwnProfile | 
                               Permission.ViewPublicEvents | Permission.JoinEvents | 
                               Permission.ViewOwnScores | Permission.CreateQuickGames,
            
            [UserRole.Organizer] = Permission.ViewOwnProfile | Permission.EditOwnProfile | 
                                  Permission.ViewOtherProfiles | Permission.ViewPublicEvents | 
                                  Permission.ViewAllEvents | Permission.CreateEvents | 
                                  Permission.EditOwnEvents | Permission.DeleteOwnEvents | 
                                  Permission.JoinEvents | Permission.ManageEventParticipants | 
                                  Permission.ViewEventStatistics | Permission.ModerateEventChat | 
                                  Permission.ViewOwnScores | Permission.ViewAllScores | 
                                  Permission.CreateQuickGames | Permission.ManageScoring,
            
            [UserRole.Admin] = Permission.All
        };

        public bool HasPermission(ClaimsPrincipal user, Permission permission)
        {
            if (user?.Identity?.IsAuthenticated != true)
                return permission == Permission.ViewPublicEvents;

            var userPermissions = GetUserPermissions(user);
            return (userPermissions & permission) == permission;
        }

        public bool HasRole(ClaimsPrincipal user, UserRole role)
        {
            if (user?.Identity?.IsAuthenticated != true)
                return role == UserRole.Guest;

            var userRole = GetUserRole(user);
            return userRole >= role; // Higher roles inherit lower role permissions
        }

        public bool IsResourceOwner(ClaimsPrincipal user, string resourceOwnerId)
        {
            if (user?.Identity?.IsAuthenticated != true)
                return false;

            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return userId == resourceOwnerId;
        }

        public bool CanAccessResource(ClaimsPrincipal user, string resourceOwnerId, Permission requiredPermission)
        {
            // Check if user has the required permission
            if (!HasPermission(user, requiredPermission))
                return false;

            // If it's an admin, they can access everything
            if (HasRole(user, UserRole.Admin))
                return true;

            // If it's their own resource, they can access it
            if (IsResourceOwner(user, resourceOwnerId))
                return true;

            // For organizer permissions, check if they own the resource
            if (HasRole(user, UserRole.Organizer) && IsResourceOwner(user, resourceOwnerId))
                return true;

            return false;
        }

        public UserRole GetUserRole(ClaimsPrincipal user)
        {
            if (user?.Identity?.IsAuthenticated != true)
                return UserRole.Guest;

            var roleClaim = user.FindFirst("role")?.Value;
            if (Enum.TryParse<UserRole>(roleClaim, out var role))
                return role;

            // Default to Player role for authenticated users
            return UserRole.Player;
        }

        public Permission GetUserPermissions(ClaimsPrincipal user)
        {
            var role = GetUserRole(user);
            return _rolePermissions.GetValueOrDefault(role, Permission.ViewPublicEvents);
        }
    }
}
