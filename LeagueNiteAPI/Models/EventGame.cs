using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models
{
    public class EventGame
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [ForeignKey("Event")]
        public Guid EventId { get; set; }
        public virtual Event Event { get; set; } = null!;
        
        [ForeignKey("Round")]
        public Guid RoundId { get; set; }
        public virtual EventRound Round { get; set; } = null!;
        
        // Can be either User or Participant
        [ForeignKey("User")]
        public string? UserId { get; set; }
        public virtual ApplicationUser? User { get; set; }
        
        [ForeignKey("Participant")]
        public Guid? ParticipantId { get; set; }
        public virtual Participant? Participant { get; set; }
        
        public int GameNumber { get; set; } // 1, 2, 3, etc.
        
        public int? Score { get; set; }
        public int? HandicapScore { get; set; }
        
        public bool IsCompleted { get; set; } = false;
        
        // Lane Information
        public int? LaneNumber { get; set; }
        public int? PairNumber { get; set; }
        
        public DateTime? StartedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}

