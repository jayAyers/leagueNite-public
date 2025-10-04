using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EventGamesController : ControllerBase
    {
        private readonly LeagueNiteDbContext _context;

        public EventGamesController(LeagueNiteDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<EventGame>>> GetEventGames([FromQuery] Guid? eventId, [FromQuery] Guid? roundId, [FromQuery] string? userId, [FromQuery] Guid? participantId)
        {
            var query = _context.EventGames.AsQueryable();

            if (eventId.HasValue)
                query = query.Where(g => g.EventId == eventId.Value);

            if (roundId.HasValue)
                query = query.Where(g => g.RoundId == roundId.Value);

            if (!string.IsNullOrEmpty(userId))
                query = query.Where(g => g.UserId == userId);

            if (participantId.HasValue)
                query = query.Where(g => g.ParticipantId == participantId.Value);

            return await query.OrderBy(g => g.GameNumber).ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<EventGame>> GetEventGame(Guid id)
        {
            var game = await _context.EventGames
                .FirstOrDefaultAsync(g => g.Id == id);

            if (game == null)
            {
                return NotFound();
            }

            return game;
        }

        [HttpPost]
        public async Task<ActionResult<EventGame>> CreateEventGame(EventGame game)
        {
            game.CreatedAt = DateTime.UtcNow;
            game.UpdatedAt = DateTime.UtcNow;

            _context.EventGames.Add(game);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetEventGame), new { id = game.Id }, game);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEventGame(Guid id, EventGame game)
        {
            if (id != game.Id)
            {
                return BadRequest();
            }

            game.UpdatedAt = DateTime.UtcNow;

            _context.Entry(game).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!EventGameExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        [HttpPost("{id}/score")]
        public async Task<IActionResult> UpdateScore(Guid id, [FromBody] UpdateScoreRequest request)
        {
            var game = await _context.EventGames.FindAsync(id);
            if (game == null)
            {
                return NotFound();
            }

            game.Score = request.Score;
            game.HandicapScore = request.HandicapScore;
            game.IsCompleted = true;
            game.CompletedAt = DateTime.UtcNow;
            game.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Update series totals
            await UpdateSeriesTotals(game.EventId, game.RoundId, game.UserId, game.ParticipantId);

            return NoContent();
        }

        [HttpPost("{id}/start")]
        public async Task<IActionResult> StartGame(Guid id)
        {
            var game = await _context.EventGames.FindAsync(id);
            if (game == null)
            {
                return NotFound();
            }

            game.StartedAt = DateTime.UtcNow;
            game.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("{id}/complete")]
        public async Task<IActionResult> CompleteGame(Guid id)
        {
            var game = await _context.EventGames.FindAsync(id);
            if (game == null)
            {
                return NotFound();
            }

            game.IsCompleted = true;
            game.CompletedAt = DateTime.UtcNow;
            game.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        private async Task UpdateSeriesTotals(Guid eventId, Guid roundId, string? userId, Guid? participantId)
        {
            var games = await _context.EventGames
                .Where(g => g.EventId == eventId && g.RoundId == roundId && g.IsCompleted)
                .Where(g => (userId != null && g.UserId == userId) || (participantId.HasValue && g.ParticipantId == participantId))
                .ToListAsync();

            var seriesTotal = await _context.SeriesTotals
                .FirstOrDefaultAsync(st => st.EventId == eventId && st.RoundId == roundId && 
                                          ((userId != null && st.UserId == userId) || (participantId.HasValue && st.ParticipantId == participantId)));

            if (seriesTotal == null)
            {
                seriesTotal = new SeriesTotal
                {
                    EventId = eventId,
                    RoundId = roundId,
                    UserId = userId,
                    ParticipantId = participantId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _context.SeriesTotals.Add(seriesTotal);
            }

            seriesTotal.ScratchTotal = games.Sum(g => g.Score ?? 0);
            seriesTotal.HandicapTotal = games.Sum(g => g.HandicapScore ?? 0);
            seriesTotal.GamesBowled = games.Count;
            seriesTotal.Average = seriesTotal.GamesBowled > 0 ? (decimal)seriesTotal.ScratchTotal / seriesTotal.GamesBowled : 0;
            seriesTotal.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        private bool EventGameExists(Guid id)
        {
            return _context.EventGames.Any(g => g.Id == id);
        }
    }

    // DTOs
    public class UpdateScoreRequest
    {
        public int Score { get; set; }
        public int? HandicapScore { get; set; }
    }
}

