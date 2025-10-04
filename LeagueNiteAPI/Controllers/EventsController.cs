using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Models.Enums;
using LeagueNiteAPI.Attributes;
using Microsoft.AspNetCore.Authorization;

namespace LeagueNiteAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EventsController : ControllerBase
    {
        private readonly LeagueNiteDbContext _context;

        public EventsController(LeagueNiteDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [RequirePermission(Permission.ViewPublicEvents)]
        public async Task<ActionResult<IEnumerable<Event>>> GetEvents()
        {
            // Get the authenticated user ID
            var userId = User.FindFirst("sub")?.Value ?? User.FindFirst("user_id")?.Value;
            
            if (string.IsNullOrEmpty(userId))
            {
                // If no user ID, return empty list (user not authenticated)
                return new List<Event>();
            }
            
            // Filter events by the authenticated user
            return await _context.Events
                .Where(e => e.CreatedBy == userId)
                .OrderByDescending(e => e.CreatedAt)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        [RequirePermission(Permission.ViewPublicEvents)]
        public async Task<ActionResult<Event>> GetEvent(Guid id)
        {
            var eventEntity = await _context.Events
                .FirstOrDefaultAsync(e => e.Id == id);

            if (eventEntity == null)
            {
                return NotFound();
            }

            return eventEntity;
        }

        [HttpPost]
        [Authorize]
        public async Task<ActionResult<Event>> CreateEvent(Event eventEntity)
        {
            // Get the authenticated user ID
            var userId = User.FindFirst("sub")?.Value ?? User.FindFirst("user_id")?.Value;
            
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("User not authenticated");
            }
            
            // Set the creator to the authenticated user
            eventEntity.CreatedBy = userId;
            eventEntity.CreatedAt = DateTime.UtcNow;
            eventEntity.UpdatedAt = DateTime.UtcNow;

            _context.Events.Add(eventEntity);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetEvent), new { id = eventEntity.Id }, eventEntity);
        }

        [HttpPut("{id}")]
        [Authorize]
        [RequirePermission(Permission.EditOwnEvents)]
        public async Task<IActionResult> UpdateEvent(Guid id, Event eventEntity)
        {
            if (id != eventEntity.Id)
            {
                return BadRequest();
            }

            eventEntity.UpdatedAt = DateTime.UtcNow;

            _context.Entry(eventEntity).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!EventExists(id))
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
        [Authorize]
        [RequirePermission(Permission.DeleteOwnEvents)]
        public async Task<IActionResult> DeleteEvent(Guid id)
        {
            var eventEntity = await _context.Events.FindAsync(id);
            if (eventEntity == null)
            {
                return NotFound();
            }

            _context.Events.Remove(eventEntity);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("{id}/register")]
        [Authorize]
        [RequirePermission(Permission.JoinEvents)]
        public async Task<ActionResult<EventRegistration>> RegisterForEvent(Guid id, [FromBody] RegisterForEventRequest request)
        {
            var eventEntity = await _context.Events.FindAsync(id);
            if (eventEntity == null)
            {
                return NotFound("Event not found");
            }

            var user = await _context.Users.FindAsync(request.UserId);
            if (user == null)
            {
                return NotFound("User not found");
            }

            // Check if already registered
            var existingRegistration = await _context.EventRegistrations
                .FirstOrDefaultAsync(er => er.EventId == id && er.UserId == request.UserId);

            if (existingRegistration != null)
            {
                return BadRequest("User already registered for this event");
            }

            var registration = new EventRegistration
            {
                EventId = id,
                UserId = request.UserId,
                RegistrationType = RegistrationType.Registered,
                RegistrationStatus = RegistrationStatus.Registered,
                RegistrationDate = DateTime.UtcNow,
                EntryFeePaid = eventEntity.EntryFee,
                PaymentStatus = PaymentStatus.Pending
            };

            _context.EventRegistrations.Add(registration);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetEvent), new { id }, registration);
        }

        [HttpPost("{id}/add-participant")]
        public async Task<ActionResult<EventRegistration>> AddParticipant(Guid id, [FromBody] AddParticipantRequest request)
        {
            var eventEntity = await _context.Events.FindAsync(id);
            if (eventEntity == null)
            {
                return NotFound("Event not found");
            }

            // Check if participant already exists by association ID
            Participant? existingParticipant = null;
            if (!string.IsNullOrEmpty(request.ParticipantAssociationId))
            {
                existingParticipant = await _context.Participants
                    .FirstOrDefaultAsync(p => p.ParticipantAssociationId == request.ParticipantAssociationId 
                                           && p.ParticipantAssociationType == request.ParticipantAssociationType);
            }

            Participant participant;
            if (existingParticipant == null)
            {
                // Create new participant
                participant = new Participant
                {
                    Name = request.Name,
                    Email = request.Email,
                    Phone = request.Phone,
                    ParticipantAssociationType = request.ParticipantAssociationType,
                    ParticipantAssociationId = request.ParticipantAssociationId,
                    ParticipantAssociationName = GetAssociationName(request.ParticipantAssociationType),
                    ParticipantType = ParticipantType.Temporary,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _context.Participants.Add(participant);
                await _context.SaveChangesAsync();
            }
            else
            {
                participant = existingParticipant;
            }

            // Create event registration
            var registration = new EventRegistration
            {
                EventId = id,
                ParticipantId = participant.Id,
                RegistrationType = RegistrationType.Temporary,
                RegistrationStatus = RegistrationStatus.Registered,
                RegistrationDate = DateTime.UtcNow,
                EntryFeePaid = eventEntity.EntryFee,
                PaymentStatus = PaymentStatus.Pending,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.EventRegistrations.Add(registration);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetEvent), new { id }, registration);
        }

        [HttpPost("{id}/link-user")]
        public async Task<IActionResult> LinkUserToParticipant(Guid id, [FromBody] LinkUserRequest request)
        {
            var registration = await _context.EventRegistrations
                .Include(er => er.Participant)
                .FirstOrDefaultAsync(er => er.EventId == id && er.ParticipantId == request.ParticipantId);

            if (registration == null)
            {
                return NotFound("Registration not found");
            }

            var user = await _context.Users.FindAsync(request.UserId);
            if (user == null)
            {
                return NotFound("User not found");
            }

            // Link the participant to the user
            registration.UserId = request.UserId;
            registration.Participant.UserId = request.UserId;
            registration.Participant.ParticipantType = ParticipantType.Registered;
            registration.RegistrationType = RegistrationType.Registered;
            registration.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool EventExists(Guid id)
        {
            return _context.Events.Any(e => e.Id == id);
        }

        private string GetAssociationName(AssociationType type)
        {
            return type switch
            {
                AssociationType.Usbc => "USBC Member",
                AssociationType.Pba => "PBA Tour",
                AssociationType.Pwba => "PWBA Tour",
                AssociationType.Local => "Local League",
                _ => "No Association"
            };
        }
    }

    // DTOs
    public class RegisterForEventRequest
    {
        public string UserId { get; set; } = string.Empty;
    }

    public class AddParticipantRequest
    {
        public string Name { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public AssociationType ParticipantAssociationType { get; set; } = AssociationType.None;
        public string? ParticipantAssociationId { get; set; }
    }

    public class LinkUserRequest
    {
        public Guid ParticipantId { get; set; }
        public string UserId { get; set; } = string.Empty;
    }
}

