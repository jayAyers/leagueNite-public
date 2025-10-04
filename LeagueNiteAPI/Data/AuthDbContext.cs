using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Data;

public class AuthDbContext : IdentityDbContext<ApplicationUser>
{
    public AuthDbContext(DbContextOptions<AuthDbContext> options) : base(options)
    {
    }

    public DbSet<RefreshToken> RefreshTokens { get; set; }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Configure RefreshToken
        builder.Entity<RefreshToken>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Token).IsRequired().HasMaxLength(500);
            entity.Property(e => e.UserId).IsRequired().HasMaxLength(450);
            entity.Property(e => e.Expires).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
            
            // Relationship with ApplicationUser
            entity.HasOne(e => e.User)
                  .WithMany()
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ApplicationUser
        builder.Entity<ApplicationUser>(entity =>
        {
            entity.Property(e => e.FirstName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.LastName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.ProfileImageUrl).HasMaxLength(255);
            entity.Property(e => e.DateJoined).IsRequired();
            entity.Property(e => e.IsActive).IsRequired();

            // CRITICAL: Explicitly configure Role as integer column
            entity.Property(e => e.Role)
                .HasColumnType("integer")
                .HasConversion<int>() // Explicitly convert enum to int
                .HasDefaultValue(LeagueNiteAPI.Models.Enums.UserRole.Player) // Use enum value
                .IsRequired();

            // Bowling properties
            entity.Property(e => e.AverageScore).HasColumnType("decimal(5,2)");
            entity.Property(e => e.HandicapScore);
            entity.Property(e => e.PreferredHand).HasMaxLength(10);
            entity.Property(e => e.BowlingStyle).HasMaxLength(20);

            // Rating properties
            entity.Property(e => e.CurrentRating).IsRequired();
            entity.Property(e => e.HighestRating).IsRequired();
            entity.Property(e => e.TotalMatches).IsRequired();
            entity.Property(e => e.Wins).IsRequired();
            entity.Property(e => e.Losses).IsRequired();
            entity.Property(e => e.CurrentStreak).IsRequired();
            entity.Property(e => e.LongestStreak).IsRequired();
            entity.Property(e => e.BiggestUpset).IsRequired();
            entity.Property(e => e.LastMatchDate);

            // Password reset properties
            entity.Property(e => e.ResetToken).HasMaxLength(500);
            entity.Property(e => e.ResetTokenExpiry);
        });
    }
}
