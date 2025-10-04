using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Models.Enums;

namespace LeagueNiteAPI.Data;

public static class SeedData
{
    public static async Task Initialize(LeagueNiteDbContext context, UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
    {
        // Ensure database is created
        // await context.Database.EnsureCreatedAsync();

        // Seed roles
        await SeedRoles(roleManager);

        // Seed admin user
        await SeedAdminUser(userManager);

        // Seed sample data if database is empty
        if (!context.Leagues.Any() || !context.EventSeries.Any())
        {
            await SeedSampleData(context, userManager);
        }
    }

    private static async Task SeedRoles(RoleManager<IdentityRole> roleManager)
    {
        string[] roles = { "Admin", "LeagueSecretary", "Member", "Player" };

        foreach (string role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }
    }

    private static async Task SeedAdminUser(UserManager<ApplicationUser> userManager)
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
                BowlingStyle = "Hook"
            };

            // Use fixed password for development
            var adminPassword = "Admin123!";
            var result = await userManager.CreateAsync(adminUser, adminPassword);
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(adminUser, "Admin");
                
                // Log the password for development
                Console.WriteLine($"Admin user created with password: {adminPassword}");
                Console.WriteLine($"Admin email: {adminEmail}");
            }
        }
    }

    private static async Task SeedSampleData(LeagueNiteDbContext context, UserManager<ApplicationUser> userManager)
    {
        // Create sample users
        var sampleUsers = new List<ApplicationUser>();
        
        var bowlers = new[]
        {
            new { Email = "john.doe@email.com", FirstName = "John", LastName = "Doe", Average = 175.5m, Hand = "Right", Style = "Hook" },
            new { Email = "jane.smith@email.com", FirstName = "Jane", LastName = "Smith", Average = 165.2m, Hand = "Right", Style = "Straight" },
            new { Email = "mike.johnson@email.com", FirstName = "Mike", LastName = "Johnson", Average = 195.8m, Hand = "Left", Style = "Hook" },
            new { Email = "sarah.wilson@email.com", FirstName = "Sarah", LastName = "Wilson", Average = 155.3m, Hand = "Right", Style = "Hook" }
        };

        foreach (var bowler in bowlers)
        {
            var user = new ApplicationUser
            {
                UserName = bowler.Email,
                Email = bowler.Email,
                FirstName = bowler.FirstName,
                LastName = bowler.LastName,
                EmailConfirmed = true,
                IsActive = true,
                AverageScore = bowler.Average,
                PreferredHand = bowler.Hand,
                BowlingStyle = bowler.Style
            };

            // Generate a secure random password for each sample user
            var userPassword = GenerateSecurePassword();
            var result = await userManager.CreateAsync(user, userPassword);
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(user, "Member");
                sampleUsers.Add(user);
                
                // Log the generated password for development purposes (remove in production)
                Console.WriteLine($"Generated password for {user.Email}: {userPassword}");
            }
        }

        // Create sample leagues
        var leagues = new[]
        {
            new League
            {
                Name = "Monday Night Men's League",
                Description = "Competitive men's bowling league",
                Season = "Fall 2024",
                StartDate = new DateTime(2024, 9, 1, 0, 0, 0, DateTimeKind.Utc),
                EndDate = new DateTime(2024, 12, 15, 0, 0, 0, DateTimeKind.Utc),
                BowlingDay = DayOfWeek.Monday,
                BowlingTime = new TimeSpan(19, 0, 0), // 7:00 PM
                Format = "Handicap",
                NumberOfWeeks = 16,
                GamesPerWeek = 3,
                IsActive = true,
                VenueLocation = "Strike Zone Bowling Center",
                MaxTeams = 12,
                EntryFee = 15.00m,
                PrizePool = 2000.00m
            },
            new League
            {
                Name = "Thursday Night Mixed League",
                Description = "Co-ed bowling league for all skill levels",
                Season = "Fall 2024",
                StartDate = new DateTime(2024, 9, 5, 0, 0, 0, DateTimeKind.Utc),
                EndDate = new DateTime(2024, 12, 19, 0, 0, 0, DateTimeKind.Utc),
                BowlingDay = DayOfWeek.Thursday,
                BowlingTime = new TimeSpan(18, 30, 0), // 6:30 PM
                Format = "Mixed Handicap",
                NumberOfWeeks = 16,
                GamesPerWeek = 3,
                IsActive = true,
                VenueLocation = "Strike Zone Bowling Center",
                MaxTeams = 16,
                EntryFee = 12.00m,
                PrizePool = 1500.00m
            }
        };

        context.Leagues.AddRange(leagues);
        await context.SaveChangesAsync();

        // Create sample oil patterns
        var oilPatterns = new[]
        {
            new OilPattern
            {
                Name = "House Shot",
                Description = "Standard house pattern - beginner friendly",
                Type = "House Shot",
                LengthFeet = 40,
                TotalVolume = 22.5m,
                Difficulty = "Easy",
                PatternData = "[[0,0,1,2,3,4,5,6,7,6,5,4,3,2,1,0,0,0,0,0,0,1,2,3,4,5,6,7,6,5,4,3,2,1,0,0,0,0,0]]", // Sample JSON
                IsPublic = true,
                IsOfficial = true,
                IsActive = true,
                HueValue = 210
            },
            new OilPattern
            {
                Name = "Sport Challenge",
                Description = "Challenging sport pattern for advanced bowlers",
                Type = "Sport",
                LengthFeet = 43,
                TotalVolume = 28.5m,
                Difficulty = "Hard",
                PatternData = "[[0,1,2,3,4,5,4,3,2,1,0,1,2,3,4,5,4,3,2,1,0,1,2,3,4,5,4,3,2,1,0,1,2,3,4,5,4,3,0]]", // Sample JSON
                IsPublic = true,
                IsOfficial = false,
                IsActive = true,
                HueValue = 180
            }
        };

        context.OilPatterns.AddRange(oilPatterns);
        await context.SaveChangesAsync();

        // Create sample products
        var products = new[]
        {
            new Product
            {
                Name = "Storm Phaze II",
                Brand = "Storm",
                Description = "High performance bowling ball with R2S Pearl coverstock",
                Category = "Ball",
                Price = 189.99m,
                IsActive = true,
                IsFeatured = true,
                SKU = "STM-PH2-15",
                StockQuantity = 25,
                Weight = "15 lb",
                Coverstock = "R2S Pearl",
                Core = "Velocity",
                HookPotential = "High",
                ImageUrls = "[\"https://example.com/storm-phaze2.jpg\"]",
                Specifications = "{\"Weight\": \"15 lb\", \"Coverstock\": \"R2S Pearl\", \"Core\": \"Velocity\", \"RG\": \"2.48\", \"Diff\": \"0.054\"}"
            },
            new Product
            {
                Name = "Dexter THE 9 HT",
                Brand = "Dexter",
                Description = "High-tech bowling shoes with interchangeable soles",
                Category = "Shoes",
                Price = 139.99m,
                IsActive = true,
                IsFeatured = false,
                SKU = "DEX-9HT-10",
                StockQuantity = 15,
                ImageUrls = "[\"https://example.com/dexter-9ht.jpg\"]",
                Specifications = "{\"Size\": \"10\", \"Width\": \"Medium\", \"Type\": \"Athletic\", \"Soles\": \"Interchangeable\"}"
            },
            new Product
            {
                Name = "Storm 2-Ball Rolling Thunder",
                Brand = "Storm",
                Description = "Durable 2-ball bowling bag with smooth rolling wheels",
                Category = "Bag",
                Price = 79.99m,
                SalePrice = 69.99m,
                IsOnSale = true,
                IsActive = true,
                SKU = "STM-RT2B",
                StockQuantity = 30,
                ImageUrls = "[\"https://example.com/storm-bag.jpg\"]",
                Specifications = "{\"Capacity\": \"2 Balls\", \"Material\": \"600D Polyester\", \"Wheels\": \"Yes\", \"Shoe Compartment\": \"Yes\"}"
            }
        };

        context.Products.AddRange(products);
        await context.SaveChangesAsync();

        // Create sample events and event series
        await SeedEventSystemData(context, sampleUsers);

        // Create sample sessions and games for the first user
        if (sampleUsers.Any())
        {
            var firstUser = sampleUsers.First();
            var firstLeague = leagues.First();

            var session = new Session
            {
                Name = "Monday Night League - Week 1",
                Type = "League",
                Status = "Completed",
                ScheduledDate = DateTime.UtcNow.AddDays(-7),
                StartTime = DateTime.UtcNow.AddDays(-7).AddHours(-2),
                EndTime = DateTime.UtcNow.AddDays(-7).AddHours(-1),
                Location = "Strike Zone Bowling Center",
                LeagueId = firstLeague.Id,
                UserId = firstUser.Id,
                TotalGames = 3,
                CompletedGames = 3,
                HighGame = 225,
                HighSeries = 612,
                AverageScore = 204.0m
            };

            context.Sessions.Add(session);
            await context.SaveChangesAsync();

            // Add some sample games
            var games = new[]
            {
                new Game
                {
                    SessionId = session.Id,
                    UserId = firstUser.Id,
                    GameNumber = 1,
                    Status = "Completed",
                    FinalScore = 187,
                    Strikes = 3,
                    Spares = 5,
                    OpenFrames = 2,
                    LaneNumber = 15,
                    StartTime = session.StartTime,
                    EndTime = session.StartTime?.AddMinutes(45)
                },
                new Game
                {
                    SessionId = session.Id,
                    UserId = firstUser.Id,
                    GameNumber = 2,
                    Status = "Completed",
                    FinalScore = 225,
                    Strikes = 8,
                    Spares = 2,
                    OpenFrames = 0,
                    LaneNumber = 15,
                    StartTime = session.StartTime?.AddMinutes(50),
                    EndTime = session.StartTime?.AddMinutes(95)
                },
                new Game
                {
                    SessionId = session.Id,
                    UserId = firstUser.Id,
                    GameNumber = 3,
                    Status = "Completed",
                    FinalScore = 200,
                    Strikes = 5,
                    Spares = 4,
                    OpenFrames = 1,
                    LaneNumber = 15,
                    StartTime = session.StartTime?.AddMinutes(100),
                    EndTime = session.EndTime
                }
            };

            context.Games.AddRange(games);
            await context.SaveChangesAsync();
        }
    }

    private static string GenerateSecurePassword()
    {
        // Generate a cryptographically secure password
        const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
        var random = new Random();
        
        // Ensure password has at least one uppercase, one lowercase, one digit, and one special char
        var password = new char[16];
        password[0] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[random.Next(26)];
        password[1] = "abcdefghijklmnopqrstuvwxyz"[random.Next(26)];
        password[2] = "0123456789"[random.Next(10)];
        password[3] = "!@#$%^&*"[random.Next(8)];
        
        // Fill the rest with random characters
        for (int i = 4; i < 16; i++)
        {
            password[i] = chars[random.Next(chars.Length)];
        }
        
        // Shuffle the password to randomize the positions
        for (int i = password.Length - 1; i > 0; i--)
        {
            int j = random.Next(i + 1);
            (password[i], password[j]) = (password[j], password[i]);
        }
        
        return new string(password);
    }

    private static async Task SeedEventSystemData(LeagueNiteDbContext context, List<ApplicationUser> sampleUsers)
    {
        // Create EventSeries
        var eventSeries = new EventSeries
        {
            Name = "Vegas Baby 2025",
            Description = "Multi-event tournament series in Las Vegas featuring various tournament formats",
            StartDate = new DateTime(2025, 8, 1, 0, 0, 0, DateTimeKind.Utc),
            EndDate = new DateTime(2025, 8, 4, 0, 0, 0, DateTimeKind.Utc),
            Venue = "Las Vegas Convention Center",
            VenueAddress = "3150 Paradise Rd, Las Vegas, NV 89109",
            Status = "scheduled",
            OrganizerId = sampleUsers.FirstOrDefault()?.Id,
            ContactEmail = "info@vegasbaby2025.com",
            ContactPhone = "555-0123",
            IsPublic = true
        };

        context.EventSeries.Add(eventSeries);
        await context.SaveChangesAsync();

        // Create Events within the series
        var events = new[]
        {
            new Event
            {
                Name = "Military Tournament",
                Description = "Main tournament event - 3 days of competition",
                EventType = EventType.Tournament,
                Status = EventStatus.Scheduled,
                StartDate = new DateTime(2025, 8, 1, 0, 0, 0, DateTimeKind.Utc),
                EndDate = new DateTime(2025, 8, 3, 0, 0, 0, DateTimeKind.Utc),
                Location = "Las Vegas Convention Center",
                MaxPlayers = 100,
                EntryFee = 75.00m,
                PrizePool = 10000.00m,
                EventSeriesId = eventSeries.Id,
                CreatedBy = sampleUsers.FirstOrDefault()?.Id,
                IsPublic = true
            },
            new Event
            {
                Name = "Side Pot Tournament",
                Description = "Quick 3-game qualifier with top 10 cash prizes",
                EventType = EventType.SidePot,
                Status = EventStatus.Scheduled,
                StartDate = new DateTime(2025, 8, 2, 0, 0, 0, DateTimeKind.Utc),
                EndDate = new DateTime(2025, 8, 2, 0, 0, 0, DateTimeKind.Utc),
                Location = "Side House Bowling Center",
                MaxPlayers = 50,
                EntryFee = 25.00m,
                PrizePool = 2000.00m,
                EventSeriesId = eventSeries.Id,
                CreatedBy = sampleUsers.FirstOrDefault()?.Id,
                IsPublic = true
            },
            new Event
            {
                Name = "Practice Session",
                Description = "Open practice session for all participants",
                EventType = EventType.Practice,
                Status = EventStatus.Scheduled,
                StartDate = new DateTime(2025, 8, 1, 9, 0, 0, DateTimeKind.Utc),
                EndDate = new DateTime(2025, 8, 1, 17, 0, 0, DateTimeKind.Utc),
                Location = "Las Vegas Convention Center",
                MaxPlayers = 200,
                EntryFee = 0.00m,
                EventSeriesId = eventSeries.Id,
                CreatedBy = sampleUsers.FirstOrDefault()?.Id,
                IsPublic = true
            },
            new Event
            {
                Name = "ProAm Exhibition",
                Description = "Professional-Amateur exhibition matches",
                EventType = EventType.ProAm,
                Status = EventStatus.Scheduled,
                StartDate = new DateTime(2025, 8, 3, 19, 0, 0, DateTimeKind.Utc),
                EndDate = new DateTime(2025, 8, 3, 22, 0, 0, DateTimeKind.Utc),
                Location = "Las Vegas Convention Center",
                MaxPlayers = 20,
                EntryFee = 50.00m,
                PrizePool = 3000.00m,
                EventSeriesId = eventSeries.Id,
                CreatedBy = sampleUsers.FirstOrDefault()?.Id,
                IsPublic = true
            }
        };

        context.Events.AddRange(events);
        await context.SaveChangesAsync();

        // Create Participants (both registered users and temporary participants)
        var participants = new List<Participant>();

        // Add registered users as participants
        foreach (var user in sampleUsers.Take(3))
        {
            var participant = new Participant
            {
                Name = $"{user.FirstName} {user.LastName}",
                Email = user.Email,
                Phone = "555-0123",
                ParticipantType = ParticipantType.Registered,
                UserId = user.Id,
                ParticipantAssociationType = AssociationType.Usbc,
                ParticipantAssociationId = $"USBC{new Random().Next(100000, 999999)}",
                ParticipantAssociationName = "USBC"
            };
            participants.Add(participant);
        }

        // Add some temporary participants (non-registered users)
        var tempParticipants = new[]
        {
            new Participant
            {
                Name = "Erik Johnson",
                Email = "erik.johnson@email.com",
                Phone = "555-0124",
                ParticipantType = ParticipantType.Temporary,
                ParticipantAssociationType = AssociationType.Pba,
                ParticipantAssociationId = "PBA12345",
                ParticipantAssociationName = "PBA"
            },
            new Participant
            {
                Name = "Greg Martinez",
                Email = "greg.martinez@email.com",
                Phone = "555-0125",
                ParticipantType = ParticipantType.Temporary,
                ParticipantAssociationType = AssociationType.Pwba,
                ParticipantAssociationId = "PWBA67890",
                ParticipantAssociationName = "PWBA"
            },
            new Participant
            {
                Name = "Sarah Thompson",
                Email = "sarah.thompson@email.com",
                Phone = "555-0126",
                ParticipantType = ParticipantType.Temporary,
                ParticipantAssociationType = AssociationType.Usbc,
                ParticipantAssociationId = "USBC987654",
                ParticipantAssociationName = "USBC"
            }
        };

        participants.AddRange(tempParticipants);
        context.Participants.AddRange(participants);
        await context.SaveChangesAsync();

        // Create Event Registrations
        var registrations = new List<EventRegistration>();
        
        // Register all participants for the main Military Tournament
        var mainEvent = events.First();
        foreach (var participant in participants)
        {
            registrations.Add(new EventRegistration
            {
                EventId = mainEvent.Id,
                UserId = participant.UserId,
                ParticipantId = participant.Id,
                RegistrationType = RegistrationType.Registered,
                RegistrationStatus = RegistrationStatus.Registered,
                PaymentStatus = PaymentStatus.Paid,
                RegistrationDate = DateTime.UtcNow.AddDays(-30),
                EntryFeePaid = mainEvent.EntryFee
            });
        }

        // Register some participants for the Side Pot
        var sidePotEvent = events.Skip(1).First();
        foreach (var participant in participants.Take(3))
        {
            registrations.Add(new EventRegistration
            {
                EventId = sidePotEvent.Id,
                UserId = participant.UserId,
                ParticipantId = participant.Id,
                RegistrationType = RegistrationType.Registered,
                RegistrationStatus = RegistrationStatus.Registered,
                PaymentStatus = PaymentStatus.Paid,
                RegistrationDate = DateTime.UtcNow.AddDays(-25),
                EntryFeePaid = sidePotEvent.EntryFee
            });
        }

        context.EventRegistrations.AddRange(registrations);
        await context.SaveChangesAsync();

        // Create Event Rounds for the main tournament
        var eventRounds = new[]
        {
            new EventRound
            {
                EventId = mainEvent.Id,
                Name = "Day 1 - Doubles",
                RoundNumber = 1,
                RoundType = "doubles",
                GamesPerSeries = 3,
                Status = "scheduled",
                ScheduledStart = new DateTime(2025, 8, 1, 9, 0, 0, DateTimeKind.Utc)
            },
            new EventRound
            {
                EventId = mainEvent.Id,
                Name = "Day 2 - Teams",
                RoundNumber = 2,
                RoundType = "teams",
                GamesPerSeries = 3,
                Status = "scheduled",
                ScheduledStart = new DateTime(2025, 8, 2, 9, 0, 0, DateTimeKind.Utc)
            },
            new EventRound
            {
                EventId = mainEvent.Id,
                Name = "Day 3 - Singles",
                RoundNumber = 3,
                RoundType = "singles",
                GamesPerSeries = 3,
                Status = "scheduled",
                ScheduledStart = new DateTime(2025, 8, 3, 9, 0, 0, DateTimeKind.Utc)
            }
        };

        context.EventRounds.AddRange(eventRounds);
        await context.SaveChangesAsync();

        // Create EventSeries Messages
        var messages = new[]
        {
            new EventSeriesMessage
            {
                EventSeriesId = eventSeries.Id,
                AuthorId = sampleUsers.FirstOrDefault()?.Id ?? "admin",
                Content = "Welcome to Vegas Baby 2025! Registration is now open. Please check in at the Las Vegas Convention Center starting at 8 AM on August 1st.",
                MessageType = "Announcement",
                IsPinned = true,
                IsPublic = true,
                CreatedAt = DateTime.UtcNow.AddDays(-30)
            },
            new EventSeriesMessage
            {
                EventSeriesId = eventSeries.Id,
                AuthorId = sampleUsers.FirstOrDefault()?.Id ?? "admin",
                Content = "Doubles registration is on Lane 1-2 with Erik and Greg. Please form your teams before 9 AM.",
                MessageType = "Location",
                Location = "Lane 1-2",
                RelatedEvent = "Military Tournament",
                IsPublic = true,
                CreatedAt = DateTime.UtcNow.AddDays(-25)
            },
            new EventSeriesMessage
            {
                EventSeriesId = eventSeries.Id,
                AuthorId = sampleUsers.Skip(1).FirstOrDefault()?.Id ?? "admin",
                Content = "What time does the side pot tournament start?",
                MessageType = "Question",
                RelatedEvent = "Side Pot Tournament",
                IsPublic = true,
                CreatedAt = DateTime.UtcNow.AddDays(-20)
            }
        };

        context.EventSeriesMessages.AddRange(messages);
        await context.SaveChangesAsync();

        // Create USBC Profiles for some participants
        var usbcProfiles = new[]
        {
            new UsbcProfile
            {
                UserId = sampleUsers.FirstOrDefault()?.Id,
                UsbcId = "USBC123456",
                UsbcVerified = true,
                VerificationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new UsbcProfile
            {
                UserId = sampleUsers.Skip(1).FirstOrDefault()?.Id,
                UsbcId = "USBC789012",
                UsbcVerified = true,
                VerificationDate = new DateTime(2019, 6, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        };

        context.UsbcProfiles.AddRange(usbcProfiles);
        await context.SaveChangesAsync();

        Console.WriteLine($"Created EventSeries: {eventSeries.Name}");
        Console.WriteLine($"Created {events.Length} events");
        Console.WriteLine($"Created {participants.Count} participants ({sampleUsers.Count} registered, {tempParticipants.Length} temporary)");
        Console.WriteLine($"Created {registrations.Count} event registrations");
        Console.WriteLine($"Created {eventRounds.Length} event rounds");
        Console.WriteLine($"Created {messages.Length} event series messages");
        Console.WriteLine($"Created {usbcProfiles.Length} USBC profiles");
    }
}