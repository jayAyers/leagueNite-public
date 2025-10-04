using FluentValidation;
using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Validators;

public class CreateSessionDtoValidator : AbstractValidator<CreateSessionDto>
{
    public CreateSessionDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .WithMessage("Session name is required")
            .Length(3, 200)
            .WithMessage("Session name must be between 3 and 200 characters")
            .Matches("^[a-zA-Z0-9\\s\\-_\\.\\(\\)]+$")
            .WithMessage("Session name contains invalid characters");

        RuleFor(x => x.Type)
            .NotEmpty()
            .WithMessage("Session type is required")
            .Must(BeValidSessionType)
            .WithMessage("Invalid session type");

        RuleFor(x => x.ScheduledDate)
            .GreaterThan(DateTime.UtcNow.AddMinutes(-30))
            .WithMessage("Scheduled date cannot be more than 30 minutes in the past");

        RuleFor(x => x.Notes)
            .MaximumLength(1000)
            .WithMessage("Notes cannot exceed 1000 characters");

        RuleFor(x => x.Location)
            .MaximumLength(200)
            .WithMessage("Location cannot exceed 200 characters");

        RuleFor(x => x.LeagueId)
            .GreaterThan(0)
            .When(x => x.LeagueId.HasValue)
            .WithMessage("League ID must be greater than 0 if provided");

        RuleFor(x => x.TournamentId)
            .GreaterThan(0)
            .When(x => x.TournamentId.HasValue)
            .WithMessage("Tournament ID must be greater than 0 if provided");

        RuleFor(x => x.TotalGames)
            .GreaterThan(0)
            .WithMessage("Total games must be greater than 0")
            .LessThanOrEqualTo(20)
            .WithMessage("Total games cannot exceed 20");

        // Business rule: Can't have both league and tournament
        RuleFor(x => x)
            .Must(x => !(x.LeagueId.HasValue && x.TournamentId.HasValue))
            .WithMessage("Session cannot be associated with both a league and tournament");
    }

    private static bool BeValidSessionType(string type)
    {
        var validTypes = new[]
        {
            "Practice", "League", "Tournament", "Open Play", 
            "Lesson", "Birthday Party", "Corporate Event"
        };
        return validTypes.Contains(type);
    }
}

public class UpdateSessionDtoValidator : AbstractValidator<UpdateSessionDto>
{
    public UpdateSessionDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .WithMessage("Session name is required")
            .Length(3, 200)
            .WithMessage("Session name must be between 3 and 200 characters")
            .Matches("^[a-zA-Z0-9\\s\\-_\\.\\(\\)]+$")
            .WithMessage("Session name contains invalid characters");

        RuleFor(x => x.ScheduledDate)
            .GreaterThan(DateTime.UtcNow.AddMinutes(-30))
            .WithMessage("Scheduled date cannot be more than 30 minutes in the past");

        RuleFor(x => x.Notes)
            .MaximumLength(1000)
            .WithMessage("Notes cannot exceed 1000 characters");

        RuleFor(x => x.Location)
            .MaximumLength(200)
            .WithMessage("Location cannot exceed 200 characters");

        RuleFor(x => x.TotalGames)
            .GreaterThan(0)
            .WithMessage("Total games must be greater than 0")
            .LessThanOrEqualTo(20)
            .WithMessage("Total games cannot exceed 20");
    }
}

public class CreateGameDtoValidator : AbstractValidator<CreateGameDto>
{
    public CreateGameDtoValidator()
    {
        RuleFor(x => x.SessionId)
            .GreaterThan(0)
            .WithMessage("Session ID must be greater than 0");

        RuleFor(x => x.GameNumber)
            .GreaterThan(0)
            .WithMessage("Game number must be greater than 0")
            .LessThanOrEqualTo(20)
            .WithMessage("Game number cannot exceed 20");

        RuleFor(x => x.LaneNumber)
            .GreaterThan(0)
            .When(x => x.LaneNumber.HasValue)
            .WithMessage("Lane number must be greater than 0 if provided")
            .LessThanOrEqualTo(100)
            .When(x => x.LaneNumber.HasValue)
            .WithMessage("Lane number cannot exceed 100");

        RuleFor(x => x.OilPatternId)
            .GreaterThan(0)
            .When(x => x.OilPatternId.HasValue)
            .WithMessage("Oil pattern ID must be greater than 0 if provided");

        RuleFor(x => x.GameNotes)
            .MaximumLength(500)
            .WithMessage("Game notes cannot exceed 500 characters");
    }
}

public class UpdateFrameDtoValidator : AbstractValidator<UpdateFrameDto>
{
    public UpdateFrameDtoValidator()
    {
        RuleFor(x => x.Ball1Pins)
            .InclusiveBetween(0, 10)
            .When(x => x.Ball1Pins.HasValue)
            .WithMessage("Ball 1 pins must be between 0 and 10");

        RuleFor(x => x.Ball2Pins)
            .InclusiveBetween(0, 10)
            .When(x => x.Ball2Pins.HasValue)
            .WithMessage("Ball 2 pins must be between 0 and 10");

        RuleFor(x => x.Ball3Pins)
            .InclusiveBetween(0, 10)
            .When(x => x.Ball3Pins.HasValue)
            .WithMessage("Ball 3 pins must be between 0 and 10");

        RuleFor(x => x.IsSplit)
            .Equal(false)
            .When(x => x.Ball1Pins == 10)
            .WithMessage("Cannot be a split if first ball is a strike");

        // Business rule: Total pins cannot exceed 10 for frames 1-9
        RuleFor(x => x)
            .Must(x => !x.Ball1Pins.HasValue || !x.Ball2Pins.HasValue || 
                      x.Ball1Pins.Value + x.Ball2Pins.Value <= 10)
            .WithMessage("Total pins for both balls cannot exceed 10");
    }
}

public class UpdateGameScoreDtoValidator : AbstractValidator<UpdateGameScoreDto>
{
    public UpdateGameScoreDtoValidator()
    {
        RuleFor(x => x.FinalScore)
            .InclusiveBetween(0, 300)
            .When(x => x.FinalScore.HasValue)
            .WithMessage("Final score must be between 0 and 300");

        RuleFor(x => x.Strikes)
            .InclusiveBetween(0, 12)
            .WithMessage("Strikes must be between 0 and 12");

        RuleFor(x => x.Spares)
            .InclusiveBetween(0, 10)
            .WithMessage("Spares must be between 0 and 10");

        RuleFor(x => x.OpenFrames)
            .InclusiveBetween(0, 10)
            .WithMessage("Open frames must be between 0 and 10");

        RuleFor(x => x.SplitCount)
            .InclusiveBetween(0, 10)
            .WithMessage("Split count must be between 0 and 10");

        RuleFor(x => x.FrameScores)
            .MaximumLength(500)
            .WithMessage("Frame scores data cannot exceed 500 characters")
            .Must(BeValidJsonOrEmpty)
            .When(x => !string.IsNullOrEmpty(x.FrameScores))
            .WithMessage("Frame scores must be valid JSON if provided");

        RuleFor(x => x.GameNotes)
            .MaximumLength(500)
            .WithMessage("Game notes cannot exceed 500 characters");

        // Business rule: Strikes + Spares + Open Frames should generally equal 10
        RuleFor(x => x.Strikes + x.Spares + x.OpenFrames)
            .LessThanOrEqualTo(12)
            .WithMessage("Total frames calculation seems incorrect");
    }

    private static bool BeValidJsonOrEmpty(string? json)
    {
        if (string.IsNullOrEmpty(json)) return true;
        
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
}