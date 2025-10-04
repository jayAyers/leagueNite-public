using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.ViewModels;

public class ScoringLiveViewModel
{
    public int SessionId { get; set; }
    public string SessionName { get; set; } = string.Empty;
    public List<GameSummary> Games { get; set; } = new();
    public List<PlayerSummary> Players { get; set; } = new();
    public int CurrentGameId { get; set; }
    public bool IsScorekeeper { get; set; }
    public string SignalRConnectionId { get; set; } = string.Empty;
}

public class GameSummary
{
    public int Id { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public List<FrameScore> Frames { get; set; } = new();
    public int TotalScore { get; set; }
    public int CurrentFrame { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class FrameScore
{
    public int FrameNumber { get; set; }
    public int? FirstRoll { get; set; }
    public int? SecondRoll { get; set; }
    public int? ThirdRoll { get; set; } // For 10th frame
    public int RunningTotal { get; set; }
    public bool IsStrike { get; set; }
    public bool IsSpare { get; set; }
}

public class PlayerSummary
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Average { get; set; }
    public int GamesPlayed { get; set; }
    public bool IsOnline { get; set; }
}