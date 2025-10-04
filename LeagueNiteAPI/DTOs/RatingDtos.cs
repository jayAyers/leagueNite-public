namespace LeagueNiteAPI.DTOs;

public class ProcessMatchRequestDto
{
    public string WinnerId { get; set; } = string.Empty;
    public string LoserId { get; set; } = string.Empty;
    public int WinnerScore { get; set; }
    public int LoserScore { get; set; }
    public string MatchType { get; set; } = "Regular";
    public int? WinnerGameId { get; set; }
    public int? LoserGameId { get; set; }
    public string? MatchNotes { get; set; }
}

public class RatingMatchResponseDto
{
    public int Id { get; set; }
    public string WinnerName { get; set; } = string.Empty;
    public string LoserName { get; set; } = string.Empty;
    public int WinnerScore { get; set; }
    public int LoserScore { get; set; }
    public int WinnerRatingChange { get; set; }
    public int LoserRatingChange { get; set; }
    public int WinnerRatingAfter { get; set; }
    public int LoserRatingAfter { get; set; }
    public string MatchType { get; set; } = string.Empty;
    public bool IsUpset { get; set; }
    public int UpsetMagnitude { get; set; }
    public int? StreakBonus { get; set; }
    public DateTime MatchDate { get; set; }
}

public class LeaderboardEntryDto
{
    public int Rank { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public int CurrentRating { get; set; }
    public int HighestRating { get; set; }
    public int TotalMatches { get; set; }
    public int Wins { get; set; }
    public int Losses { get; set; }
    public double WinRate { get; set; }
    public int CurrentStreak { get; set; }
    public int LongestStreak { get; set; }
    public string CurrentTier { get; set; } = string.Empty;
    public int BiggestUpset { get; set; }
    public DateTime? LastMatchDate { get; set; }
}

public class UserRatingDto
{
    public string UserId { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public int CurrentRating { get; set; }
    public int HighestRating { get; set; }
    public int TotalMatches { get; set; }
    public int Wins { get; set; }
    public int Losses { get; set; }
    public double WinRate { get; set; }
    public int CurrentStreak { get; set; }
    public int LongestStreak { get; set; }
    public string CurrentTier { get; set; } = string.Empty;
    public int BiggestUpset { get; set; }
    public DateTime? LastMatchDate { get; set; }
}

public class MatchHistoryDto
{
    public int Id { get; set; }
    public string WinnerName { get; set; } = string.Empty;
    public string LoserName { get; set; } = string.Empty;
    public int WinnerScore { get; set; }
    public int LoserScore { get; set; }
    public int WinnerRatingChange { get; set; }
    public int LoserRatingChange { get; set; }
    public string MatchType { get; set; } = string.Empty;
    public bool IsUpset { get; set; }
    public int UpsetMagnitude { get; set; }
    public int? StreakBonus { get; set; }
    public DateTime MatchDate { get; set; }
    public bool IsUserWinner { get; set; }
}

public class UpsetDto
{
    public int Id { get; set; }
    public string WinnerName { get; set; } = string.Empty;
    public string LoserName { get; set; } = string.Empty;
    public int WinnerRatingBefore { get; set; }
    public int LoserRatingBefore { get; set; }
    public int UpsetMagnitude { get; set; }
    public DateTime MatchDate { get; set; }
} 