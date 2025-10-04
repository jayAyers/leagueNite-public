using LeagueNiteAPI.Models.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using System.Security.Claims;

namespace LeagueNiteAPI.Attributes
{
    /// <summary>
    /// Authorization attribute that enforces permission requirements for controller actions
    /// </summary>
    public class RequirePermissionAttribute : Attribute, IAuthorizationFilter
    {
        private readonly Permission _requiredPermission;
        private readonly bool _allowResourceOwner;

        /// <summary>
        /// Initializes a new instance of the RequirePermissionAttribute
        /// </summary>
        /// <param name="requiredPermission">The permission required to access the resource</param>
        /// <param name="allowResourceOwner">Whether to allow access if the user owns the resource</param>
        public RequirePermissionAttribute(Permission requiredPermission, bool allowResourceOwner = true)
        {
            _requiredPermission = requiredPermission;
            _allowResourceOwner = allowResourceOwner;
        }

        /// <summary>
        /// Performs authorization check when the attribute is invoked
        /// </summary>
        /// <param name="context">The authorization filter context</param>
        public void OnAuthorization(AuthorizationFilterContext context)
        {
            var user = context.HttpContext.User;
            
            // Check if user is authenticated
            if (user?.Identity?.IsAuthenticated != true)
            {
                // Allow guest access only for public permissions
                if (_requiredPermission == Permission.ViewPublicEvents)
                    return;
                
                context.Result = new UnauthorizedObjectResult(new { message = "Authentication required" });
                return;
            }

            // Get authorization service
            var authService = context.HttpContext.RequestServices.GetService<LeagueNiteAPI.Services.IAuthorizationService>();
            if (authService == null)
            {
                context.Result = new StatusCodeResult(500);
                return;
            }

            // Check if user has required permission
            if (!authService.HasPermission(user, _requiredPermission))
            {
                // If allowResourceOwner is true, check if user owns the resource
                if (_allowResourceOwner)
                {
                    var resourceOwnerId = GetResourceOwnerId(context);
                    if (string.IsNullOrEmpty(resourceOwnerId) || !authService.IsResourceOwner(user, resourceOwnerId))
                    {
                        context.Result = new ForbidResult();
                        return;
                    }
                }
                else
                {
                    context.Result = new ForbidResult();
                    return;
                }
            }
        }

        private string? GetResourceOwnerId(AuthorizationFilterContext context)
        {
            // Try to get resource owner ID from route parameters
            if (context.RouteData.Values.TryGetValue("userId", out var userId))
                return userId?.ToString();

            if (context.RouteData.Values.TryGetValue("id", out var id))
            {
                // For events, we might need to look up the owner
                // This is a simplified version - in practice, you'd query the database
                return id?.ToString();
            }

            return null;
        }
    }
}
