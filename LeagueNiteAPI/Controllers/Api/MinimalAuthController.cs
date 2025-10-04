using Microsoft.AspNetCore.Mvc;
using System.Security.Cryptography;
using System.Text;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;

namespace LeagueNiteAPI.Controllers.Api;

/// <summary>
/// Provides minimal authentication endpoints for testing and development purposes.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class MinimalAuthController : ControllerBase
{
    private readonly IConfiguration _configuration;

    /// <summary>
    /// Initializes a new instance of the MinimalAuthController.
    /// </summary>
    /// <param name="configuration">The application configuration for JWT settings.</param>
    public MinimalAuthController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    /// <summary>
    /// Registers a new user with minimal validation (for testing purposes).
    /// </summary>
    /// <param name="dto">The registration data including email, username, and password.</param>
    /// <returns>Success response with JWT token and user information.</returns>
    [HttpPost("register")]
    public IActionResult Register([FromBody] MinimalRegisterDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // For now, just return success - we'll add database later
            var token = GenerateJwtToken(dto.Email);
            
            return Ok(new
            {
                success = true,
                message = "Registration successful (minimal mode)",
                accessToken = token,
                user = new
                {
                    email = dto.Email,
                    userName = dto.UserName
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    /// <summary>
    /// Authenticates a user with minimal validation (for testing purposes).
    /// </summary>
    /// <param name="dto">The login credentials including email and password.</param>
    /// <returns>Success response with JWT token and user information.</returns>
    [HttpPost("login")]
    public IActionResult Login([FromBody] MinimalLoginDto dto)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // For now, just return success - we'll add database validation later
            var token = GenerateJwtToken(dto.Email);
            
            return Ok(new
            {
                success = true,
                message = "Login successful (minimal mode)",
                accessToken = token,
                user = new
                {
                    email = dto.Email
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    /// <summary>
    /// Tests the minimal authentication controller functionality.
    /// </summary>
    /// <returns>Success response indicating the controller is working.</returns>
    [HttpGet("test")]
    public IActionResult Test()
    {
        return Ok(new
        {
            success = true,
            message = "Minimal Auth Controller is working!",
            timestamp = DateTime.UtcNow
        });
    }

    /// <summary>
    /// Generates a JWT token for the specified email.
    /// </summary>
    /// <param name="email">The email address to include in the token claims.</param>
    /// <returns>A JWT token string.</returns>
    private string GenerateJwtToken(string email)
    {
        var jwtKey = _configuration["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key not configured");
        var jwtIssuer = _configuration["Jwt:Issuer"] ?? throw new InvalidOperationException("JWT Issuer not configured");
        var jwtAudience = _configuration["Jwt:Audience"] ?? throw new InvalidOperationException("JWT Audience not configured");

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.Email, email),
            new Claim(ClaimTypes.NameIdentifier, email),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
        };

        var token = new JwtSecurityToken(
            issuer: jwtIssuer,
            audience: jwtAudience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(1),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

/// <summary>
/// Data transfer object for minimal user registration.
/// </summary>
public class MinimalRegisterDto
{
    /// <summary>
    /// Gets or sets the user's email address.
    /// </summary>
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the user's username.
    /// </summary>
    public string UserName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the user's password.
    /// </summary>
    public string Password { get; set; } = string.Empty;
}

/// <summary>
/// Data transfer object for minimal user login.
/// </summary>
public class MinimalLoginDto
{
    /// <summary>
    /// Gets or sets the user's email address.
    /// </summary>
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the user's password.
    /// </summary>
    public string Password { get; set; } = string.Empty;
}
