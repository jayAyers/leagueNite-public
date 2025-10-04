using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models
{
    public class EventSeriesMessage
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [ForeignKey("EventSeries")]
        public Guid EventSeriesId { get; set; }
        public virtual EventSeries EventSeries { get; set; } = null!;
        
        [ForeignKey("Author")]
        public string AuthorId { get; set; } = string.Empty;
        public virtual ApplicationUser Author { get; set; } = null!;
        
        [Required]
        [MaxLength(500)]
        public string Content { get; set; } = string.Empty;
        
        [MaxLength(50)]
        public string MessageType { get; set; } = "General"; // General, Announcement, Question, Tip, Location
        
        [MaxLength(100)]
        public string? Location { get; set; } // "Lane 1-2", "Registration Desk", "Side House"
        
        [MaxLength(255)]
        public string? RelatedEvent { get; set; } // "Doubles Tournament", "Side Pot"
        
        public bool IsPinned { get; set; } = false; // Pin important messages
        public bool IsPublic { get; set; } = true; // Public vs private message
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        
        // Navigation Properties
        public virtual ICollection<EventSeriesMessageReply> Replies { get; set; } = new List<EventSeriesMessageReply>();
    }
}

