using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Models;
using System.Text.Json;

namespace LeagueNiteAPI.Data;

public class LeagueNiteDbContext : IdentityDbContext<ApplicationUser>
{
    public LeagueNiteDbContext(DbContextOptions<LeagueNiteDbContext> options) : base(options)
    {
    }

    public DbSet<RefreshToken> RefreshTokens { get; set; }
    public DbSet<League> Leagues { get; set; }
    public DbSet<OilPattern> OilPatterns { get; set; }
    public DbSet<Product> Products { get; set; }
    public DbSet<Session> Sessions { get; set; }
    public DbSet<UserLeague> UserLeagues { get; set; }
    public DbSet<LeagueStanding> LeagueStandings { get; set; }
    public DbSet<WeeklyScoringSheet> WeeklyScoringSheets { get; set; }
    public DbSet<GameScore> GameScores { get; set; }
    public DbSet<Tournament> Tournaments { get; set; }
    public DbSet<Game> Games { get; set; }
    public DbSet<Sport> Sports { get; set; }
    public DbSet<SportStatistics> SportStatistics { get; set; }
    public DbSet<GameType> GameTypes { get; set; }
    public DbSet<RatingMatch> RatingMatches { get; set; }
    public DbSet<Team> Teams { get; set; }
    public DbSet<Statistics> Statistics { get; set; }
    public DbSet<CartItem> CartItems { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<Frame> Frames { get; set; }
    public DbSet<SessionParticipant> SessionParticipants { get; set; }
    public DbSet<UserPreferences> UserPreferences { get; set; }
    
    // New Event System Models
    public DbSet<Participant> Participants { get; set; }
        public DbSet<Event> Events { get; set; }
        public DbSet<QuickEvent> QuickEvents { get; set; }
        public DbSet<Friendship> Friendships { get; set; }
    public DbSet<EventRegistration> EventRegistrations { get; set; }
    public DbSet<EventRound> EventRounds { get; set; }
    public DbSet<EventGame> EventGames { get; set; }
    public DbSet<SeriesTotal> SeriesTotals { get; set; }
    // Temporarily commented out to resolve migration generation issues
    // public DbSet<BracketMatch> BracketMatches { get; set; }
    public DbSet<UsbcProfile> UsbcProfiles { get; set; }
    public DbSet<EventSeries> EventSeries { get; set; }
    public DbSet<EventSeriesRegistration> EventSeriesRegistrations { get; set; }
    public DbSet<EventSeriesOrganizer> EventSeriesOrganizers { get; set; }
    public DbSet<EventSeriesMessage> EventSeriesMessages { get; set; }
    public DbSet<EventSeriesMessageReply> EventSeriesMessageReplies { get; set; }

    // News Feed Models
    public DbSet<Feed> Feeds { get; set; }
    public DbSet<Article> Articles { get; set; }
    public DbSet<UserFeedPreference> UserFeedPreferences { get; set; }
    public DbSet<UserArticleInteraction> UserArticleInteractions { get; set; }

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
        });

        // UserPreferences
        builder.Entity<UserPreferences>(entity =>
        {
            entity.HasIndex(e => e.UserId).IsUnique();
        });

        // New Event System Model Configurations - Basic only
        builder.Entity<Participant>(entity =>
        {
            entity.HasKey(p => p.Id);
            entity.Property(p => p.Name).IsRequired().HasMaxLength(100);
            entity.Property(p => p.Email).HasMaxLength(100);
            entity.Property(p => p.Phone).HasMaxLength(20);
        });

        builder.Entity<Event>(entity =>
        {
            entity.ToTable("Events");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.Location).HasMaxLength(200);
        });

        builder.Entity<EventRegistration>(entity =>
        {
            entity.HasKey(er => er.Id);
        });

        builder.Entity<EventRound>(entity =>
        {
            entity.HasKey(er => er.Id);
            entity.Property(er => er.Name).IsRequired().HasMaxLength(100);
        });

        builder.Entity<EventGame>(entity =>
        {
            entity.HasKey(eg => eg.Id);
        });

        builder.Entity<SeriesTotal>(entity =>
        {
            entity.HasKey(st => st.Id);
        });

        builder.Entity<UsbcProfile>(entity =>
        {
            entity.HasKey(up => up.Id);
            entity.Property(up => up.UsbcId).IsRequired().HasMaxLength(20);
        });

        builder.Entity<EventSeries>(entity =>
        {
            entity.HasKey(es => es.Id);
            entity.Property(es => es.Name).IsRequired().HasMaxLength(100);
            entity.Property(es => es.Description).HasMaxLength(500);
        });

        builder.Entity<EventSeriesRegistration>(entity =>
        {
            entity.HasKey(esr => esr.Id);
        });

        builder.Entity<EventSeriesOrganizer>(entity =>
        {
            entity.HasKey(eso => eso.Id);
        });

        builder.Entity<EventSeriesMessage>(entity =>
        {
            entity.HasKey(esm => esm.Id);
            entity.Property(esm => esm.Content).IsRequired().HasMaxLength(500);
            entity.Property(esm => esm.MessageType).HasMaxLength(50);
            entity.Property(esm => esm.Location).HasMaxLength(100);
            entity.Property(esm => esm.RelatedEvent).HasMaxLength(255);
        });

        builder.Entity<EventSeriesMessageReply>(entity =>
        {
            entity.HasKey(esmr => esmr.Id);
            entity.Property(esmr => esmr.Content).IsRequired();
        });

        // Call the configuration method that includes Friendship and other models
        ConfigureEventSystemModels(builder);
    }

    private void ConfigureEventSystemModels(ModelBuilder builder)
    {
        // Participant
        builder.Entity<Participant>(entity =>
        {
            entity.HasIndex(p => new { p.ParticipantAssociationType, p.ParticipantAssociationId })
                  .IsUnique()
                  .HasFilter("ParticipantAssociationId IS NOT NULL");
        });

        // Event
        builder.Entity<Event>(entity =>
        {
            entity.HasOne(e => e.Creator)
                  .WithMany(u => u.CreatedEvents)
                  .HasForeignKey(e => e.CreatedBy)
                  .OnDelete(DeleteBehavior.SetNull)
                  .IsRequired(false);
        });

        // Friendship
        builder.Entity<Friendship>(entity =>
        {
            entity.HasKey(f => f.Id);
            
            // Configure relationships
            entity.HasOne(f => f.Requester)
                  .WithMany()
                  .HasForeignKey(f => f.RequesterId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasOne(f => f.Addressee)
                  .WithMany()
                  .HasForeignKey(f => f.AddresseeId)
                  .OnDelete(DeleteBehavior.Cascade);
            
            // Ensure unique friendship pairs
            entity.HasIndex(f => new { f.RequesterId, f.AddresseeId })
                  .IsUnique();
                  
            // Ensure users can't be friends with themselves
            entity.HasCheckConstraint("CK_Friendship_DifferentUsers", 
                "RequesterId != AddresseeId");
        });

        // EventRegistration
        builder.Entity<EventRegistration>(entity =>
        {
            // User-Event Registration unique constraint
            entity.HasIndex(er => new { er.EventId, er.UserId })
                  .IsUnique()
                  .HasFilter("UserId IS NOT NULL");

            // Participant-Event Registration unique constraint
            entity.HasIndex(er => new { er.EventId, er.ParticipantId })
                  .IsUnique()
                  .HasFilter("ParticipantId IS NOT NULL");

            entity.HasOne(er => er.Event)
                  .WithMany(e => e.Registrations)
                  .HasForeignKey(er => er.EventId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(er => er.User)
                  .WithMany(u => u.EventRegistrations)
                  .HasForeignKey(er => er.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(er => er.Participant)
                  .WithMany(p => p.EventRegistrations)
                  .HasForeignKey(er => er.ParticipantId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // EventRound
        builder.Entity<EventRound>(entity =>
        {
            entity.HasIndex(er => new { er.EventId, er.RoundNumber })
                  .IsUnique();

            entity.HasOne(er => er.Event)
                  .WithMany(e => e.Rounds)
                  .HasForeignKey(er => er.EventId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // EventGame
        builder.Entity<EventGame>(entity =>
        {
            // User Game unique constraint
            entity.HasIndex(g => new { g.EventId, g.RoundId, g.UserId, g.GameNumber })
                  .IsUnique()
                  .HasFilter("UserId IS NOT NULL");

            // Participant Game unique constraint
            entity.HasIndex(g => new { g.EventId, g.RoundId, g.ParticipantId, g.GameNumber })
                  .IsUnique()
                  .HasFilter("ParticipantId IS NOT NULL");

            entity.HasOne(g => g.Event)
                  .WithMany(e => e.Games)
                  .HasForeignKey(g => g.EventId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(g => g.Round)
                  .WithMany(r => r.Games)
                  .HasForeignKey(g => g.RoundId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(g => g.User)
                  .WithMany(u => u.EventGames)
                  .HasForeignKey(g => g.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(g => g.Participant)
                  .WithMany(p => p.Games)
                  .HasForeignKey(g => g.ParticipantId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // SeriesTotal
        builder.Entity<SeriesTotal>(entity =>
        {
            // User Series Total unique constraint
            entity.HasIndex(st => new { st.EventId, st.RoundId, st.UserId })
                  .IsUnique()
                  .HasFilter("UserId IS NOT NULL");

            // Participant Series Total unique constraint
            entity.HasIndex(st => new { st.EventId, st.RoundId, st.ParticipantId })
                  .IsUnique()
                  .HasFilter("ParticipantId IS NOT NULL");

            entity.HasOne(st => st.Event)
                  .WithMany(e => e.SeriesTotals)
                  .HasForeignKey(st => st.EventId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(st => st.Round)
                  .WithMany(r => r.SeriesTotals)
                  .HasForeignKey(st => st.RoundId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(st => st.User)
                  .WithMany(u => u.SeriesTotals)
                  .HasForeignKey(st => st.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(st => st.Participant)
                  .WithMany(p => p.SeriesTotals)
                  .HasForeignKey(st => st.ParticipantId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // BracketMatch - Temporarily commented out to resolve migration generation issues
        // This will be added back in a future migration once the basic structure is working

        // UsbcProfile
        builder.Entity<UsbcProfile>(entity =>
        {
            entity.HasIndex(up => up.UserId).IsUnique();
            entity.HasIndex(up => up.UsbcId).IsUnique().HasFilter("UsbcId IS NOT NULL");

            entity.HasOne(up => up.User)
                  .WithOne(u => u.UsbcProfile)
                  .HasForeignKey<UsbcProfile>(up => up.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // EventSeries
        builder.Entity<EventSeries>(entity =>
        {
            entity.HasOne(es => es.Organizer)
                  .WithMany()
                  .HasForeignKey(es => es.OrganizerId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        // EventSeriesRegistration
        builder.Entity<EventSeriesRegistration>(entity =>
        {
            // User-Series Registration unique constraint
            entity.HasIndex(esr => new { esr.EventSeriesId, esr.UserId })
                  .IsUnique()
                  .HasFilter("UserId IS NOT NULL");

            // Participant-Series Registration unique constraint
            entity.HasIndex(esr => new { esr.EventSeriesId, esr.ParticipantId })
                  .IsUnique()
                  .HasFilter("ParticipantId IS NOT NULL");

            entity.HasOne(esr => esr.EventSeries)
                  .WithMany(es => es.SeriesRegistrations)
                  .HasForeignKey(esr => esr.EventSeriesId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(esr => esr.User)
                  .WithMany()
                  .HasForeignKey(esr => esr.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(esr => esr.Participant)
                  .WithMany()
                  .HasForeignKey(esr => esr.ParticipantId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // EventSeriesOrganizer
        builder.Entity<EventSeriesOrganizer>(entity =>
        {
            entity.HasIndex(eso => new { eso.EventSeriesId, eso.UserId })
                  .IsUnique();

            entity.HasOne(eso => eso.EventSeries)
                  .WithMany(es => es.Organizers)
                  .HasForeignKey(eso => eso.EventSeriesId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(eso => eso.User)
                  .WithMany()
                  .HasForeignKey(eso => eso.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // EventSeriesMessage
        builder.Entity<EventSeriesMessage>(entity =>
        {
            entity.HasOne(esm => esm.EventSeries)
                  .WithMany(es => es.Messages)
                  .HasForeignKey(esm => esm.EventSeriesId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(esm => esm.Author)
                  .WithMany()
                  .HasForeignKey(esm => esm.AuthorId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // EventSeriesMessageReply
        builder.Entity<EventSeriesMessageReply>(entity =>
        {
            entity.HasOne(esmr => esmr.Message)
                  .WithMany(esm => esm.Replies)
                  .HasForeignKey(esmr => esmr.MessageId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(esmr => esmr.Author)
                  .WithMany()
                  .HasForeignKey(esmr => esmr.AuthorId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Event - EventSeries relationship
        builder.Entity<Event>(entity =>
        {
            entity.HasOne(e => e.EventSeries)
                  .WithMany(es => es.Events)
                  .HasForeignKey(e => e.EventSeriesId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        // Configure JSON string properties - using text for compatibility
        var jsonColumnType = "text";
            
        builder.Entity<GameScore>(entity =>
        {
            entity.Property(e => e.ScoreDataJson)
                  .HasColumnType(jsonColumnType);
        });
        
        builder.Entity<Game>(entity =>
        {
            entity.Property(e => e.GameRulesJson)
                  .HasColumnType(jsonColumnType);
            entity.Property(e => e.GameMetadataJson)
                  .HasColumnType(jsonColumnType);
        });
        
        builder.Entity<GameType>(entity =>
        {
            entity.Property(e => e.RulesJson)
                  .HasColumnType(jsonColumnType);
            entity.Property(e => e.ScoringSystemJson)
                  .HasColumnType(jsonColumnType);
        });
        
        builder.Entity<SportStatistics>(entity =>
        {
            entity.Property(e => e.StatMetadataJson)
                  .HasColumnType(jsonColumnType);
        });

        // News Feed Model Configurations
        ConfigureNewsFeedModels(builder, jsonColumnType);

    }

    private void ConfigureNewsFeedModels(ModelBuilder builder, string jsonColumnType)
    {
        // Feed
        builder.Entity<Feed>(entity =>
        {
            entity.HasKey(f => f.Id);

            entity.Property(f => f.Name)
                  .IsRequired()
                  .HasMaxLength(100);

            entity.Property(f => f.Description)
                  .HasMaxLength(500);

            entity.Property(f => f.RssUrl)
                  .IsRequired()
                  .HasMaxLength(500);

            entity.Property(f => f.WebsiteUrl)
                  .HasMaxLength(500);

            entity.Property(f => f.Tags)
                  .HasColumnType(jsonColumnType);

            entity.Property(f => f.LogoUrl)
                  .HasMaxLength(500);

            entity.Property(f => f.Metadata)
                  .HasColumnType(jsonColumnType);

            entity.HasIndex(f => f.RssUrl)
                  .IsUnique();

            entity.HasIndex(f => f.Category);
            entity.HasIndex(f => f.IsActive);
            entity.HasIndex(f => f.IsApproved);
        });

        // Article
        builder.Entity<Article>(entity =>
        {
            entity.HasKey(a => a.Id);

            entity.Property(a => a.Guid)
                  .IsRequired()
                  .HasMaxLength(200);

            entity.Property(a => a.Title)
                  .IsRequired()
                  .HasMaxLength(500);

            entity.Property(a => a.Link)
                  .IsRequired()
                  .HasMaxLength(500);

            entity.Property(a => a.Author)
                  .HasMaxLength(200);

            entity.Property(a => a.ImageUrl)
                  .HasMaxLength(500);

            entity.Property(a => a.ThumbnailUrl)
                  .HasMaxLength(500);

            entity.Property(a => a.Categories)
                  .HasColumnType(jsonColumnType);

            entity.Property(a => a.Tags)
                  .HasColumnType(jsonColumnType);

            entity.Property(a => a.Metadata)
                  .HasColumnType(jsonColumnType);

            // Indexes
            entity.HasIndex(a => a.Guid)
                  .IsUnique();

            entity.HasIndex(a => new { a.FeedId, a.PublishDate });
            entity.HasIndex(a => a.PublishDate);
            entity.HasIndex(a => a.FetchedDate);

            // Relationships
            entity.HasOne(a => a.Feed)
                  .WithMany(f => f.Articles)
                  .HasForeignKey(a => a.FeedId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // UserFeedPreference
        builder.Entity<UserFeedPreference>(entity =>
        {
            entity.HasKey(ufp => ufp.Id);

            entity.Property(ufp => ufp.NotificationTypes)
                  .HasColumnType(jsonColumnType);

            entity.Property(ufp => ufp.CustomTags)
                  .HasColumnType(jsonColumnType);

            entity.Property(ufp => ufp.Settings)
                  .HasColumnType(jsonColumnType);

            // Indexes
            entity.HasIndex(ufp => ufp.UserId);
            entity.HasIndex(ufp => ufp.FeedId);
            entity.HasIndex(ufp => ufp.IsEnabled);

            // Unique constraint for UserId + FeedId combination
            entity.HasIndex(ufp => new { ufp.UserId, ufp.FeedId })
                  .IsUnique();

            // Relationships
            entity.HasOne(ufp => ufp.User)
                  .WithMany()
                  .HasForeignKey(ufp => ufp.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(ufp => ufp.Feed)
                  .WithMany(f => f.UserPreferences)
                  .HasForeignKey(ufp => ufp.FeedId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // UserArticleInteraction
        builder.Entity<UserArticleInteraction>(entity =>
        {
            entity.HasKey(uai => uai.Id);

            entity.Property(uai => uai.Metadata)
                  .HasColumnType(jsonColumnType);

            // Indexes
            entity.HasIndex(uai => uai.UserId);
            entity.HasIndex(uai => uai.ArticleId);
            entity.HasIndex(uai => uai.InteractionType);
            entity.HasIndex(uai => uai.InteractionDate);

            // Relationships
            entity.HasOne(uai => uai.User)
                  .WithMany()
                  .HasForeignKey(uai => uai.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(uai => uai.Article)
                  .WithMany(a => a.UserInteractions)
                  .HasForeignKey(uai => uai.ArticleId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}