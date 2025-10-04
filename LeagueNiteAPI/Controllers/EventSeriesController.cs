using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Models.Enums;

namespace LeagueNiteAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EventSeriesController : ControllerBase
    {
        private readonly LeagueNiteDbContext _context;

        public EventSeriesController(LeagueNiteDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<EventSeries>>> GetEventSeries()
        {
            return await _context.EventSeries
                .OrderByDescending(ts => ts.StartDate)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<EventSeries>> GetEventSeries(Guid id)
        {
            var series = await _context.EventSeries
                .FirstOrDefaultAsync(ts => ts.Id == id);

            if (series == null)
            {
                return NotFound();
            }

            return series;
        }

        [HttpPost]
        public async Task<ActionResult<EventSeries>> CreateEventSeries(EventSeries series)
        {
            series.CreatedAt = DateTime.UtcNow;
            series.UpdatedAt = DateTime.UtcNow;

            _context.EventSeries.Add(series);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetEventSeries), new { id = series.Id }, series);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEventSeries(Guid id, EventSeries series)
        {
            if (id != series.Id)
            {
                return BadRequest();
            }

            series.UpdatedAt = DateTime.UtcNow;

            _context.Entry(series).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!EventSeriesExists(id))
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

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEventSeries(Guid id)
        {
            var series = await _context.EventSeries.FindAsync(id);
            if (series == null)
            {
                return NotFound();
            }

            _context.EventSeries.Remove(series);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("{id}/register")]
        public async Task<ActionResult<EventSeriesRegistration>> RegisterForSeries(Guid id, [FromBody] RegisterForSeriesRequest request)
        {
            var series = await _context.EventSeries.FindAsync(id);
            if (series == null)
            {
                return NotFound("Event series not found");
            }

            // Check for conflicts with existing registrations
            var conflictingRegistrations = await CheckForConflicts(series, request.UserId, request.ParticipantId);
            if (conflictingRegistrations.Any())
            {
                return BadRequest($"Registration conflicts found: {string.Join(", ", conflictingRegistrations)}");
            }

            var user = await _context.Users.FindAsync(request.UserId);
            var participant = request.ParticipantId.HasValue ? await _context.Participants.FindAsync(request.ParticipantId.Value) : null;

            if (user == null && participant == null)
            {
                return NotFound("User or participant not found");
            }

            // Check if already registered
            var existingRegistration = await _context.EventSeriesRegistrations
                .FirstOrDefaultAsync(esr => esr.EventSeriesId == id && 
                                          (esr.UserId == request.UserId || esr.ParticipantId == request.ParticipantId));

            if (existingRegistration != null)
            {
                return BadRequest("Already registered for this event series");
            }

            var registration = new EventSeriesRegistration
            {
                EventSeriesId = id,
                UserId = request.UserId,
                ParticipantId = request.ParticipantId,
                RegistrationType = RegistrationType.Registered,
                RegistrationStatus = RegistrationStatus.Registered,
                RegistrationDate = DateTime.UtcNow,
                TotalEntryFee = request.TotalEntryFee,
                PaymentStatus = PaymentStatus.Pending,
                Notes = request.Notes,
                IsVip = request.IsVip,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.EventSeriesRegistrations.Add(registration);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetEventSeries), new { id }, registration);
        }

        [HttpGet("{id}/conflicts")]
        public async Task<ActionResult<IEnumerable<string>>> CheckConflicts(Guid id, [FromQuery] string? userId, [FromQuery] Guid? participantId)
        {
            var series = await _context.EventSeries
                .Include(ts => ts.Events)
                .FirstOrDefaultAsync(ts => ts.Id == id);

            if (series == null)
            {
                return NotFound("Event series not found");
            }

            var conflicts = await CheckForConflicts(series, userId, participantId);
            return Ok(conflicts);
        }

        private async Task<List<string>> CheckForConflicts(EventSeries series, string? userId, Guid? participantId)
        {
            var conflicts = new List<string>();

            // Check for overlapping events in the same series
            var seriesEvents = series.Events.ToList();
            
            for (int i = 0; i < seriesEvents.Count; i++)
            {
                for (int j = i + 1; j < seriesEvents.Count; j++)
                {
                    var event1 = seriesEvents[i];
                    var event2 = seriesEvents[j];

                    // Check if events overlap in time
                    if (DoEventsOverlap(event1, event2))
                    {
                        // Check if user/participant is registered for both events
                        var registeredForEvent1 = await IsRegisteredForEvent(event1.Id, userId, participantId);
                        var registeredForEvent2 = await IsRegisteredForEvent(event2.Id, userId, participantId);

                        if (registeredForEvent1 && registeredForEvent2)
                        {
                            conflicts.Add($"Time conflict: {event1.Name} and {event2.Name} overlap");
                        }
                    }
                }
            }

            // Check for conflicts with other event series
            var otherSeries = await _context.EventSeries
                .Include(ts => ts.Events)
                .Where(ts => ts.Id != series.Id && 
                           ((ts.StartDate <= series.EndDate && ts.EndDate >= series.StartDate)))
                .ToListAsync();

            foreach (var otherSerie in otherSeries)
            {
                foreach (var seriesEvent in series.Events)
                {
                    foreach (var otherEvent in otherSerie.Events)
                    {
                        if (DoEventsOverlap(seriesEvent, otherEvent))
                        {
                            var registeredForSeriesEvent = await IsRegisteredForEvent(seriesEvent.Id, userId, participantId);
                            var registeredForOtherEvent = await IsRegisteredForEvent(otherEvent.Id, userId, participantId);

                            if (registeredForSeriesEvent && registeredForOtherEvent)
                            {
                                conflicts.Add($"Cross-series conflict: {seriesEvent.Name} conflicts with {otherEvent.Name} in {otherSerie.Name}");
                            }
                        }
                    }
                }
            }

            return conflicts;
        }

        private bool DoEventsOverlap(Event event1, Event event2)
        {
            if (!event1.StartDate.HasValue || !event2.StartDate.HasValue)
                return false;

            var event1Start = event1.StartDate.Value;
            var event1End = event1.EndDate ?? event1Start.AddDays(1);
            var event2Start = event2.StartDate.Value;
            var event2End = event2.EndDate ?? event2Start.AddDays(1);

            return event1Start < event2End && event2Start < event1End;
        }

        private async Task<bool> IsRegisteredForEvent(Guid eventId, string? userId, Guid? participantId)
        {
            return await _context.EventRegistrations
                .AnyAsync(er => er.EventId == eventId && 
                              (er.UserId == userId || er.ParticipantId == participantId));
        }

        private bool EventSeriesExists(Guid id)
        {
            return _context.EventSeries.Any(es => es.Id == id);
        }
    }

    // DTOs
    public class RegisterForSeriesRequest
    {
        public string? UserId { get; set; }
        public Guid? ParticipantId { get; set; }
        public decimal TotalEntryFee { get; set; } = 0;
        public string? Notes { get; set; }
        public bool IsVip { get; set; } = false;
    }
}

