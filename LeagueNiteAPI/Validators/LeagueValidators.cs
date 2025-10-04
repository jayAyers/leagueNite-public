using FluentValidation;
using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Validators;

public class CreateLeagueDtoValidator : AbstractValidator<CreateLeagueDto>
{
    public CreateLeagueDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .WithMessage("League name is required")
            .Length(3, 200)
            .WithMessage("League name must be between 3 and 200 characters")
            .Matches("^[a-zA-Z0-9\\s\\-_\\.\\(\\)]+$")
            .WithMessage("League name contains invalid characters");

        RuleFor(x => x.Description)
            .MaximumLength(1000)
            .WithMessage("Description cannot exceed 1000 characters");

        RuleFor(x => x.Season)
            .NotEmpty()
            .WithMessage("Season is required")
            .Length(1, 50)
            .WithMessage("Season must be between 1 and 50 characters")
            .Matches("^[a-zA-Z0-9\\s\\-_]+$")
            .WithMessage("Season contains invalid characters");

        RuleFor(x => x.StartDate)
            .GreaterThan(DateTime.UtcNow.Date)
            .WithMessage("Start date must be in the future");

        RuleFor(x => x.EndDate)
            .GreaterThan(x => x.StartDate)
            .WithMessage("End date must be after start date");

        RuleFor(x => x.EndDate)
            .LessThanOrEqualTo(DateTime.UtcNow.AddYears(2))
            .WithMessage("End date cannot be more than 2 years in the future");

        RuleFor(x => x.BowlingDay)
            .IsInEnum()
            .WithMessage("Invalid bowling day");

        RuleFor(x => x.BowlingTime)
            .Must(BeValidTime)
            .WithMessage("Bowling time must be between 6:00 AM and 11:59 PM");

        RuleFor(x => x.Format)
            .NotEmpty()
            .WithMessage("League format is required")
            .Must(BeValidFormat)
            .WithMessage("Invalid league format");

        RuleFor(x => x.NumberOfWeeks)
            .GreaterThan(0)
            .WithMessage("Number of weeks must be greater than 0")
            .LessThanOrEqualTo(52)
            .WithMessage("Number of weeks cannot exceed 52");

        RuleFor(x => x.GamesPerWeek)
            .GreaterThan(0)
            .WithMessage("Games per week must be greater than 0")
            .LessThanOrEqualTo(10)
            .WithMessage("Games per week cannot exceed 10");

        RuleFor(x => x.VenueLocation)
            .MaximumLength(200)
            .WithMessage("Venue location cannot exceed 200 characters");

        RuleFor(x => x.MaxTeams)
            .GreaterThan(0)
            .WithMessage("Maximum teams must be greater than 0")
            .LessThanOrEqualTo(100)
            .WithMessage("Maximum teams cannot exceed 100");

        RuleFor(x => x.EntryFee)
            .GreaterThanOrEqualTo(0)
            .WithMessage("Entry fee cannot be negative")
            .LessThanOrEqualTo(1000)
            .WithMessage("Entry fee cannot exceed $1000");

        RuleFor(x => x.PrizePool)
            .GreaterThanOrEqualTo(0)
            .WithMessage("Prize pool cannot be negative")
            .LessThanOrEqualTo(50000)
            .WithMessage("Prize pool cannot exceed $50,000");

        // Business rule: Prize pool should generally be related to entry fee and max teams
        RuleFor(x => x.PrizePool)
            .Must((dto, prizePool) => prizePool <= dto.EntryFee * dto.MaxTeams * 2)
            .WithMessage("Prize pool seems unrealistic compared to entry fees")
            .When(x => x.EntryFee > 0 && x.MaxTeams > 0);
    }

    private static bool BeValidTime(TimeSpan time)
    {
        // Allow bowling times between 6:00 AM and 11:59 PM
        return time >= TimeSpan.FromHours(6) && time < TimeSpan.FromHours(24);
    }

    private static bool BeValidFormat(string format)
    {
        var validFormats = new[]
        {
            "Individual", "Team", "Doubles", "Mixed Doubles",
            "Handicap", "Scratch", "Baker", "Scotch Doubles"
        };
        return validFormats.Contains(format);
    }
}