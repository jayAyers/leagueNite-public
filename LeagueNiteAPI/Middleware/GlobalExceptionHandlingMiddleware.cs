using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace LeagueNiteAPI.Middleware;

public class GlobalExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionHandlingMiddleware> _logger;
    private readonly IHostEnvironment _environment;

    public GlobalExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<GlobalExceptionHandlingMiddleware> logger,
        IHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An unhandled exception occurred while processing the request");
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        // Check if this is an API request or MVC request
        var isApiRequest = context.Request.Path.StartsWithSegments("/api") || 
                          context.Request.Headers["Accept"].Any(h => h.Contains("application/json"));
        
        if (isApiRequest)
        {
            await HandleApiExceptionAsync(context, exception);
        }
        else
        {
            await HandleMvcExceptionAsync(context, exception);
        }
    }

    private async Task HandleApiExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";
        
        var response = new ProblemDetails();
        
        switch (exception)
        {
            case ArgumentException argEx:
                response.Title = "Invalid Argument";
                response.Status = (int)HttpStatusCode.BadRequest;
                response.Detail = argEx.Message;
                break;
                
            case UnauthorizedAccessException:
                response.Title = "Unauthorized Access";
                response.Status = (int)HttpStatusCode.Unauthorized;
                response.Detail = "You are not authorized to access this resource";
                break;
                
            case KeyNotFoundException:
                response.Title = "Resource Not Found";
                response.Status = (int)HttpStatusCode.NotFound;
                response.Detail = "The requested resource was not found";
                break;
                
            case InvalidOperationException invOpEx:
                response.Title = "Invalid Operation";
                response.Status = (int)HttpStatusCode.BadRequest;
                response.Detail = invOpEx.Message;
                break;
                
            case TimeoutException:
                response.Title = "Request Timeout";
                response.Status = (int)HttpStatusCode.RequestTimeout;
                response.Detail = "The request timed out. Please try again";
                break;
                
            default:
                response.Title = "Internal Server Error";
                response.Status = (int)HttpStatusCode.InternalServerError;
                response.Detail = _environment.IsDevelopment() 
                    ? exception.Message 
                    : "An error occurred while processing your request";
                break;
        }

        // Add additional error details in development
        if (_environment.IsDevelopment())
        {
            response.Extensions["stackTrace"] = exception.StackTrace;
            response.Extensions["innerException"] = exception.InnerException?.Message;
        }

        // Add trace ID for correlation
        response.Extensions["traceId"] = context.TraceIdentifier;
        response.Instance = context.Request.Path;

        context.Response.StatusCode = response.Status ?? (int)HttpStatusCode.InternalServerError;

        var jsonResponse = JsonSerializer.Serialize(response, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = true
        });

        await context.Response.WriteAsync(jsonResponse);
    }

    private async Task HandleMvcExceptionAsync(HttpContext context, Exception exception)
    {
        // For MVC requests, log the error and redirect to error page
        _logger.LogError(exception, "MVC Exception: {Message}", exception.Message);
        
        // Don't handle response if it's already started
        if (context.Response.HasStarted)
        {
            return;
        }

        // Set status code based on exception type
        var statusCode = exception switch
        {
            ArgumentException => 400,
            UnauthorizedAccessException => 401,
            KeyNotFoundException => 404,
            InvalidOperationException => 400,
            TimeoutException => 408,
            _ => 500
        };

        context.Response.StatusCode = statusCode;
        
        // For 404s, redirect to not found page
        if (statusCode == 404)
        {
            context.Response.Redirect("/Home/NotFound");
            return;
        }
        
        // For other errors, redirect to generic error page
        context.Response.Redirect("/Home/Error");
    }
}