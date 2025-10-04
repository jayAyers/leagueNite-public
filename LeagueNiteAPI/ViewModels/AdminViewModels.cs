namespace LeagueNiteAPI.ViewModels;

public class AdminDashboardViewModel
{
    public SystemStatus SystemStatus { get; set; } = new();
    public List<ComplianceResult> ComplianceChecks { get; set; } = new();
    public List<TestResult> TestResults { get; set; } = new();
    public UserMetrics UserMetrics { get; set; } = new();
}

public class SystemStatus
{
    public string DatabaseStatus { get; set; } = string.Empty;
    public string APIStatus { get; set; } = string.Empty;
    public string SignalRStatus { get; set; } = string.Empty;
    public DateTime LastChecked { get; set; }
    public int ActiveUsers { get; set; }
    public int ActiveSessions { get; set; }
}

public class ComplianceResult
{
    public string Check { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty; // Compliant, Warning, Error
    public DateTime LastChecked { get; set; }
    public string Details { get; set; } = string.Empty;
}

public class TestResult
{
    public string TestName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty; // Pass, Fail, Warning
    public double Duration { get; set; } // in seconds
    public DateTime LastRun { get; set; }
    public string Details { get; set; } = string.Empty;
}

public class UserMetrics
{
    public int TotalUsers { get; set; }
    public int ActiveUsers { get; set; }
    public int NewUsersToday { get; set; }
    public int ActiveSessions { get; set; }
    public TimeSpan AverageSessionDuration { get; set; }
}

// Bowling Compliance Standards
public static class BowlingCompliance
{
    public static class USBC
    {
        public const int MaxScore = 300;
        public const int FramesPerGame = 10;
        public const int PinsPerFrame = 10;
        public const int MaxRollsFrame10 = 3;
        public const int MaxRollsRegularFrame = 2;
    }

    public static class DataRetention
    {
        public static readonly TimeSpan MinimumRetention = TimeSpan.FromDays(365 * 7); // 7 years
        public static readonly TimeSpan MaximumRetention = TimeSpan.FromDays(365 * 10); // 10 years
    }

    public static class Performance
    {
        public const double MaxPageLoadTime = 2.0; // seconds
        public const double MaxAPIResponseTime = 1.0; // seconds
        public const double MaxSignalRLatency = 0.1; // seconds
    }
}

// Compliance Test Categories
public enum ComplianceCategory
{
    ScoringRules,
    DataIntegrity,
    UserPrivacy,
    AuditTrail,
    Performance,
    Security,
    LegalRequirements
}

// Test Categories
public enum TestCategory
{
    Functional,
    Performance,
    Security,
    Integration,
    Compliance,
    UserInterface
}