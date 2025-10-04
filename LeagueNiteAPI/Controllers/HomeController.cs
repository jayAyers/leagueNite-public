using Microsoft.AspNetCore.Mvc;
using LeagueNiteAPI.Services;
using LeagueNiteAPI.ViewModels;

namespace LeagueNiteAPI.Controllers;

public class HomeController : Controller
{
    private readonly ISessionService _sessionService;
    private readonly IStatisticsService _statisticsService;

    public HomeController(ISessionService sessionService, IStatisticsService statisticsService)
    {
        _sessionService = sessionService;
        _statisticsService = statisticsService;
    }

    public async Task<IActionResult> Index()
    {
        ViewData["Title"] = "League Nite - Professional Bowling League Management";
        
        var viewModel = new HomeIndexViewModel
        {
            IsAuthenticated = User.Identity?.IsAuthenticated ?? false,
            UserName = User.Identity?.Name,
            LiveTournaments = new List<TournamentSummary>
            {
                new() { Id = 1, Name = "Monday Night Championship", Status = "Live", PlayerCount = 24, PrizePool = 5000, StartTime = DateTime.Now.AddHours(-2) },
                new() { Id = 2, Name = "Spring League Finals", Status = "Upcoming", PlayerCount = 32, PrizePool = 10000, StartTime = DateTime.Now.AddDays(3) }
            },
            PlayerStats = new PlayerStatistics
            {
                CurrentAverage = 185.4m,
                GamesPlayed = 48,
                HighGame = 279,
                HighSeries = 745,
                Strikes = 324,
                Spares = 156
            },
            RecentGames = new List<RecentGame>
            {
                new() { Id = 1, DatePlayed = DateTime.Now.AddDays(-1), Score = 224, OpponentName = "Strike Force", LeagueName = "Monday Night League" },
                new() { Id = 2, DatePlayed = DateTime.Now.AddDays(-3), Score = 198, OpponentName = "Pin Crushers", LeagueName = "Wednesday Classic" },
                new() { Id = 3, DatePlayed = DateTime.Now.AddDays(-5), Score = 256, OpponentName = "Thunder Bolts", LeagueName = "Friday Night Elite" }
            }
        };
        
        return View(viewModel);
    }

    public async Task<IActionResult> Dashboard()
    {
        ViewData["Title"] = "Dashboard";
        
        // This will serve as the user dashboard
        // corresponding to 5 - Dashboard.html
        return View();
    }

    public IActionResult Error()
    {
        ViewData["Title"] = "Error - League Nite";
        return View();
    }

    public IActionResult NotFound()
    {
        ViewData["Title"] = "Page Not Found - League Nite";
        Response.StatusCode = 404;
        return View();
    }
}