using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models
{
    public class BracketMatch
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [ForeignKey("Event")]
        public Guid EventId { get; set; }
        public virtual Event Event { get; set; } = null!;
        
        [ForeignKey("Round")]
        public Guid RoundId { get; set; }
        public virtual EventRound Round { get; set; } = null!;
        
        public int MatchNumber { get; set; }
        public int? StepNumber { get; set; } // For stepladder (1, 2, 3, etc.)
        
        [ForeignKey("Player1")]
        public string? Player1Id { get; set; }
        public virtual ApplicationUser? Player1 { get; set; }
        
        [ForeignKey("Player1Participant")]
        public Guid? Player1ParticipantId { get; set; }
        // Temporarily commented out to resolve migration generation issues
        // public virtual Participant? Player1Participant { get; set; }
        
        [ForeignKey("Player2")]
        public string? Player2Id { get; set; }
        // Temporarily commented out to resolve migration generation issues
        // public virtual ApplicationUser? Player2 { get; set; }
        
        [ForeignKey("Player2Participant")]
        public Guid? Player2ParticipantId { get; set; }
        // Temporarily commented out to resolve migration generation issues
        // public virtual Participant? Player2Participant { get; set; }
        
        public int? Player1Score { get; set; }
        public int? Player2Score { get; set; }
        
        [MaxLength(50)]
        public string Status { get; set; } = "scheduled"; // scheduled, live, completed
        
        [ForeignKey("Winner")]
        public string? WinnerId { get; set; }
        // Temporarily commented out to resolve migration generation issues
        // public virtual ApplicationUser? Winner { get; set; }
        
        [ForeignKey("WinnerParticipant")]
        public Guid? WinnerParticipantId { get; set; }
        // Temporarily commented out to resolve migration generation issues
        // public virtual Participant? WinnerParticipant { get; set; }
        
        public DateTime? ScheduledStart { get; set; }
        public DateTime? StartedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}

