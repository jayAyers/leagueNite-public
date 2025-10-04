using Microsoft.AspNetCore.Mvc;
using LeagueNiteAPI.Services;

namespace LeagueNiteAPI.Controllers;

public class ScoringController : Controller
{
    private readonly IScoringService _scoringService;
    private readonly ISessionService _sessionService;

    public ScoringController(IScoringService scoringService, ISessionService sessionService)
    {
        _scoringService = scoringService;
        _sessionService = sessionService;
    }

    public async Task<IActionResult> Live(int? id)
    {
        if (id == null)
        {
            return RedirectToAction("Index", "Sessions");
        }

        // Get session for scoring (no user restriction)
        var sessionResult = await _sessionService.GetSessionForScoringAsync(id.Value);
        if (sessionResult == null)
        {
            return NotFound();
        }

        dynamic session = sessionResult;
        var viewModel = new ViewModels.ScoringLiveViewModel
        {
            SessionId = session.Id,
            SessionName = session.Name ?? "Live Scoring Session",
            CurrentGameId = 0,
            IsScorekeeper = true, // For now, assume user can score
            Games = new List<ViewModels.GameSummary>(),
            Players = new List<ViewModels.PlayerSummary>()
        };

        ViewData["Title"] = "Live Scoring - " + viewModel.SessionName;
        return View(viewModel);
    }

    public async Task<IActionResult> Scoreboard()
    {
        ViewData["Title"] = "Scoreboard";
        
        // This will serve the public scoreboard
        // corresponding to 2 - Scoreboard.html
        return View();
    }
}