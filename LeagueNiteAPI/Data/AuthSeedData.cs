using Microsoft.AspNetCore.Identity;
using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Data;

public static class AuthSeedData
{
    public static async Task SeedAsync(AuthDbContext context, UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
    {
        // Ensure database is created
        await context.Database.EnsureCreatedAsync();

        // Create roles
        await CreateRolesAsync(roleManager);

        // Create admin user
        await CreateAdminUserAsync(userManager);

        // Create sample users
        await CreateSampleUsersAsync(userManager);

        await context.SaveChangesAsync();
    }

    private static async Task CreateRolesAsync(RoleManager<IdentityRole> roleManager)
    {
        string[] roles = { "Admin", "User", "Organizer", "Player" };

        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
                Console.WriteLine($"✅ Created role: {role}");
            }
        }
    }

    private static async Task CreateAdminUserAsync(UserManager<ApplicationUser> userManager)
    {
        var adminEmail = "admin@leaguenite.com";
        var adminUser = await userManager.FindByEmailAsync(adminEmail);

        if (adminUser == null)
        {
            adminUser = new ApplicationUser
            {
                UserName = adminEmail,
                Email = adminEmail,
                FirstName = "League",
                LastName = "Administrator",
                EmailConfirmed = true,
                IsActive = true,
                AverageScore = 185.5m,
                PreferredHand = "Right",
                BowlingStyle = "Hook",
                CurrentRating = 1500,
                HighestRating = 1500,
                TotalMatches = 0,
                Wins = 0,
                Losses = 0,
                CurrentStreak = 0,
                LongestStreak = 0,
                BiggestUpset = 0,
                DateJoined = DateTime.UtcNow
            };

            var adminPassword = "Admin123!";
            var result = await userManager.CreateAsync(adminUser, adminPassword);
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(adminUser, "Admin");
                Console.WriteLine($"✅ Created admin user: {adminEmail}");
                Console.WriteLine($"🔑 Admin password: {adminPassword}");
            }
            else
            {
                Console.WriteLine($"❌ Failed to create admin user: {string.Join(", ", result.Errors.Select(e => e.Description))}");
            }
        }
        else
        {
            Console.WriteLine($"ℹ️ Admin user already exists: {adminEmail}");
        }
    }

    private static async Task CreateSampleUsersAsync(UserManager<ApplicationUser> userManager)
    {
        var sampleUsers = new[]
        {
            new { Email = "john.doe@email.com", FirstName = "John", LastName = "Doe", Password = "Password123!", Average = 175.5m, Hand = "Right", Style = "Hook" },
            new { Email = "jane.smith@email.com", FirstName = "Jane", LastName = "Smith", Password = "Password123!", Average = 165.2m, Hand = "Right", Style = "Straight" },
            new { Email = "mike.johnson@email.com", FirstName = "Mike", LastName = "Johnson", Password = "Password123!", Average = 195.8m, Hand = "Left", Style = "Hook" },
            new { Email = "sarah.wilson@email.com", FirstName = "Sarah", LastName = "Wilson", Password = "Password123!", Average = 155.3m, Hand = "Right", Style = "Hook" }
        };

        foreach (var userData in sampleUsers)
        {
            var existingUser = await userManager.FindByEmailAsync(userData.Email);
            if (existingUser == null)
            {
                var user = new ApplicationUser
                {
                    UserName = userData.Email,
                    Email = userData.Email,
                    FirstName = userData.FirstName,
                    LastName = userData.LastName,
                    EmailConfirmed = true,
                    IsActive = true,
                    AverageScore = userData.Average,
                    PreferredHand = userData.Hand,
                    BowlingStyle = userData.Style,
                    CurrentRating = 1200,
                    HighestRating = 1200,
                    TotalMatches = 0,
                    Wins = 0,
                    Losses = 0,
                    CurrentStreak = 0,
                    LongestStreak = 0,
                    BiggestUpset = 0,
                    DateJoined = DateTime.UtcNow
                };

                var result = await userManager.CreateAsync(user, userData.Password);
                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(user, "User");
                    Console.WriteLine($"✅ Created user: {userData.Email}");
                }
                else
                {
                    Console.WriteLine($"❌ Failed to create user {userData.Email}: {string.Join(", ", result.Errors.Select(e => e.Description))}");
                }
            }
            else
            {
                Console.WriteLine($"ℹ️ User already exists: {userData.Email}");
            }
        }
    }
}
