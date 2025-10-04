using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models
{
    public class EventSeriesOrganizer
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [ForeignKey("EventSeries")]
        public Guid EventSeriesId { get; set; }
        public virtual EventSeries EventSeries { get; set; } = null!;
        
        [ForeignKey("User")]
        public string UserId { get; set; } = string.Empty;
        public virtual ApplicationUser User { get; set; } = null!;
        
        [MaxLength(50)]
        public string Role { get; set; } = "Organizer"; // Organizer, Co-Organizer, Assistant
        
        [MaxLength(100)]
        public string? Responsibilities { get; set; } // "Registration", "Scoring", "Venue Coordination"
        
        public bool IsPrimary { get; set; } = false; // Primary organizer
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}

