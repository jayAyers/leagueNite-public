using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using LeagueNiteAPI.Services.Interfaces;
using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Attributes;
using LeagueNiteAPI.Models.Enums;

namespace LeagueNiteAPI.Controllers.Api;

/// <summary>
/// Handles authentication operations including registration, login, password reset, and token management
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    /// <summary>
    /// Initializes a new instance of the AuthController
    /// </summary>
    /// <param name="authService">The authentication service</param>
    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    /// <summary>
    /// Registers a new user account
    /// </summary>
    /// <param name="dto">Registration details including email, username, and password</param>
    /// <returns>Authentication response with tokens and user information</returns>
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var result = await _authService.RegisterAsync(dto);
        return Ok(result);
    }

    /// <summary>
    /// Authenticates a user and returns access tokens
    /// </summary>
    /// <param name="dto">Login credentials</param>
    /// <returns>Authentication response with tokens and user information</returns>
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var result = await _authService.LoginAsync(dto);
        return Ok(result);
    }

    /// <summary>
    /// Initiates the password reset process by sending a reset link to the user's email
    /// </summary>
    /// <param name="dto">Email address for password reset</param>
    /// <returns>Success status and message</returns>
    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var result = await _authService.ForgotPasswordAsync(dto.Email);
        return Ok(new { success = result, message = "Password reset link sent to your email." });
    }

    /// <summary>
    /// Resets the user's password using a reset token
    /// </summary>
    /// <param name="dto">Password reset details including token and new password</param>
    /// <returns>Success status and message</returns>
    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var result = await _authService.ResetPasswordAsync(dto);
        return Ok(new { success = result, message = "Password reset successfully." });
    }

    /// <summary>
    /// Refreshes an expired access token using a valid refresh token
    /// </summary>
    /// <param name="dto">Refresh token</param>
    /// <returns>New authentication response with fresh tokens</returns>
    [HttpPost("refresh-token")]
    public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var result = await _authService.RefreshTokenAsync(dto.RefreshToken);
        return Ok(result);
    }

    /// <summary>
    /// Logs out the user by invalidating the refresh token
    /// </summary>
    /// <param name="dto">Refresh token to invalidate</param>
    /// <returns>Success status and message</returns>
    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout([FromBody] RefreshTokenDto dto)
    {
        var result = await _authService.LogoutAsync(dto.RefreshToken);
        return Ok(new { success = result, message = "Logged out successfully." });
    }

    /// <summary>
    /// Gets the current authenticated user's information
    /// </summary>
    /// <returns>Current user details</returns>
    [HttpGet("me")]
    [Authorize]
    [RequirePermission(Permission.ViewOwnProfile)]
    public IActionResult GetCurrentUser()
    {
        return Ok(new { message = "Current user endpoint - working!" });
    }
}