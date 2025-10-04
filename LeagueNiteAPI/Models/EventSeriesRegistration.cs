using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeagueNiteAPI.Models.Enums;

namespace LeagueNiteAPI.Models
{
    public class EventSeriesRegistration
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [ForeignKey("EventSeries")]
        public Guid EventSeriesId { get; set; }
        public virtual EventSeries EventSeries { get; set; } = null!;
        
        // Can be either User or Participant
        [ForeignKey("User")]
        public string? UserId { get; set; }
        public virtual ApplicationUser? User { get; set; }
        
        [ForeignKey("Participant")]
        public Guid? ParticipantId { get; set; }
        public virtual Participant? Participant { get; set; }
        
        public RegistrationType RegistrationType { get; set; } = RegistrationType.Registered;
        public RegistrationStatus RegistrationStatus { get; set; } = RegistrationStatus.Registered;
        
        public DateTime RegistrationDate { get; set; } = DateTime.UtcNow;
        
        [Column(TypeName = "decimal(10,2)")]
        public decimal TotalEntryFee { get; set; } = 0;
        
        public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Pending;
        
        // Series-specific fields
        [MaxLength(500)]
        public string? Notes { get; set; } // "Veteran discount applied", "Late registration"
        
        public bool IsVip { get; set; } = false; // VIP registration benefits
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
