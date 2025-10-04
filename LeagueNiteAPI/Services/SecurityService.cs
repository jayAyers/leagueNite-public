using System.Security.Cryptography;
using System.Text;
using BCrypt.Net;

namespace LeagueNiteAPI.Services;

public interface ISecurityService
{
    string GenerateSecureKey(int length = 64);
    bool IsKeySecure(string key);
    string HashPassword(string password);
    bool VerifyPassword(string password, string hash);
    string GenerateSalt();
}

public class SecurityService : ISecurityService
{
    private const int MinimumKeyLength = 32;

    public string GenerateSecureKey(int length = 64)
    {
        if (length < MinimumKeyLength)
        {
            throw new ArgumentException($"Key length must be at least {MinimumKeyLength} characters");
        }

        using (var rng = RandomNumberGenerator.Create())
        {
            var bytes = new byte[length];
            rng.GetBytes(bytes);
            return Convert.ToBase64String(bytes);
        }
    }

    public bool IsKeySecure(string key)
    {
        if (string.IsNullOrWhiteSpace(key))
            return false;

        // Check minimum length
        if (key.Length < MinimumKeyLength)
            return false;

        // Check for common weak keys
        var weakKeys = new[] { "secret", "password", "123456", "admin", "default", "test" };
        var lowerKey = key.ToLower();
        if (weakKeys.Any(weak => lowerKey.Contains(weak)))
            return false;

        // Check entropy (variety of characters)
        var hasUpper = key.Any(char.IsUpper);
        var hasLower = key.Any(char.IsLower);
        var hasDigit = key.Any(char.IsDigit);
        var hasSpecial = key.Any(c => !char.IsLetterOrDigit(c));

        return hasUpper && hasLower && hasDigit && hasSpecial;
    }

    public string HashPassword(string password)
    {
        // BCrypt automatically handles salt generation and includes it in the hash
        return BCrypt.Net.BCrypt.HashPassword(password, BCrypt.Net.BCrypt.GenerateSalt(12));
    }

    public bool VerifyPassword(string password, string hash)
    {
        try
        {
            return BCrypt.Net.BCrypt.Verify(password, hash);
        }
        catch
        {
            return false;
        }
    }

    public string GenerateSalt()
    {
        var bytes = new byte[32];
        using (var rng = RandomNumberGenerator.Create())
        {
            rng.GetBytes(bytes);
        }
        return Convert.ToBase64String(bytes);
    }
}