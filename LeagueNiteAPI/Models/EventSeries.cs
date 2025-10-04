using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeagueNiteAPI.Models.Enums;

namespace LeagueNiteAPI.Models
{
    public class EventSeries
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [Required]
        [MaxLength(255)]
        public string Name { get; set; } = string.Empty; // "Military Tournament 2025"
        
        public string? Description { get; set; }
        
        [MaxLength(255)]
        public string? Venue { get; set; } // "Arlington Lanes"
        
        public string? VenueAddress { get; set; }
        
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        
        [MaxLength(50)]
        public string Status { get; set; } = "scheduled"; // scheduled, live, completed, cancelled
        
        [ForeignKey("Organizer")]
        public string? OrganizerId { get; set; }
        public virtual ApplicationUser? Organizer { get; set; }
        
        [MaxLength(255)]
        public string? ContactEmail { get; set; }
        
        [MaxLength(20)]
        public string? ContactPhone { get; set; }
        
        public bool IsPublic { get; set; } = true;
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        
        // Navigation Properties
        public virtual ICollection<Event> Events { get; set; } = new List<Event>();
        public virtual ICollection<EventSeriesRegistration> SeriesRegistrations { get; set; } = new List<EventSeriesRegistration>();
        public virtual ICollection<EventSeriesOrganizer> Organizers { get; set; } = new List<EventSeriesOrganizer>();
        public virtual ICollection<EventSeriesMessage> Messages { get; set; } = new List<EventSeriesMessage>();
    }
}
