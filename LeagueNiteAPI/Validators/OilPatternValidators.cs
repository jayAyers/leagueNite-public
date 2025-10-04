using FluentValidation;
using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Validators;

public class CreateOilPatternDtoValidator : AbstractValidator<CreateOilPatternDto>
{
    public CreateOilPatternDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .WithMessage("Pattern name is required")
            .Length(3, 200)
            .WithMessage("Pattern name must be between 3 and 200 characters")
            .Matches("^[a-zA-Z0-9\\s\\-_\\.]+$")
            .WithMessage("Pattern name can only contain letters, numbers, spaces, hyphens, underscores, and periods");

        RuleFor(x => x.Description)
            .MaximumLength(1000)
            .WithMessage("Description cannot exceed 1000 characters");

        RuleFor(x => x.Type)
            .NotEmpty()
            .WithMessage("Pattern type is required")
            .Must(BeValidPatternType)
            .WithMessage("Pattern type must be one of: House Shot, Sport, Challenge, Custom");

        RuleFor(x => x.LengthFeet)
            .GreaterThan(0)
            .WithMessage("Pattern length must be greater than 0")
            .LessThanOrEqualTo(60)
            .WithMessage("Pattern length cannot exceed 60 feet");

        RuleFor(x => x.TotalVolume)
            .GreaterThan(0)
            .WithMessage("Total volume must be greater than 0")
            .LessThanOrEqualTo(50)
            .WithMessage("Total volume cannot exceed 50mL");

        RuleFor(x => x.Difficulty)
            .Must(BeValidDifficulty)
            .WithMessage("Difficulty must be one of: Easy, Medium, Hard, Expert");

        RuleFor(x => x.PatternData)
            .NotEmpty()
            .WithMessage("Pattern data is required")
            .Must(BeValidJson)
            .WithMessage("Pattern data must be valid JSON");

        RuleFor(x => x.WoodConditionData)
            .Must(BeValidJsonOrEmpty)
            .WithMessage("Wood condition data must be valid JSON if provided");

        RuleFor(x => x.HueValue)
            .InclusiveBetween(0, 360)
            .When(x => x.HueValue.HasValue)
            .WithMessage("Hue value must be between 0 and 360");

        RuleFor(x => x.Tags)
            .MaximumLength(200)
            .WithMessage("Tags cannot exceed 200 characters")
            .Must(BeValidTags)
            .When(x => !string.IsNullOrEmpty(x.Tags))
            .WithMessage("Tags must be comma-separated and contain only letters, numbers, spaces, and hyphens");
    }

    private static bool BeValidPatternType(string type)
    {
        var validTypes = new[] { "House Shot", "Sport", "Challenge", "Custom" };
        return validTypes.Contains(type);
    }

    private static bool BeValidDifficulty(string difficulty)
    {
        var validDifficulties = new[] { "Easy", "Medium", "Hard", "Expert" };
        return validDifficulties.Contains(difficulty);
    }

    private static bool BeValidJson(string json)
    {
        if (string.IsNullOrEmpty(json)) return false;
        
        try
        {
            System.Text.Json.JsonDocument.Parse(json);
            return true;
        }
        catch
        {
            return false;
        }
    }

    private static bool BeValidJsonOrEmpty(string? json)
    {
        if (string.IsNullOrEmpty(json)) return true;
        return BeValidJson(json);
    }

    private static bool BeValidTags(string tags)
    {
        if (string.IsNullOrEmpty(tags)) return true;
        
        var tagList = tags.Split(',', StringSplitOptions.RemoveEmptyEntries);
        return tagList.All(tag => 
            tag.Trim().Length > 0 && 
            tag.Trim().Length <= 30 &&
            System.Text.RegularExpressions.Regex.IsMatch(tag.Trim(), @"^[a-zA-Z0-9\s\-]+$"));
    }
}

public class UpdateOilPatternDtoValidator : AbstractValidator<UpdateOilPatternDto>
{
    public UpdateOilPatternDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .WithMessage("Pattern name is required")
            .Length(3, 200)
            .WithMessage("Pattern name must be between 3 and 200 characters")
            .Matches("^[a-zA-Z0-9\\s\\-_\\.]+$")
            .WithMessage("Pattern name can only contain letters, numbers, spaces, hyphens, underscores, and periods");

        RuleFor(x => x.Description)
            .MaximumLength(1000)
            .WithMessage("Description cannot exceed 1000 characters");

        RuleFor(x => x.LengthFeet)
            .GreaterThan(0)
            .WithMessage("Pattern length must be greater than 0")
            .LessThanOrEqualTo(60)
            .WithMessage("Pattern length cannot exceed 60 feet");

        RuleFor(x => x.TotalVolume)
            .GreaterThan(0)
            .WithMessage("Total volume must be greater than 0")
            .LessThanOrEqualTo(50)
            .WithMessage("Total volume cannot exceed 50mL");

        RuleFor(x => x.Difficulty)
            .Must(BeValidDifficulty)
            .WithMessage("Difficulty must be one of: Easy, Medium, Hard, Expert");

        RuleFor(x => x.PatternData)
            .NotEmpty()
            .WithMessage("Pattern data is required")
            .Must(BeValidJson)
            .WithMessage("Pattern data must be valid JSON");

        RuleFor(x => x.WoodConditionData)
            .Must(BeValidJsonOrEmpty)
            .WithMessage("Wood condition data must be valid JSON if provided");

        RuleFor(x => x.HueValue)
            .InclusiveBetween(0, 360)
            .When(x => x.HueValue.HasValue)
            .WithMessage("Hue value must be between 0 and 360");

        RuleFor(x => x.Tags)
            .MaximumLength(200)
            .WithMessage("Tags cannot exceed 200 characters")
            .Must(BeValidTags)
            .When(x => !string.IsNullOrEmpty(x.Tags))
            .WithMessage("Tags must be comma-separated and contain only letters, numbers, spaces, and hyphens");
    }

    private static bool BeValidDifficulty(string difficulty)
    {
        var validDifficulties = new[] { "Easy", "Medium", "Hard", "Expert" };
        return validDifficulties.Contains(difficulty);
    }

    private static bool BeValidJson(string json)
    {
        if (string.IsNullOrEmpty(json)) return false;
        
        try
        {
            System.Text.Json.JsonDocument.Parse(json);
            return true;
        }
        catch
        {
            return false;
        }
    }

    private static bool BeValidJsonOrEmpty(string? json)
    {
        if (string.IsNullOrEmpty(json)) return true;
        return BeValidJson(json);
    }

    private static bool BeValidTags(string tags)
    {
        if (string.IsNullOrEmpty(tags)) return true;
        
        var tagList = tags.Split(',', StringSplitOptions.RemoveEmptyEntries);
        return tagList.All(tag => 
            tag.Trim().Length > 0 && 
            tag.Trim().Length <= 30 &&
            System.Text.RegularExpressions.Regex.IsMatch(tag.Trim(), @"^[a-zA-Z0-9\s\-]+$"));
    }
}