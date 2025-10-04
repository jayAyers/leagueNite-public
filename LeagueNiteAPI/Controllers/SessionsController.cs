using Microsoft.AspNetCore.Mvc;
using LeagueNiteAPI.Services;
using LeagueNiteAPI.ViewModels;

namespace LeagueNiteAPI.Controllers;

public class SessionsController : Controller
{
    public SessionsController()
    {
    }

    public IActionResult Index(string filter = "all", string search = "")
    {
        ViewData["Title"] = "Sessions";
        
        var sessions = GetSampleSessions();
        
        // Apply filters
        if (filter != "all")
        {
            sessions = filter switch
            {
                "active" => sessions.Where(s => s.Status == "Live" || s.Status == "Scheduled").ToList(),
                "league" => sessions.Where(s => s.Type == "League").ToList(),
                "tournament" => sessions.Where(s => s.Type == "Tournament").ToList(),
                "casual" => sessions.Where(s => s.Type == "Casual" || s.Type == "Practice").ToList(),
                _ => sessions
            };
        }
        
        // Apply search
        if (!string.IsNullOrEmpty(search))
        {
            sessions = sessions.Where(s => 
                s.Name.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                s.LeagueName.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                s.Location.Contains(search, StringComparison.OrdinalIgnoreCase)
            ).ToList();
        }
        
        var model = new SessionIndexViewModel
        {
            Sessions = sessions,
            TotalSessions = GetSampleSessions().Count,
            CanCreateSession = true,
            Filters = new SessionFilters 
            { 
                FilterType = filter,
                SearchTerm = search
            }
        };
        
        return View(model);
    }
    
    private List<SessionSummary> GetSampleSessions()
    {
        return new List<SessionSummary>
        {
            new SessionSummary
            {
                Id = 1,
                Name = "Monday Night League",
                Date = DateTime.Now,
                Status = "Live",
                Type = "League",
                PlayerCount = 8,
                LeagueName = "Premier League",
                Location = "Strike Zone Bowling",
                LeaderName = "Alex Chen",
                LeaderScore = 218,
                Progress = "Game 2/3",
                Players = new List<PlayerAvatar>
                {
                    new PlayerAvatar { Name = "Alex Chen", Initials = "AC", ColorClass = "avatar-orange", IsWinner = true },
                    new PlayerAvatar { Name = "Sarah Johnson", Initials = "SJ", ColorClass = "avatar-blue" },
                    new PlayerAvatar { Name = "David Park", Initials = "DP", ColorClass = "avatar-green" },
                    new PlayerAvatar { Name = "Emily Wong", Initials = "EW", ColorClass = "avatar-yellow" }
                }
            },
            new SessionSummary
            {
                Id = 2,
                Name = "Spring Championship Finals",
                Date = DateTime.Parse("2025-03-15"),
                Status = "Completed",
                Type = "Tournament",
                PlayerCount = 16,
                LeagueName = "Championship Series",
                Location = "Grand Lanes",
                LeaderName = "ProGamer_X",
                LeaderScore = 1247,
                Progress = "Finals",
                Players = new List<PlayerAvatar>
                {
                    new PlayerAvatar { Name = "ProGamer_X", Initials = "PG", ColorClass = "avatar-red", IsWinner = true },
                    new PlayerAvatar { Name = "Strike Eagle", Initials = "SE", ColorClass = "avatar-blue" },
                    new PlayerAvatar { Name = "Thunder Mike", Initials = "TM", ColorClass = "avatar-green" }
                }
            },
            new SessionSummary
            {
                Id = 3,
                Name = "Thursday Practice Session",
                Date = DateTime.Now.AddDays(2),
                Status = "Scheduled",
                Type = "Practice",
                PlayerCount = 4,
                LeagueName = "Practice Group",
                Location = "Strike Zone Bowling",
                LeaderName = null,
                LeaderScore = null,
                Progress = "Ready",
                Players = new List<PlayerAvatar>
                {
                    new PlayerAvatar { Name = "Alex Chen", Initials = "AC", ColorClass = "avatar-orange" },
                    new PlayerAvatar { Name = "Sarah Johnson", Initials = "SJ", ColorClass = "avatar-blue" },
                    new PlayerAvatar { Name = "David Park", Initials = "DP", ColorClass = "avatar-green" },
                    new PlayerAvatar { Name = "Emily Wong", Initials = "EW", ColorClass = "avatar-yellow" }
                }
            },
            new SessionSummary
            {
                Id = 4,
                Name = "Weekend Fun Games",
                Date = DateTime.Now.AddDays(-1),
                Status = "Completed",
                Type = "Casual",
                PlayerCount = 6,
                LeagueName = "Casual Players",
                Location = "Fun Bowl",
                LeaderName = "Jamie Davis",
                LeaderScore = 512,
                Progress = "3/3 Games",
                Players = new List<PlayerAvatar>
                {
                    new PlayerAvatar { Name = "Jamie Davis", Initials = "JD", ColorClass = "avatar-pink", IsWinner = true },
                    new PlayerAvatar { Name = "Kelly Lin", Initials = "KL", ColorClass = "avatar-purple" },
                    new PlayerAvatar { Name = "Alex Chen", Initials = "AC", ColorClass = "avatar-orange" }
                }
            },
            new SessionSummary
            {
                Id = 5,
                Name = "Week 12 - Regular Season",
                Date = DateTime.Parse("2025-03-11"),
                Status = "Completed",
                Type = "League",
                PlayerCount = 8,
                LeagueName = "Premier League",
                Location = "Strike Zone Bowling",
                LeaderName = "David Park",
                LeaderScore = 654,
                Progress = "3/3 Games",
                Players = new List<PlayerAvatar>
                {
                    new PlayerAvatar { Name = "David Park", Initials = "DP", ColorClass = "avatar-green", IsWinner = true },
                    new PlayerAvatar { Name = "Alex Chen", Initials = "AC", ColorClass = "avatar-orange" },
                    new PlayerAvatar { Name = "Sarah Johnson", Initials = "SJ", ColorClass = "avatar-blue" }
                }
            }
        };
    }

    public IActionResult Details(int id)
    {
        ViewData["Title"] = "Session Details";
        
        // This will show individual session details
        return View();
    }
}