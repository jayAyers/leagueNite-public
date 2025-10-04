namespace LeagueNiteAPI.Models.Enums
{
    public enum EventType
    {
        // Core Competition Types
        Tournament = 1,      // Competitive tournaments with brackets/elimination
        League = 2,          // Regular league play with standings
        Casual = 3,          // Informal, fun bowling
        Practice = 4,        // Practice sessions, open bowling
        
        // Professional/Exhibition Types
        ProAm = 5,           // Professional-Amateur events
        Exhibition = 6,      // Exhibition matches, demos
        DemoDay = 7,         // Product demonstrations, equipment testing
        
        // Business/Educational Types
        Conference = 8,      // Industry conferences, seminars
        Workshop = 9,        // Training workshops, clinics
        Meeting = 10,        // Business meetings, networking
        
        // Special Event Types
        SidePot = 11,        // Side tournaments, mini-events
        Charity = 12,        // Charity events, fundraisers
        Corporate = 13,      // Corporate team building
        Birthday = 14,       // Birthday parties, celebrations
        Youth = 15,          // Youth programs, junior leagues
        
        // Competition Formats
        Stepladder = 16,     // Stepladder format tournaments
        MatchPlay = 17,      // Head-to-head match play
        Scratch = 18,        // Scratch (no handicap) events
        Handicap = 19        // Handicap events
    }
}
