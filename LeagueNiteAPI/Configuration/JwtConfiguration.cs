using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace LeagueNiteAPI.Configuration;

/// <summary>
/// Configuration settings for JWT authentication
/// </summary>
public class JwtConfiguration
{
    /// <summary>
    /// Gets or sets the issuer of JWT tokens
    /// </summary>
    public string Issuer { get; set; } = "LeagueNiteAPI";
    /// <summary>
    /// Gets or sets the intended audience for JWT tokens
    /// </summary>
    public string Audience { get; set; } = "LeagueNiteFrontend";
    /// <summary>
    /// Gets or sets the access token expiry time in hours
    /// </summary>
    public int ExpiryInHours { get; set; } = 24;
    /// <summary>
    /// Gets or sets the refresh token expiry time in days
    /// </summary>
    public int RefreshTokenExpiryInDays { get; set; } = 7;
    /// <summary>
    /// Gets or sets the secret key used for token signing
    /// </summary>
    public string? SecretKey { get; set; }
    
    private SymmetricSecurityKey? _signingKey;

    /// <summary>
    /// Gets the symmetric security key for token signing
    /// </summary>
    /// <returns>The symmetric security key</returns>
    /// <exception cref="InvalidOperationException">Thrown when SecretKey is not configured</exception>
    public SymmetricSecurityKey GetSigningKey()
    {
        if (_signingKey == null)
        {
            if (string.IsNullOrWhiteSpace(SecretKey))
            {
                throw new InvalidOperationException("JWT SecretKey is not configured");
            }

            _signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(SecretKey));
        }

        return _signingKey;
    }

    /// <summary>
    /// Gets the token validation parameters for JWT authentication
    /// </summary>
    /// <returns>Token validation parameters configured with current settings</returns>
    public TokenValidationParameters GetTokenValidationParameters()
    {
        return new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = Issuer,
            ValidAudience = Audience,
            IssuerSigningKey = GetSigningKey(),
            ClockSkew = TimeSpan.Zero // Remove default 5 minute clock skew
        };
    }
}