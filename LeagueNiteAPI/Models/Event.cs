using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeagueNiteAPI.Models.Enums;

namespace LeagueNiteAPI.Models
{
    public class Event
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [Required]
        [MaxLength(255)]
        public string Name { get; set; } = string.Empty;
        
        public string? Description { get; set; }
        
        public EventType EventType { get; set; } = EventType.Casual;
        
        [MaxLength(50)]
        public string Category { get; set; } = "unofficial"; // official, unofficial
        
        public EventStatus Status { get; set; } = EventStatus.Scheduled;
        
        [MaxLength(255)]
        public string? Location { get; set; }
        
        public string? VenueAddress { get; set; }
        
        [MaxLength(20)]
        public string? ContactPhone { get; set; }
        
        [MaxLength(255)]
        public string? ContactEmail { get; set; }
        
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public TimeSpan? StartTime { get; set; }
        public DateTime? RegistrationDeadline { get; set; }
        
        public int? MaxPlayers { get; set; }
        
        [Column(TypeName = "decimal(10,2)")]
        public decimal EntryFee { get; set; } = 0;
        
        [Column(TypeName = "decimal(10,2)")]
        public decimal PrizePool { get; set; } = 0;
        
        [MaxLength(50)]
        public string? TournamentFormat { get; set; } // abt, stepladder, match_play, round_robin
        
        [ForeignKey("Creator")]
        public string? CreatedBy { get; set; }
        public virtual ApplicationUser? Creator { get; set; }
        
        // Event Series relationship
        [ForeignKey("EventSeries")]
        public Guid? EventSeriesId { get; set; }
        public virtual EventSeries? EventSeries { get; set; }
        
        public bool IsPublic { get; set; } = true;
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        
        // Navigation Properties
        public virtual ICollection<EventRound> Rounds { get; set; } = new List<EventRound>();
        public virtual ICollection<EventRegistration> Registrations { get; set; } = new List<EventRegistration>();
        public virtual ICollection<EventGame> Games { get; set; } = new List<EventGame>();
        public virtual ICollection<SeriesTotal> SeriesTotals { get; set; } = new List<SeriesTotal>();
        // Temporarily commented out to resolve migration generation issues
        // public virtual ICollection<BracketMatch> BracketMatches { get; set; } = new List<BracketMatch>();
    }
}
