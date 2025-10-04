using System.Security.Claims;
using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Services.Interfaces;

public interface IJwtService
{
    string GenerateAccessToken(ApplicationUser user);
    string GenerateRefreshToken();
    ClaimsPrincipal? ValidateToken(string token);
}
