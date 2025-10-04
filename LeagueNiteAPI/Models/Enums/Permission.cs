namespace LeagueNiteAPI.Models.Enums
{
    [Flags]
    public enum Permission
    {
        None = 0,
        
        // User Management
        ViewOwnProfile = 1 << 0,
        EditOwnProfile = 1 << 1,
        ViewOtherProfiles = 1 << 2,
        ManageUsers = 1 << 3,
        
        // Event Management
        ViewPublicEvents = 1 << 4,
        ViewAllEvents = 1 << 5,
        CreateEvents = 1 << 6,
        EditOwnEvents = 1 << 7,
        EditAllEvents = 1 << 8,
        DeleteOwnEvents = 1 << 9,
        DeleteAllEvents = 1 << 10,
        JoinEvents = 1 << 11,
        
        // Event Administration
        ManageEventParticipants = 1 << 12,
        ViewEventStatistics = 1 << 13,
        ModerateEventChat = 1 << 14,
        
        // Scoring
        ViewOwnScores = 1 << 15,
        ViewAllScores = 1 << 16,
        CreateQuickGames = 1 << 17,
        ManageScoring = 1 << 18,
        
        // System Administration
        ViewSystemAnalytics = 1 << 19,
        ManageSystemSettings = 1 << 20,
        ViewSystemLogs = 1 << 21,
        
        // All permissions
        All = ViewOwnProfile | EditOwnProfile | ViewOtherProfiles | ManageUsers |
              ViewPublicEvents | ViewAllEvents | CreateEvents | EditOwnEvents | EditAllEvents |
              DeleteOwnEvents | DeleteAllEvents | JoinEvents | ManageEventParticipants |
              ViewEventStatistics | ModerateEventChat | ViewOwnScores | ViewAllScores |
              CreateQuickGames | ManageScoring | ViewSystemAnalytics | ManageSystemSettings | ViewSystemLogs
    }
}
