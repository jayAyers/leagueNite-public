using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Models.Enums;

namespace LeagueNiteAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ParticipantsController : ControllerBase
    {
        private readonly LeagueNiteDbContext _context;

        public ParticipantsController(LeagueNiteDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Participant>>> GetParticipants()
        {
            return await _context.Participants
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Participant>> GetParticipant(Guid id)
        {
            var participant = await _context.Participants
                .FirstOrDefaultAsync(p => p.Id == id);

            if (participant == null)
            {
                return NotFound();
            }

            return participant;
        }

        [HttpPost]
        public async Task<ActionResult<Participant>> CreateParticipant(Participant participant)
        {
            participant.CreatedAt = DateTime.UtcNow;
            participant.UpdatedAt = DateTime.UtcNow;

            _context.Participants.Add(participant);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetParticipant), new { id = participant.Id }, participant);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateParticipant(Guid id, Participant participant)
        {
            if (id != participant.Id)
            {
                return BadRequest();
            }

            participant.UpdatedAt = DateTime.UtcNow;

            _context.Entry(participant).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ParticipantExists(id))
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
        public async Task<IActionResult> DeleteParticipant(Guid id)
        {
            var participant = await _context.Participants.FindAsync(id);
            if (participant == null)
            {
                return NotFound();
            }

            _context.Participants.Remove(participant);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("{id}/link-user")]
        public async Task<IActionResult> LinkToUser(Guid id, [FromBody] LinkParticipantToUserRequest request)
        {
            var participant = await _context.Participants.FindAsync(id);
            if (participant == null)
            {
                return NotFound("Participant not found");
            }

            var user = await _context.Users.FindAsync(request.UserId);
            if (user == null)
            {
                return NotFound("User not found");
            }

            // Check if user is already linked to another participant
            var existingLink = await _context.Participants
                .FirstOrDefaultAsync(p => p.UserId == request.UserId && p.Id != id);

            if (existingLink != null)
            {
                return BadRequest("User is already linked to another participant");
            }

            participant.UserId = request.UserId;
            participant.ParticipantType = ParticipantType.Registered;
            participant.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("{id}/unlink-user")]
        public async Task<IActionResult> UnlinkFromUser(Guid id)
        {
            var participant = await _context.Participants.FindAsync(id);
            if (participant == null)
            {
                return NotFound("Participant not found");
            }

            participant.UserId = null;
            participant.ParticipantType = ParticipantType.Temporary;
            participant.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("search")]
        public async Task<ActionResult<IEnumerable<Participant>>> SearchParticipants([FromQuery] string? name, [FromQuery] string? email, [FromQuery] AssociationType? associationType)
        {
            var query = _context.Participants
                .Include(p => p.User)
                .AsQueryable();

            if (!string.IsNullOrEmpty(name))
            {
                query = query.Where(p => p.Name.Contains(name));
            }

            if (!string.IsNullOrEmpty(email))
            {
                query = query.Where(p => p.Email != null && p.Email.Contains(email));
            }

            if (associationType.HasValue)
            {
                query = query.Where(p => p.ParticipantAssociationType == associationType.Value);
            }

            return await query.ToListAsync();
        }

        private bool ParticipantExists(Guid id)
        {
            return _context.Participants.Any(p => p.Id == id);
        }
    }

    // DTOs
    public class LinkParticipantToUserRequest
    {
        public string UserId { get; set; } = string.Empty;
    }
}

