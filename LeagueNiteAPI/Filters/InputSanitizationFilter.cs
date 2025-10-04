using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using LeagueNiteAPI.Services;
using System.ComponentModel.DataAnnotations;
using System.Reflection;

namespace LeagueNiteAPI.Filters;

public class InputSanitizationFilter : IActionFilter
{
    private readonly IInputSanitizationService _sanitizationService;

    public InputSanitizationFilter(IInputSanitizationService sanitizationService)
    {
        _sanitizationService = sanitizationService;
    }

    public void OnActionExecuting(ActionExecutingContext context)
    {
        foreach (var argument in context.ActionArguments)
        {
            if (argument.Value != null)
            {
                SanitizeObject(argument.Value);
            }
        }
    }

    public void OnActionExecuted(ActionExecutedContext context)
    {
        // Nothing to do after action execution
    }

    private void SanitizeObject(object obj)
    {
        if (obj == null) return;

        var type = obj.GetType();

        // Skip primitive types, built-in types, and framework types
        if (type.IsPrimitive || type == typeof(string) || type.IsValueType || 
            type.Namespace?.StartsWith("System") == true || 
            type.Namespace?.StartsWith("Microsoft") == true)
        {
            return;
        }

        // Get all string properties
        var stringProperties = type.GetProperties(BindingFlags.Public | BindingFlags.Instance)
            .Where(p => p.PropertyType == typeof(string) && p.CanRead && p.CanWrite);

        foreach (var property in stringProperties)
        {
            var value = property.GetValue(obj) as string;
            if (!string.IsNullOrEmpty(value))
            {
                var sanitizedValue = SanitizePropertyValue(property, value);
                property.SetValue(obj, sanitizedValue);
            }
        }

        // Recursively sanitize complex properties
        var complexProperties = type.GetProperties(BindingFlags.Public | BindingFlags.Instance)
            .Where(p => p.CanRead && !p.PropertyType.IsPrimitive && 
                       p.PropertyType != typeof(string) && 
                       !p.PropertyType.IsValueType &&
                       p.PropertyType.Namespace?.StartsWith("System") != true &&
                       p.PropertyType.Namespace?.StartsWith("Microsoft") != true);

        foreach (var property in complexProperties)
        {
            var value = property.GetValue(obj);
            if (value != null)
            {
                SanitizeObject(value);
            }
        }
    }

    private string SanitizePropertyValue(PropertyInfo property, string value)
    {
        // Check for specific attributes or naming conventions to determine sanitization strategy
        var propertyName = property.Name.ToLower();

        // Email fields
        if (propertyName.Contains("email"))
        {
            if (!_sanitizationService.IsValidEmail(value))
            {
                throw new ValidationException($"Invalid email format in field {property.Name}");
            }
            return value; // Emails are already validated, no need to sanitize
        }

        // URL fields
        if (propertyName.Contains("url") || propertyName.Contains("link"))
        {
            if (!string.IsNullOrEmpty(value) && !_sanitizationService.IsValidUrl(value))
            {
                throw new ValidationException($"Invalid URL format in field {property.Name}");
            }
            return value;
        }

        // File name fields
        if (propertyName.Contains("filename") || propertyName.Contains("file"))
        {
            return _sanitizationService.SanitizeFileName(value);
        }

        // Description, notes, or content fields that might contain HTML
        if (propertyName.Contains("description") || propertyName.Contains("notes") || 
            propertyName.Contains("content") || propertyName.Contains("comment"))
        {
            return _sanitizationService.SanitizeHtml(value);
        }

        // Search or filter fields
        if (propertyName.Contains("search") || propertyName.Contains("filter") || 
            propertyName.Contains("query"))
        {
            return _sanitizationService.SanitizeSqlLikeInput(value);
        }

        // Default: sanitize as plain text
        return _sanitizationService.SanitizeText(value);
    }
}

// Attribute to skip sanitization for specific properties
[AttributeUsage(AttributeTargets.Property)]
public class SkipSanitizationAttribute : Attribute
{
}

// Attribute to specify custom sanitization type
[AttributeUsage(AttributeTargets.Property)]
public class SanitizationTypeAttribute : Attribute
{
    public SanitizationType Type { get; }

    public SanitizationTypeAttribute(SanitizationType type)
    {
        Type = type;
    }
}

public enum SanitizationType
{
    Text,
    Html,
    Email,
    Url,
    FileName,
    SqlLike,
    None
}