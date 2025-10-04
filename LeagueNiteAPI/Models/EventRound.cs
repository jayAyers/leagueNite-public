using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models
{
    public class EventRound
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [ForeignKey("Event")]
        public Guid EventId { get; set; }
        public virtual Event Event { get; set; } = null!;
        
        public int RoundNumber { get; set; }
        
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty; // Qualifier, Stepladder, Final
        
        [Required]
        [MaxLength(50)]
        public string RoundType { get; set; } = string.Empty; // qualifier, stepladder, match_play
        
        public int GamesPerSeries { get; set; } = 3;
        
        [MaxLength(50)]
        public string Status { get; set; } = "scheduled"; // scheduled, live, completed
        
        [MaxLength(100)]
        public string? CutLine { get; set; } // top-5, top-8
        
        public int? Participants { get; set; }
        
        [Column(TypeName = "decimal(5,2)")]
        public decimal HandicapPercentage { get; set; } = 0;
        
        public DateTime? ScheduledStart { get; set; }
        public DateTime? ActualStart { get; set; }
        public DateTime? CompletedAt { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        
        // Navigation Properties
        public virtual ICollection<EventGame> Games { get; set; } = new List<EventGame>();
        public virtual ICollection<SeriesTotal> SeriesTotals { get; set; } = new List<SeriesTotal>();
        // Temporarily commented out to resolve migration generation issues
        // public virtual ICollection<BracketMatch> BracketMatches { get; set; } = new List<BracketMatch>();
    }
}

