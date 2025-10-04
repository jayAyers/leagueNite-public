using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models
{
    public class SeriesTotal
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
        
        public int ScratchTotal { get; set; } = 0;
        public int HandicapTotal { get; set; } = 0;
        public int GamesBowled { get; set; } = 0;
        
        [Column(TypeName = "decimal(5,2)")]
        public decimal? Average { get; set; }
        
        public int? CurrentPosition { get; set; }
        public int PositionChange { get; set; } = 0;
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}

