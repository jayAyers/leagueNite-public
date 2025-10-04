namespace LeagueNiteAPI.DTOs;

// Common response wrapper
public class ApiResponse<T>
{
    public bool Success { get; set; } = true;
    public string? Message { get; set; }
    public T? Data { get; set; }
    public object? Error { get; set; }
}

// Paginated response
public class PaginatedResponse<T>
{
    public IEnumerable<T> Items { get; set; } = new List<T>();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
    public bool HasNextPage { get; set; }
    public bool HasPreviousPage { get; set; }
}

// League response DTOs
public class LeagueResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Season { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public DayOfWeek BowlingDay { get; set; }
    public TimeSpan BowlingTime { get; set; }
    public string Format { get; set; } = string.Empty;
    public int NumberOfWeeks { get; set; }
    public int GamesPerWeek { get; set; }
    public bool IsActive { get; set; }
    public bool IsPublic { get; set; }
    public string? VenueLocation { get; set; }
    public int MaxTeams { get; set; }
    public int CurrentTeams { get; set; }
    public int TotalParticipants { get; set; }
    public decimal EntryFee { get; set; }
    public decimal PrizePool { get; set; }
    public bool RegistrationOpen { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class LeagueStandingDto
{
    public int Rank { get; set; }
    public string TeamName { get; set; } = string.Empty;
    public string PlayerName { get; set; } = string.Empty;
    public int GamesPlayed { get; set; }
    public int Wins { get; set; }
    public int Losses { get; set; }
    public decimal Average { get; set; }
    public int HighGame { get; set; }
    public int HighSeries { get; set; }
    public int TotalPins { get; set; }
    public decimal WinPercentage { get; set; }
}

public class LeagueStatisticsDto
{
    public int TotalParticipants { get; set; }
    public int TotalGames { get; set; }
    public decimal LeagueAverage { get; set; }
    public int HighGame { get; set; }
    public int HighSeries { get; set; }
    public string HighGamePlayer { get; set; } = string.Empty;
    public string HighSeriesPlayer { get; set; } = string.Empty;
    public IEnumerable<LeagueStandingDto> TopPerformers { get; set; } = new List<LeagueStandingDto>();
}

// Session response DTOs
public class SessionResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime ScheduledDate { get; set; }
    public DateTime? StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public string? Notes { get; set; }
    public string? Location { get; set; }
    public int? LeagueId { get; set; }
    public string? LeagueName { get; set; }
    public int? TournamentId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public int TotalGames { get; set; }
    public int CompletedGames { get; set; }
    public decimal? HighGame { get; set; }
    public decimal? HighSeries { get; set; }
    public decimal? AverageScore { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

// Game response DTOs
public class GameResponseDto
{
    public int Id { get; set; }
    public int SessionId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string PlayerName { get; set; } = string.Empty;
    public int GameNumber { get; set; }
    public int TotalScore { get; set; }
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string? Notes { get; set; }
    public IEnumerable<FrameResponseDto> Frames { get; set; } = new List<FrameResponseDto>();
}

public class FrameResponseDto
{
    public int Id { get; set; }
    public int FrameNumber { get; set; }
    public int? FirstRoll { get; set; }
    public int? SecondRoll { get; set; }
    public int? ThirdRoll { get; set; }
    public int FrameScore { get; set; }
    public int CumulativeScore { get; set; }
    public bool IsStrike { get; set; }
    public bool IsSpare { get; set; }
}

// Dashboard response DTOs
public class DashboardResponseDto
{
    public UserStatsDto UserStats { get; set; } = new();
    public IEnumerable<SessionResponseDto> RecentSessions { get; set; } = new List<SessionResponseDto>();
    public IEnumerable<GameResponseDto> RecentGames { get; set; } = new List<GameResponseDto>();
    public IEnumerable<LeagueResponseDto> ActiveLeagues { get; set; } = new List<LeagueResponseDto>();
}

public class UserStatsDto
{
    public int GamesPlayed { get; set; }
    public decimal CurrentAverage { get; set; }
    public int HighGame { get; set; }
    public int HighSeries { get; set; }
    public decimal? HandicapScore { get; set; }
    public int TotalPins { get; set; }
    public decimal? ImprovementTrend { get; set; }
}

// Product response DTOs (for Shop)
public class ProductResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public string Category { get; set; } = string.Empty;
    public string? Brand { get; set; }
    public string? ImageUrl { get; set; }
    public bool IsActive { get; set; }
    public int StockQuantity { get; set; }
    public decimal? Rating { get; set; }
    public int ReviewCount { get; set; }
}

// Oil Pattern response DTOs
public class OilPatternResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Type { get; set; } = string.Empty;
    public int Length { get; set; }
    public decimal Volume { get; set; }
    public string Difficulty { get; set; } = string.Empty;
    public bool IsPublic { get; set; }
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

// Statistics response DTOs
public class StatisticsResponseDto
{
    public string Period { get; set; } = string.Empty;
    public int GamesPlayed { get; set; }
    public decimal Average { get; set; }
    public int HighGame { get; set; }
    public int HighSeries { get; set; }
    public int TotalPins { get; set; }
    public int Strikes { get; set; }
    public int Spares { get; set; }
    public decimal StrikePercentage { get; set; }
    public decimal SparePercentage { get; set; }
    public IEnumerable<TrendDataPoint> Trends { get; set; } = new List<TrendDataPoint>();
}

public class TrendDataPoint
{
    public DateTime Date { get; set; }
    public decimal Value { get; set; }
    public string Label { get; set; } = string.Empty;
}