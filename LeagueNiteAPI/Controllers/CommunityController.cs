using Microsoft.AspNetCore.Mvc;
using LeagueNiteAPI.Services;

namespace LeagueNiteAPI.Controllers;

public class CommunityController : Controller
{
    private readonly ISessionService _sessionService;
    private readonly ILeagueService _leagueService;

    public CommunityController(ISessionService sessionService, ILeagueService leagueService)
    {
        _sessionService = sessionService;
        _leagueService = leagueService;
    }

    public async Task<IActionResult> Index()
    {
        ViewData["Title"] = "Community";
        
        // This will serve as the community page
        // corresponding to 2.5 - Community.html
        return View();
    }
}