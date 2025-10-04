using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Services.Interfaces;
using BCrypt.Net;
using Microsoft.Extensions.Logging;

namespace LeagueNiteAPI.Services;

public class AuthService : IAuthService
{
    private readonly AuthDbContext _context;
    private readonly IJwtService _jwtService;
    private readonly IEmailService _emailService;
    private readonly ILogger<AuthService> _logger;
    private readonly UserSyncNotificationService _userSyncNotificationService;

    public AuthService(AuthDbContext context, IJwtService jwtService, IEmailService emailService, ILogger<AuthService> logger, UserSyncNotificationService userSyncNotificationService)
    {
        _context = context;
        _jwtService = jwtService;
        _emailService = emailService;
        _logger = logger;
        _userSyncNotificationService = userSyncNotificationService;
    }

    public async Task<AuthResult> RegisterAsync(RegisterDto dto)
    {
        try
        {
            // Check if user already exists
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
            {
                return new AuthResult 
                { 
                    Success = false, 
                    Message = "User with this email already exists" 
                };
            }

            // Create new user
            var user = new ApplicationUser
            {
                Id = Guid.NewGuid().ToString(),
                UserName = dto.Email,
                Email = dto.Email,
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                EmailConfirmed = true, // For simplicity, skip email confirmation
                DateJoined = DateTime.UtcNow
            };

            // Hash password
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            // Send welcome email
            await _emailService.SendWelcomeEmailAsync(user.Email, user.UserName);

            // Notify Main API about new user registration
            try
            {
                await _userSyncNotificationService.NotifyUserRegisteredAsync(
                    user.Id, 
                    user.Email ?? "", 
                    user.FirstName, 
                    user.LastName
                );
                _logger.LogInformation($"✅ Successfully notified Main API about new user: {user.Email}");
            }
            catch (Exception syncEx)
            {
                // Don't fail registration if sync fails - just log it
                _logger.LogWarning(syncEx, $"⚠️ Failed to sync user {user.Email} to Main API, but registration succeeded");
            }

            return new AuthResult
            {
                Success = true,
                Message = "User registered successfully",
                User = new UserDto
                {
                    Id = user.Id,
                    Email = user.Email ?? "",
                    UserName = user.UserName ?? ""
                }
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Registration failed for email: {Email}", dto.Email);
            return new AuthResult
            {
                Success = false,
                Message = $"Registration failed: {ex.Message}",
                InnerError = ex.InnerException?.Message
            };
        }
    }

    public async Task<AuthResult> LoginAsync(LoginDto dto)
    {
        try
        {
            // Find user by email - select only needed fields to avoid Role column issue
            var user = await _context.Users
                .Where(u => u.Email == dto.Email)
                .Select(u => new {
                    u.Id,
                    u.Email,
                    u.UserName,
                    u.PasswordHash,
                    u.FirstName,
                    u.LastName
                })
                .FirstOrDefaultAsync();

            if (user == null)
            {
                return new AuthResult
                {
                    Success = false,
                    Message = "Invalid email or password"
                };
            }

            // Verify password
            if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            {
                return new AuthResult
                {
                    Success = false,
                    Message = "Invalid email or password"
                };
            }

            // Create temporary user object for JWT generation
            var userForToken = new ApplicationUser
            {
                Id = user.Id,
                Email = user.Email,
                UserName = user.UserName,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Role = LeagueNiteAPI.Models.Enums.UserRole.Player // Default role to avoid database query
            };

            // Generate tokens
            var accessToken = _jwtService.GenerateAccessToken(userForToken);
            var refreshToken = _jwtService.GenerateRefreshToken();

            // Save refresh token
            var refreshTokenEntity = new RefreshToken
            {
                UserId = user.Id,
                Token = refreshToken,
                Expires = DateTime.UtcNow.AddDays(7),
                CreatedAt = DateTime.UtcNow
            };

            _context.RefreshTokens.Add(refreshTokenEntity);
            await _context.SaveChangesAsync();

            return new AuthResult
            {
                Success = true,
                Message = "Login successful",
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                ExpiresAt = DateTime.UtcNow.AddHours(1),
                TokenType = "Bearer",
                User = new UserDto
                {
                    Id = user.Id,
                    Email = user.Email ?? "",
                    UserName = user.UserName ?? ""
                }
            };
        }
        catch (Exception ex)
        {
            return new AuthResult
            {
                Success = false,
                Message = $"Login failed: {ex.Message}",
                InnerError = ex.InnerException?.Message ?? ex.StackTrace
            };
        }
    }

    public async Task<bool> ForgotPasswordAsync(string email)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
            if (user == null)
            {
                // Don't reveal if user exists or not
                return true;
            }

            // Generate reset token
            var resetToken = Guid.NewGuid().ToString();
            var resetTokenExpiry = DateTime.UtcNow.AddHours(1);

            // Store reset token in database (you might want to create a separate table for this)
            // For now, we'll use a simple approach
            user.ResetToken = resetToken;
            user.ResetTokenExpiry = resetTokenExpiry;
            await _context.SaveChangesAsync();

            // Send password reset email
            await _emailService.SendPasswordResetEmailAsync(user.Email ?? "", user.UserName ?? "", resetToken);

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in ForgotPasswordAsync for email: {Email}", email);
            return false;
        }
    }

    public async Task<bool> ResetPasswordAsync(ResetPasswordDto dto)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
            if (user == null)
            {
                return false;
            }

            // Validate reset token
            if (user.ResetToken != dto.Token || user.ResetTokenExpiry < DateTime.UtcNow)
            {
                return false;
            }

            // Hash new password
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);
            user.PasswordHash = passwordHash;

            // Clear reset token
            user.ResetToken = null;
            user.ResetTokenExpiry = null;

            await _context.SaveChangesAsync();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in ResetPasswordAsync for email: {Email}", dto.Email);
            return false;
        }
    }

    public async Task<AuthResult> RefreshTokenAsync(string refreshToken)
    {
        try
        {
            var tokenEntity = await _context.RefreshTokens
                .Include(rt => rt.User)
                .FirstOrDefaultAsync(rt => rt.Token == refreshToken && rt.Expires > DateTime.UtcNow);

            if (tokenEntity == null)
            {
                return new AuthResult
                {
                    Success = false,
                    Message = "Invalid or expired refresh token"
                };
            }

            // Generate new tokens
            var newAccessToken = _jwtService.GenerateAccessToken(tokenEntity.User);
            var newRefreshToken = _jwtService.GenerateRefreshToken();

            // Update refresh token
            tokenEntity.Token = newRefreshToken;
            tokenEntity.Expires = DateTime.UtcNow.AddDays(7);
            await _context.SaveChangesAsync();

            return new AuthResult
            {
                Success = true,
                Message = "Token refreshed successfully",
                AccessToken = newAccessToken,
                RefreshToken = newRefreshToken,
                ExpiresAt = DateTime.UtcNow.AddHours(1),
                TokenType = "Bearer",
                User = new UserDto
                {
                    Id = tokenEntity.User.Id,
                    Email = tokenEntity.User.Email ?? "",
                    UserName = tokenEntity.User.UserName ?? ""
                }
            };
        }
        catch (Exception ex)
        {
            return new AuthResult
            {
                Success = false,
                Message = $"Token refresh failed: {ex.Message}"
            };
        }
    }

    public async Task<bool> LogoutAsync(string refreshToken)
    {
        try
        {
            var tokenEntity = await _context.RefreshTokens
                .FirstOrDefaultAsync(rt => rt.Token == refreshToken);

            if (tokenEntity != null)
            {
                _context.RefreshTokens.Remove(tokenEntity);
                await _context.SaveChangesAsync();
            }

            return true;
        }
        catch
        {
            return false;
        }
    }
}