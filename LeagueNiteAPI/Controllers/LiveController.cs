using Microsoft.AspNetCore.Mvc;
using LeagueNiteAPI.Services;

namespace LeagueNiteAPI.Controllers;

public class LiveController : Controller
{
    private readonly ISessionService _sessionService;
    private readonly IScoringService _scoringService;

    public LiveController(ISessionService sessionService, IScoringService scoringService)
    {
        _sessionService = sessionService;
        _scoringService = scoringService;
    }

    public async Task<IActionResult> Watch()
    {
        ViewData["Title"] = "Watch Live";
        
        // This will serve as the live watch page
        // corresponding to 6 - Watch.html
        return View();
    }
}