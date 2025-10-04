using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Models.Enums;
using System.Security.Claims;

namespace LeagueNiteAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QuickEventsController : ControllerBase
    {
        private readonly LeagueNiteDbContext _context;
        private readonly ILogger<QuickEventsController> _logger;

        public QuickEventsController(LeagueNiteDbContext context, ILogger<QuickEventsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpPost]
        public async Task<ActionResult<QuickEvent>> CreateQuickEvent(QuickEventCreateRequest request)
        {
            try
            {
                _logger.LogInformation($"Creating quick event: {request.Name}");

                // Get the authenticated user ID if available (optional)
                var userId = User.FindFirst("sub")?.Value ?? User.FindFirst("user_id")?.Value;

                var quickEvent = new QuickEvent
                {
                    Id = Guid.NewGuid(),
                    Name = request.Name,
                    Description = request.Description,
                    EventType = EventType.Casual,
                    Category = "quick-game",
                    Status = EventStatus.Live,
                    Location = request.Location ?? "Quick Game Session",
                    StartDate = request.StartDate ?? DateTime.UtcNow,
                    EndDate = request.EndDate ?? DateTime.UtcNow.AddHours(24),
                    MaxPlayers = request.MaxPlayers,
                    IsPublic = request.IsPublic,
                    EventData = request.EventData, // Full event data as JSON
                    OwnerId = userId,
                    OwnerName = request.OwnerName,
                    AdminIds = request.AdminIds,
                    AdminNames = request.AdminNames,
                    LocalStorageId = request.LocalStorageId,
                    CreatedBy = userId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _context.QuickEvents.Add(quickEvent);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Quick event created successfully: {quickEvent.Id}");
                return CreatedAtAction(nameof(GetQuickEvent), new { id = quickEvent.Id }, quickEvent);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating quick event");
                return StatusCode(500, "Internal server error while creating quick event");
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<QuickEvent>> GetQuickEvent(Guid id)
        {
            var quickEvent = await _context.QuickEvents
                .FirstOrDefaultAsync(e => e.Id == id);

            if (quickEvent == null)
            {
                return NotFound();
            }

            return quickEvent;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<QuickEvent>>> GetQuickEvents([FromQuery] string? deviceId = null)
        {
            var query = _context.QuickEvents.AsQueryable();

            // If a device ID is provided, filter by it
            if (!string.IsNullOrEmpty(deviceId))
            {
                query = query.Where(e => e.CreatedBy == deviceId || e.CreatedBy == "anonymous");
            }

            // Get the authenticated user ID if available
            var userId = User.FindFirst("sub")?.Value ?? User.FindFirst("user_id")?.Value;
            if (!string.IsNullOrEmpty(userId))
            {
                // If authenticated, also include events created by this user
                query = query.Where(e => e.CreatedBy == userId || e.CreatedBy == deviceId || e.CreatedBy == "anonymous");
            }

            return await query
                .OrderByDescending(e => e.CreatedAt)
                .Take(100) // Limit to most recent 100 quick events
                .ToListAsync();
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateQuickEvent(Guid id, QuickEventUpdateRequest request)
        {
            var quickEvent = await _context.QuickEvents.FindAsync(id);
            if (quickEvent == null)
            {
                return NotFound();
            }

            // Update fields
            quickEvent.Name = request.Name ?? quickEvent.Name;
            quickEvent.Description = request.Description ?? quickEvent.Description;
            quickEvent.EventData = request.EventData ?? quickEvent.EventData;
            quickEvent.AdminIds = request.AdminIds ?? quickEvent.AdminIds;
            quickEvent.AdminNames = request.AdminNames ?? quickEvent.AdminNames;
            quickEvent.UpdatedAt = DateTime.UtcNow;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!QuickEventExists(id))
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
        public async Task<IActionResult> DeleteQuickEvent(Guid id)
        {
            var quickEvent = await _context.QuickEvents.FindAsync(id);
            if (quickEvent == null)
            {
                return NotFound();
            }

            _context.QuickEvents.Remove(quickEvent);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("sync")]
        public async Task<ActionResult<QuickEventSyncResponse>> SyncQuickEvents([FromBody] QuickEventSyncRequest request)
        {
            try
            {
                _logger.LogInformation($"Syncing {request.Events.Count} quick events");

                var syncedEvents = new List<Event>();
                var errors = new List<string>();

                foreach (var eventData in request.Events)
                {
                    try
                    {
                        // Check if event already exists
                        var existingEvent = await _context.Events
                            .FirstOrDefaultAsync(e => e.Id == eventData.Id);

                        if (existingEvent != null)
                        {
                            // Update existing event
                            existingEvent.Name = eventData.Name;
                            existingEvent.Description = eventData.Description;
                            existingEvent.EventType = eventData.EventType;
                            existingEvent.Category = eventData.Category;
                            existingEvent.StartDate = eventData.StartDate;
                            existingEvent.EndDate = eventData.EndDate;
                            existingEvent.Location = eventData.Location;
                            existingEvent.UpdatedAt = DateTime.UtcNow;

                            _context.Entry(existingEvent).State = EntityState.Modified;
                            syncedEvents.Add(existingEvent);
                        }
                        else
                        {
                            // Create new event
                            eventData.CreatedAt = DateTime.UtcNow;
                            eventData.UpdatedAt = DateTime.UtcNow;
                            // Get the authenticated user ID if available (optional)
                            var syncUserId = User.FindFirst("sub")?.Value ?? User.FindFirst("user_id")?.Value;
                            eventData.CreatedBy = syncUserId; // null if not authenticated

                            _context.Events.Add(eventData);
                            syncedEvents.Add(eventData);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, $"Error syncing event {eventData.Id}");
                        errors.Add($"Failed to sync event {eventData.Id}: {ex.Message}");
                    }
                }

                await _context.SaveChangesAsync();

                return Ok(new QuickEventSyncResponse
                {
                    Success = errors.Count == 0,
                    SyncedCount = syncedEvents.Count,
                    Errors = errors,
                    SyncedEvents = syncedEvents
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during quick event sync");
                return StatusCode(500, new QuickEventSyncResponse
                {
                    Success = false,
                    Errors = new List<string> { "Internal server error during sync" }
                });
            }
        }

        private bool QuickEventExists(Guid id)
        {
            return _context.QuickEvents.Any(e => e.Id == id);
        }
    }

    // DTOs for QuickEvent operations
    public class QuickEventCreateRequest
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? Location { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public int? MaxPlayers { get; set; }
        public bool IsPublic { get; set; } = false;
        public string? EventData { get; set; } // JSON containing full event data
        public string? OwnerName { get; set; }
        public string? AdminIds { get; set; } // JSON array
        public string? AdminNames { get; set; } // JSON array
        public string? LocalStorageId { get; set; }
    }

    public class QuickEventUpdateRequest
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? EventData { get; set; } // JSON containing full event data
        public string? AdminIds { get; set; } // JSON array
        public string? AdminNames { get; set; } // JSON array
    }

    // DTOs for sync (legacy)
    public class QuickEventSyncRequest
    {
        public List<Event> Events { get; set; } = new();
        public string? DeviceId { get; set; }
    }

    public class QuickEventSyncResponse
    {
        public bool Success { get; set; }
        public int SyncedCount { get; set; }
        public List<string> Errors { get; set; } = new();
        public List<Event> SyncedEvents { get; set; } = new();
    }
}