using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LeagueNiteAPI.Models
{
    public class Friendship
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [Required]
        [ForeignKey("Requester")]
        public string RequesterId { get; set; } = string.Empty;
        public virtual ApplicationUser Requester { get; set; } = null!;
        
        [Required]
        [ForeignKey("Addressee")]
        public string AddresseeId { get; set; } = string.Empty;
        public virtual ApplicationUser Addressee { get; set; } = null!;
        
        public FriendshipStatus Status { get; set; } = FriendshipStatus.Pending;
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? AcceptedAt { get; set; }
        public DateTime? DeclinedAt { get; set; }
        
        // Optional message from requester
        [MaxLength(500)]
        public string? Message { get; set; }
        
        // Ensure unique friendship pairs
        public static string GetFriendshipKey(string userId1, string userId2)
        {
            return string.Compare(userId1, userId2) < 0 ? $"{userId1}_{userId2}" : $"{userId2}_{userId1}";
        }
    }
    
    public enum FriendshipStatus
    {
        Pending = 0,
        Accepted = 1,
        Declined = 2,
        Blocked = 3
    }
}
