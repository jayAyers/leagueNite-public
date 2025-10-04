using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeagueNiteAPI.Models.Enums;

namespace LeagueNiteAPI.Models
{
    public class QuickEvent
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [Required]
        [MaxLength(255)]
        public string Name { get; set; } = string.Empty;
        
        public string? Description { get; set; }
        
        public EventType EventType { get; set; } = EventType.Casual;
        
        [MaxLength(50)]
        public string Category { get; set; } = "quick-game";
        
        public EventStatus Status { get; set; } = EventStatus.Live;
        
        [MaxLength(255)]
        public string? Location { get; set; }
        
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        
        public int? MaxPlayers { get; set; }
        
        public bool IsPublic { get; set; } = false;
        
        // Full event data as JSON
        [Column(TypeName = "text")]
        public string? EventData { get; set; } // JSON containing players, scores, permissions, etc.
        
        // Owner and admin information
        [MaxLength(450)]
        public string? OwnerId { get; set; }
        
        [MaxLength(255)]
        public string? OwnerName { get; set; }
        
        [Column(TypeName = "text")]
        public string? AdminIds { get; set; } // JSON array of admin user IDs
        
        [Column(TypeName = "text")]
        public string? AdminNames { get; set; } // JSON array of admin names
        
        // Local storage ID for deduplication
        [MaxLength(255)]
        public string? LocalStorageId { get; set; }
        
        // Standard audit fields
        [ForeignKey("Creator")]
        public string? CreatedBy { get; set; }
        public virtual ApplicationUser? Creator { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
