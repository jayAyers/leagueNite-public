using System.Diagnostics;
using System.Text;
using System.Text.Json;

namespace LeagueNiteAPI.Middleware;

public class RequestResponseLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestResponseLoggingMiddleware> _logger;
    private readonly IHostEnvironment _environment;

    public RequestResponseLoggingMiddleware(
        RequestDelegate next,
        ILogger<RequestResponseLoggingMiddleware> logger,
        IHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        // Skip logging for static files and health checks
        if (ShouldSkipLogging(context.Request.Path))
        {
            await _next(context);
            return;
        }

        var stopwatch = Stopwatch.StartNew();
        var requestTime = DateTime.UtcNow;

        // Log request
        await LogRequestAsync(context.Request, requestTime);

        // Capture response
        var originalResponseBodyStream = context.Response.Body;
        using var responseBodyStream = new MemoryStream();
        context.Response.Body = responseBodyStream;

        try
        {
            await _next(context);
        }
        finally
        {
            stopwatch.Stop();
            
            // Log response
            await LogResponseAsync(context, requestTime, stopwatch.ElapsedMilliseconds);

            // Copy response back to original stream
            responseBodyStream.Seek(0, SeekOrigin.Begin);
            await responseBodyStream.CopyToAsync(originalResponseBodyStream);
            context.Response.Body = originalResponseBodyStream;
        }
    }

    private static bool ShouldSkipLogging(PathString path)
    {
        var pathValue = path.Value?.ToLower() ?? "";
        
        return pathValue.StartsWith("/css/") ||
               pathValue.StartsWith("/js/") ||
               pathValue.StartsWith("/images/") ||
               pathValue.StartsWith("/assets/") ||
               pathValue.StartsWith("/favicon") ||
               pathValue.StartsWith("/health") ||
               pathValue.EndsWith(".map");
    }

    private async Task LogRequestAsync(HttpRequest request, DateTime requestTime)
    {
        var requestDetails = new
        {
            Timestamp = requestTime,
            Method = request.Method,
            Path = request.Path.Value,
            QueryString = request.QueryString.Value,
            Headers = GetSafeHeaders(request.Headers.Select(h => new KeyValuePair<string, IEnumerable<string>>(h.Key, h.Value.AsEnumerable()))),
            UserAgent = request.Headers.UserAgent.ToString(),
            RemoteIpAddress = request.HttpContext.Connection.RemoteIpAddress?.ToString(),
            ContentType = request.ContentType,
            ContentLength = request.ContentLength,
            Body = await GetRequestBodyAsync(request)
        };

        _logger.LogInformation("HTTP Request: {RequestDetails}", 
            JsonSerializer.Serialize(requestDetails, new JsonSerializerOptions 
            { 
                WriteIndented = _environment.IsDevelopment() 
            }));
    }

    private async Task LogResponseAsync(HttpContext context, DateTime requestTime, long elapsedMs)
    {
        var response = context.Response;
        var responseBody = await GetResponseBodyAsync(response);

        var responseDetails = new
        {
            Timestamp = DateTime.UtcNow,
            RequestTime = requestTime,
            ElapsedMs = elapsedMs,
            StatusCode = response.StatusCode,
            ContentType = response.ContentType,
            ContentLength = response.ContentLength,
            Headers = GetSafeHeaders(response.Headers.Select(h => new KeyValuePair<string, IEnumerable<string>>(h.Key, h.Value.AsEnumerable()))),
            Body = responseBody
        };

        var logLevel = response.StatusCode >= 400 ? LogLevel.Warning : LogLevel.Information;
        
        _logger.Log(logLevel, "HTTP Response: {ResponseDetails}", 
            JsonSerializer.Serialize(responseDetails, new JsonSerializerOptions 
            { 
                WriteIndented = _environment.IsDevelopment() 
            }));
    }

    private async Task<string?> GetRequestBodyAsync(HttpRequest request)
    {
        if (!ShouldLogBody(request.ContentType))
            return "[BINARY_CONTENT]";

        if (request.ContentLength == 0 || !request.Body.CanRead)
            return null;

        request.EnableBuffering();
        request.Body.Position = 0;

        using var reader = new StreamReader(request.Body, Encoding.UTF8, leaveOpen: true);
        var body = await reader.ReadToEndAsync();
        request.Body.Position = 0;

        // Redact sensitive information
        return RedactSensitiveData(body);
    }

    private async Task<string?> GetResponseBodyAsync(HttpResponse response)
    {
        if (!ShouldLogBody(response.ContentType))
            return "[BINARY_CONTENT]";

        response.Body.Seek(0, SeekOrigin.Begin);
        using var reader = new StreamReader(response.Body, Encoding.UTF8, leaveOpen: true);
        var body = await reader.ReadToEndAsync();
        response.Body.Seek(0, SeekOrigin.Begin);

        return body;
    }

    private static bool ShouldLogBody(string? contentType)
    {
        if (string.IsNullOrEmpty(contentType))
            return false;

        var ct = contentType.ToLower();
        return ct.Contains("application/json") ||
               ct.Contains("application/xml") ||
               ct.Contains("text/") ||
               ct.Contains("application/x-www-form-urlencoded");
    }

    private static string RedactSensitiveData(string content)
    {
        if (string.IsNullOrEmpty(content))
            return content;

        // Redact common sensitive fields
        var sensitiveFields = new[] { "password", "token", "secret", "key", "authorization" };
        
        foreach (var field in sensitiveFields)
        {
            // Simple regex to redact JSON fields
            var pattern = $"\"{field}\"\\s*:\\s*\"[^\"]*\"";
            content = System.Text.RegularExpressions.Regex.Replace(
                content, pattern, $"\"{field}\":\"[REDACTED]\"", 
                System.Text.RegularExpressions.RegexOptions.IgnoreCase);
        }

        return content;
    }

    private static Dictionary<string, string> GetSafeHeaders(IEnumerable<KeyValuePair<string, IEnumerable<string>>> headers)
    {
        var safeHeaders = new Dictionary<string, string>();
        var sensitiveHeaders = new[] { "authorization", "cookie", "x-api-key", "x-auth-token" };

        foreach (var header in headers)
        {
            var key = header.Key.ToLower();
            var value = string.Join(", ", header.Value);

            if (sensitiveHeaders.Contains(key))
            {
                safeHeaders[header.Key] = "[REDACTED]";
            }
            else
            {
                safeHeaders[header.Key] = value;
            }
        }

        return safeHeaders;
    }
}