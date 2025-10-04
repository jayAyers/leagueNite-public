using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeagueNiteAPI.Models.Enums;

namespace LeagueNiteAPI.Models
{
    public class Participant
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;
        
        [MaxLength(255)]
        public string? Email { get; set; }
        
        [MaxLength(20)]
        public string? Phone { get; set; }
        
        // Association Information
        public AssociationType ParticipantAssociationType { get; set; } = AssociationType.None;
        
        [MaxLength(100)]
        public string? ParticipantAssociationId { get; set; }
        
        [MaxLength(255)]
        public string? ParticipantAssociationName { get; set; }
        
        public ParticipantType ParticipantType { get; set; } = ParticipantType.Temporary;
        
        // Link to User if they register later
        [ForeignKey("User")]
        public string? UserId { get; set; }
        public virtual ApplicationUser? User { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        
        // Navigation Properties
        public virtual ICollection<EventRegistration> EventRegistrations { get; set; } = new List<EventRegistration>();
        public virtual ICollection<EventGame> Games { get; set; } = new List<EventGame>();
        public virtual ICollection<SeriesTotal> SeriesTotals { get; set; } = new List<SeriesTotal>();
        // Temporarily commented out to resolve migration generation issues
        // public virtual ICollection<BracketMatch> Player1Matches { get; set; } = new List<BracketMatch>();
        // public virtual ICollection<BracketMatch> Player2Matches { get; set; } = new List<BracketMatch>();
        // public virtual ICollection<BracketMatch> WonMatches { get; set; } = new List<BracketMatch>();
    }
}

