using System.Text;
using System.Text.RegularExpressions;
using System.Web;

namespace LeagueNiteAPI.Services;

public interface IInputSanitizationService
{
    string SanitizeHtml(string input);
    string SanitizeText(string input);
    string SanitizeSqlLikeInput(string input);
    bool IsValidEmail(string email);
    bool IsValidUrl(string url);
    string RemoveScriptTags(string input);
    string SanitizeFileName(string fileName);
}

public class InputSanitizationService : IInputSanitizationService
{
    private static readonly Regex ScriptTagRegex = new(@"<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex HtmlTagRegex = new(@"<[^>]*>", RegexOptions.Compiled);
    private static readonly Regex EmailRegex = new(@"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$", RegexOptions.Compiled);
    private static readonly Regex UrlRegex = new(@"^https?:\/\/([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex SqlInjectionRegex = new(@"(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE|UNION|SCRIPT)\b)", RegexOptions.IgnoreCase | RegexOptions.Compiled);

    public string SanitizeHtml(string input)
    {
        if (string.IsNullOrEmpty(input))
            return string.Empty;

        // Remove script tags first
        input = RemoveScriptTags(input);

        // HTML encode the remaining content
        input = HttpUtility.HtmlEncode(input);

        // Allow certain safe HTML tags (whitelist approach)
        input = AllowSafeTags(input);

        return input.Trim();
    }

    public string SanitizeText(string input)
    {
        if (string.IsNullOrEmpty(input))
            return string.Empty;

        // Remove all HTML tags
        input = HtmlTagRegex.Replace(input, string.Empty);

        // HTML decode first, then encode to handle existing encoded content
        input = HttpUtility.HtmlDecode(input);
        input = HttpUtility.HtmlEncode(input);

        // Remove control characters except tab, line feed, and carriage return
        var sanitized = new StringBuilder();
        foreach (char c in input)
        {
            if (char.IsControl(c) && c != '\t' && c != '\n' && c != '\r')
                continue;
            sanitized.Append(c);
        }

        return sanitized.ToString().Trim();
    }

    public string SanitizeSqlLikeInput(string input)
    {
        if (string.IsNullOrEmpty(input))
            return string.Empty;

        // Remove potential SQL injection patterns
        if (SqlInjectionRegex.IsMatch(input))
        {
            throw new ArgumentException("Input contains potentially dangerous SQL keywords");
        }

        // Escape single quotes for SQL LIKE operations
        input = input.Replace("'", "''");

        // Remove other potentially dangerous characters
        input = input.Replace(";", "")
                    .Replace("--", "")
                    .Replace("/*", "")
                    .Replace("*/", "")
                    .Replace("xp_", "")
                    .Replace("sp_", "");

        return input.Trim();
    }

    public bool IsValidEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            return false;

        return EmailRegex.IsMatch(email) && email.Length <= 254; // RFC 5321 limit
    }

    public bool IsValidUrl(string url)
    {
        if (string.IsNullOrWhiteSpace(url))
            return false;

        return Uri.TryCreate(url, UriKind.Absolute, out var result) &&
               (result.Scheme == Uri.UriSchemeHttp || result.Scheme == Uri.UriSchemeHttps);
    }

    public string RemoveScriptTags(string input)
    {
        if (string.IsNullOrEmpty(input))
            return string.Empty;

        // Remove script tags and their content
        input = ScriptTagRegex.Replace(input, string.Empty);

        // Remove javascript: protocol
        input = Regex.Replace(input, @"javascript:", "", RegexOptions.IgnoreCase);

        // Remove on* event handlers
        input = Regex.Replace(input, @"\son\w+\s*=\s*[""'][^""']*[""']", "", RegexOptions.IgnoreCase);

        return input;
    }

    public string SanitizeFileName(string fileName)
    {
        if (string.IsNullOrEmpty(fileName))
            return string.Empty;

        // Remove path characters
        fileName = Path.GetFileName(fileName);

        // Remove invalid filename characters
        var invalidChars = Path.GetInvalidFileNameChars();
        foreach (var invalidChar in invalidChars)
        {
            fileName = fileName.Replace(invalidChar, '_');
        }

        // Remove additional potentially dangerous characters
        fileName = fileName.Replace("..", "")
                          .Replace("./", "")
                          .Replace("\\", "")
                          .Replace(":", "")
                          .Replace("*", "")
                          .Replace("?", "")
                          .Replace("\"", "")
                          .Replace("<", "")
                          .Replace(">", "")
                          .Replace("|", "");

        // Limit length
        if (fileName.Length > 255)
        {
            var extension = Path.GetExtension(fileName);
            var nameWithoutExtension = Path.GetFileNameWithoutExtension(fileName);
            fileName = nameWithoutExtension.Substring(0, 255 - extension.Length) + extension;
        }

        return fileName.Trim();
    }

    private static string AllowSafeTags(string input)
    {
        // This is a basic implementation - for production, consider using a proper HTML sanitization library like HtmlSanitizer
        var safeTags = new[] { "b", "i", "u", "strong", "em", "br", "p" };
        
        // For now, we'll keep it simple and not allow any HTML tags
        // In a production environment, you'd want to use a proper HTML sanitization library
        return input;
    }
}