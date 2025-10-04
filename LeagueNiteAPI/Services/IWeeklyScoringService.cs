using LeagueNiteAPI.Models;
using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Services;

public interface IWeeklyScoringService
{
    // Weekly Scoring Sheet Management
    Task<WeeklyScoringSheet?> GetWeeklyScoringSheetAsync(int leagueId, int weekNumber);
    Task<WeeklyScoringSheet> CreateWeeklyScoringSheetAsync(int leagueId, int weekNumber, DateTime weekDate);
    Task<WeeklyScoringSheet> UpdateWeeklyScoringSheetStatusAsync(int sheetId, string status);
    
    // Team Matchup Management
    Task<TeamMatchup?> GetTeamMatchupAsync(int matchupId);
    Task<TeamMatchup> CreateTeamMatchupAsync(int sheetId, int teamAId, int teamBId);
    Task<TeamMatchup> UpdateTeamMatchupScoresAsync(int matchupId, TeamMatchupScoresDto scores);
    Task<bool> DeleteTeamMatchupAsync(int matchupId);
    
    // Player Score Management
    Task<PlayerGameScore?> GetPlayerGameScoreAsync(int matchupId, string userId);
    Task<PlayerGameScore> UpdatePlayerGameScoreAsync(int matchupId, string userId, PlayerGameScoreDto scores);
    
    // Superlatives Management
    Task<List<WeeklySuperlative>> GetWeeklySuperlativesAsync(int sheetId);
    Task<WeeklySuperlative> CreateWeeklySuperlativeAsync(int sheetId, WeeklySuperlativeDto superlative);
    Task<WeeklySuperlative> UpdateWeeklySuperlativeAsync(int superlativeId, WeeklySuperlativeDto superlative);
    Task<bool> DeleteWeeklySuperlativeAsync(int superlativeId);
    
    // Automatic Calculations
    Task CalculateTeamWinsAsync(int matchupId);
    Task CalculatePlayerAveragesAsync(int matchupId);
    Task<List<WeeklySuperlative>> CalculateWeeklySuperlativesAsync(int sheetId);
    
    // Reporting
    Task<WeeklyScoringReportDto> GetWeeklyReportAsync(int leagueId, int weekNumber);
    Task<List<WeeklyScoringSheet>> GetLeagueScoringSheetsAsync(int leagueId);
}
