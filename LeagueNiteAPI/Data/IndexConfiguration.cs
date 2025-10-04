using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Data;

public static class IndexConfiguration
{
    public static void ConfigureIndexes(ModelBuilder modelBuilder)
    {
        // League indexes
        modelBuilder.Entity<League>()
            .HasIndex(l => new { l.IsPublic, l.IsActive, l.CreatedAt })
            .HasDatabaseName("IX_League_Public_Active_Created");

        modelBuilder.Entity<League>()
            .HasIndex(l => l.StartDate)
            .HasDatabaseName("IX_League_StartDate");

        modelBuilder.Entity<League>()
            .HasIndex(l => l.BowlingDay)
            .HasDatabaseName("IX_League_BowlingDay");

        // Session indexes
        modelBuilder.Entity<Session>()
            .HasIndex(s => new { s.UserId, s.Status, s.ScheduledDate })
            .HasDatabaseName("IX_Session_User_Status_Date");

        modelBuilder.Entity<Session>()
            .HasIndex(s => new { s.LeagueId, s.Status })
            .HasDatabaseName("IX_Session_League_Status");

        modelBuilder.Entity<Session>()
            .HasIndex(s => s.ScheduledDate)
            .HasDatabaseName("IX_Session_ScheduledDate");

        // UserLeague indexes
        modelBuilder.Entity<UserLeague>()
            .HasIndex(ul => new { ul.UserId, ul.IsActive })
            .HasDatabaseName("IX_UserLeague_User_Active");

        modelBuilder.Entity<UserLeague>()
            .HasIndex(ul => new { ul.LeagueId, ul.IsActive })
            .HasDatabaseName("IX_UserLeague_League_Active");

        // Game indexes
        modelBuilder.Entity<Game>()
            .HasIndex(g => new { g.SessionId, g.GameNumber })
            .HasDatabaseName("IX_Game_Session_Number");

        modelBuilder.Entity<Game>()
            .HasIndex(g => new { g.UserId, g.EndTime })
            .HasDatabaseName("IX_Game_User_Completed");

        modelBuilder.Entity<Game>()
            .HasIndex(g => g.Status)
            .HasDatabaseName("IX_Game_Status");

        // Frame indexes
        modelBuilder.Entity<Frame>()
            .HasIndex(f => new { f.GameId, f.FrameNumber })
            .HasDatabaseName("IX_Frame_Game_Number");

        // LeagueStanding indexes
        modelBuilder.Entity<LeagueStanding>()
            .HasIndex(ls => new { ls.LeagueId, ls.Position })
            .HasDatabaseName("IX_LeagueStanding_League_Position");

        modelBuilder.Entity<LeagueStanding>()
            .HasIndex(ls => new { ls.UserId, ls.LeagueId })
            .HasDatabaseName("IX_LeagueStanding_User_League");

        // Team indexes
        modelBuilder.Entity<Team>()
            .HasIndex(t => new { t.LeagueId, t.IsActive })
            .HasDatabaseName("IX_Team_League_Active");

        // SessionParticipant indexes
        modelBuilder.Entity<SessionParticipant>()
            .HasIndex(sp => new { sp.SessionId, sp.IsActive })
            .HasDatabaseName("IX_SessionParticipant_Session_Active");

        modelBuilder.Entity<SessionParticipant>()
            .HasIndex(sp => new { sp.UserId, sp.IsActive })
            .HasDatabaseName("IX_SessionParticipant_User_Active");

        // Shop/Order indexes
        modelBuilder.Entity<Order>()
            .HasIndex(o => new { o.UserId, o.CreatedAt })
            .HasDatabaseName("IX_Order_User_Created");

        modelBuilder.Entity<Order>()
            .HasIndex(o => o.Status)
            .HasDatabaseName("IX_Order_Status");

        modelBuilder.Entity<Product>()
            .HasIndex(p => new { p.Category, p.IsActive })
            .HasDatabaseName("IX_Product_Category_Active");

        modelBuilder.Entity<Product>()
            .HasIndex(p => p.IsActive)
            .HasDatabaseName("IX_Product_IsActive");

        // OilPattern indexes
        modelBuilder.Entity<OilPattern>()
            .HasIndex(op => new { op.Type, op.IsPublic })
            .HasDatabaseName("IX_OilPattern_Type_Public");

        modelBuilder.Entity<OilPattern>()
            .HasIndex(op => new { op.CreatedBy, op.IsPublic })
            .HasDatabaseName("IX_OilPattern_Creator_Public");

        // ApplicationUser indexes for performance
        modelBuilder.Entity<ApplicationUser>()
            .HasIndex(u => u.IsActive)
            .HasDatabaseName("IX_ApplicationUser_IsActive");

        modelBuilder.Entity<ApplicationUser>()
            .HasIndex(u => u.DateJoined)
            .HasDatabaseName("IX_ApplicationUser_DateJoined");

        // Tournament indexes
        modelBuilder.Entity<Tournament>()
            .HasIndex(t => new { t.IsPublic, t.Status, t.StartDate })
            .HasDatabaseName("IX_Tournament_Public_Status_Start");

        modelBuilder.Entity<Tournament>()
            .HasIndex(t => t.RegistrationDeadline)
            .HasDatabaseName("IX_Tournament_RegistrationDeadline");
    }
}