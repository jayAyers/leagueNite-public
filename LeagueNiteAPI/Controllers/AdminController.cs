using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Models.Enums;
using System.Security.Claims;

namespace LeagueNiteAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] // Require authentication for all admin operations
    public class AdminController : ControllerBase
    {
        private readonly LeagueNiteDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly ILogger<AdminController> _logger;

        public AdminController(
            LeagueNiteDbContext context, 
            UserManager<ApplicationUser> userManager,
            RoleManager<IdentityRole> roleManager,
            ILogger<AdminController> logger)
        {
            _context = context;
            _userManager = userManager;
            _roleManager = roleManager;
            _logger = logger;
        }

        private string? GetCurrentUserId()
        {
            return User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
                   User.FindFirst("sub")?.Value ??
                   User.FindFirst("user_id")?.Value;
        }

        private async Task<bool> IsCurrentUserAdmin()
        {
            var userId = GetCurrentUserId();
            if (string.IsNullOrEmpty(userId)) return false;

            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return false;

            return await _userManager.IsInRoleAsync(user, "Admin");
        }

        [HttpPost("make-admin")]
        public async Task<IActionResult> MakeUserAdmin([FromBody] MakeAdminRequest request)
        {
            // Check if current user is admin
            if (!await IsCurrentUserAdmin())
            {
                return Forbid("Only administrators can grant admin privileges");
            }

            try
            {
                var user = await _userManager.FindByEmailAsync(request.Email);
                if (user == null)
                {
                    return NotFound($"User with email {request.Email} not found");
                }

                // Check if user is already admin
                if (await _userManager.IsInRoleAsync(user, "Admin"))
                {
                    return BadRequest("User is already an administrator");
                }

                // Add user to Admin role
                var result = await _userManager.AddToRoleAsync(user, "Admin");
                if (result.Succeeded)
                {
                    _logger.LogInformation($"User {request.Email} has been granted admin privileges by {GetCurrentUserId()}");
                    return Ok(new { message = $"User {request.Email} has been granted admin privileges" });
                }
                else
                {
                    return BadRequest($"Failed to grant admin privileges: {string.Join(", ", result.Errors.Select(e => e.Description))}");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error granting admin privileges to user {Email}", request.Email);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpPost("remove-admin")]
        public async Task<IActionResult> RemoveUserAdmin([FromBody] MakeAdminRequest request)
        {
            // Check if current user is admin
            if (!await IsCurrentUserAdmin())
            {
                return Forbid("Only administrators can remove admin privileges");
            }

            try
            {
                var user = await _userManager.FindByEmailAsync(request.Email);
                if (user == null)
                {
                    return NotFound($"User with email {request.Email} not found");
                }

                // Check if user is admin
                if (!await _userManager.IsInRoleAsync(user, "Admin"))
                {
                    return BadRequest("User is not an administrator");
                }

                // Remove user from Admin role
                var result = await _userManager.RemoveFromRoleAsync(user, "Admin");
                if (result.Succeeded)
                {
                    _logger.LogInformation($"Admin privileges removed from user {request.Email} by {GetCurrentUserId()}");
                    return Ok(new { message = $"Admin privileges removed from user {request.Email}" });
                }
                else
                {
                    return BadRequest($"Failed to remove admin privileges: {string.Join(", ", result.Errors.Select(e => e.Description))}");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error removing admin privileges from user {Email}", request.Email);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("admin-status")]
        public async Task<IActionResult> GetAdminStatus()
        {
            try
            {
                var userId = GetCurrentUserId();
                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized();
                }

                var user = await _userManager.FindByIdAsync(userId);
                if (user == null)
                {
                    return NotFound("User not found");
                }

                var isAdmin = await _userManager.IsInRoleAsync(user, "Admin");
                var roles = await _userManager.GetRolesAsync(user);

                return Ok(new
                {
                    userId = userId,
                    email = user.Email,
                    isAdmin = isAdmin,
                    roles = roles,
                    userName = $"{user.FirstName} {user.LastName}".Trim()
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting admin status for user {UserId}", GetCurrentUserId());
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("all-admins")]
        public async Task<IActionResult> GetAllAdmins()
        {
            // Check if current user is admin
            if (!await IsCurrentUserAdmin())
            {
                return Forbid("Only administrators can view admin list");
            }

            try
            {
                var adminUsers = await _userManager.GetUsersInRoleAsync("Admin");
                var adminList = adminUsers.Select(user => new
                {
                    id = user.Id,
                    email = user.Email,
                    firstName = user.FirstName,
                    lastName = user.LastName,
                    userName = $"{user.FirstName} {user.LastName}".Trim(),
                    isActive = user.IsActive,
                    emailConfirmed = user.EmailConfirmed
                }).ToList();

                return Ok(new { admins = adminList, count = adminList.Count });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting admin list");
                return StatusCode(500, "Internal server error");
            }
        }

        // Emergency endpoint to create first admin (only works if no admins exist)
        [HttpPost("create-first-admin")]
        public async Task<IActionResult> CreateFirstAdmin([FromBody] CreateFirstAdminRequest request)
        {
            try
            {
                // Check if any admins exist
                var existingAdmins = await _userManager.GetUsersInRoleAsync("Admin");
                if (existingAdmins.Any())
                {
                    return BadRequest("Administrators already exist. Use the make-admin endpoint instead.");
                }

                var user = await _userManager.FindByEmailAsync(request.Email);
                if (user == null)
                {
                    return NotFound($"User with email {request.Email} not found");
                }

                // Add user to Admin role
                var result = await _userManager.AddToRoleAsync(user, "Admin");
                if (result.Succeeded)
                {
                    _logger.LogInformation($"First admin created: {request.Email}");
                    return Ok(new { message = $"User {request.Email} has been set as the first administrator" });
                }
                else
                {
                    return BadRequest($"Failed to create first admin: {string.Join(", ", result.Errors.Select(e => e.Description))}");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating first admin for user {Email}", request.Email);
                return StatusCode(500, "Internal server error");
            }
        }
    }

    public class MakeAdminRequest
    {
        public string Email { get; set; } = string.Empty;
    }

    public class CreateFirstAdminRequest
    {
        public string Email { get; set; } = string.Empty;
    }
}
