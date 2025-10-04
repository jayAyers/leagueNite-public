using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;

namespace LeagueNiteAPI.Controllers;

[ApiController]
[Route("api/debug")]
public class DebugController : ControllerBase
{
    private readonly LeagueNiteDbContext _context;
    private readonly AuthDbContext _authContext;
    
    public DebugController(LeagueNiteDbContext context, AuthDbContext authContext)
    {
        _context = context;
        _authContext = authContext;
    }

    [HttpGet("ping")]
    public IActionResult Ping()
    {
        return Ok(new { 
            message = "API is working!", 
            timestamp = DateTime.UtcNow,
            environment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Unknown",
            version = "1.0.0"
        });
    }

    [HttpPost("init-database")]
    public async Task<IActionResult> InitializeDatabase()
    {
        try
        {
            Console.WriteLine("🔧 DebugController: Initializing database...");
            
            // Ensure database is created
            await _context.Database.EnsureCreatedAsync();
            await _authContext.Database.EnsureCreatedAsync();
            
            Console.WriteLine("🔧 DebugController: Database created successfully");
            
            return Ok(new { 
                message = "Database initialized successfully", 
                timestamp = DateTime.UtcNow,
                mainDbCreated = true,
                authDbCreated = true
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"🔧 DebugController: Database initialization failed: {ex.Message}");
            return Ok(new { 
                message = "Database initialization failed", 
                error = ex.Message,
                innerError = ex.InnerException?.Message,
                timestamp = DateTime.UtcNow
            });
        }
    }

    [HttpGet("swagger-test")]
    public async Task<IActionResult> SwaggerTest()
    {
        try
        {
            // Test if we can access the auth service and user manager
            var authServiceTest = "AuthService not tested";
            var identityTest = "Identity not tested";
            
            try
            {
                // Try to access Identity system without actual operations
                var canConnect = await _context.Database.CanConnectAsync();
                var userCount = await _context.Users.CountAsync();
                identityTest = $"Identity working - {userCount} users in database";
            }
            catch (Exception identityEx)
            {
                identityTest = $"Identity error: {identityEx.Message}";
            }
            
            return Ok(new { 
                message = "Swagger compatibility test",
                databaseConnection = await _context.Database.CanConnectAsync(),
                identitySystem = identityTest,
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            return Ok(new { 
                message = "Swagger test failed", 
                error = ex.Message,
                innerError = ex.InnerException?.Message,
                timestamp = DateTime.UtcNow
            });
        }
    }

    [HttpGet("migrate")]
    public async Task<IActionResult> RunMigrations()
    {
        try
        {
            // Check current state
            var pending = await _context.Database.GetPendingMigrationsAsync();
            var applied = await _context.Database.GetAppliedMigrationsAsync();
            
            return Ok(new { 
                message = "Migration status check",
                appliedMigrations = applied.Count(),
                appliedMigrationsList = applied.ToList(),
                pendingMigrations = pending.Count(),
                pendingMigrationsList = pending.ToList(),
                canConnect = await _context.Database.CanConnectAsync(),
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            return Ok(new { 
                message = "Migration check failed", 
                error = ex.Message,
                innerError = ex.InnerException?.Message,
                timestamp = DateTime.UtcNow
            });
        }
    }

        [HttpGet("fix-schema")]
        public async Task<IActionResult> FixDatabaseSchema()
        {
            try
            {
                // First, fix the Role column data type issue
                await _context.Database.ExecuteSqlRawAsync(@"
                    -- Drop the Role column if it exists as varchar
                    ALTER TABLE ""AspNetUsers"" DROP COLUMN IF EXISTS ""Role"";
                    
                    -- Add Role column as integer
                    ALTER TABLE ""AspNetUsers"" ADD COLUMN ""Role"" integer DEFAULT 1;
                ");
                
                // Add ALL other missing columns to AspNetUsers table
                await _context.Database.ExecuteSqlRawAsync(@"
                    ALTER TABLE ""AspNetUsers"" 
                    ADD COLUMN IF NOT EXISTS ""FirstName"" character varying(100),
                    ADD COLUMN IF NOT EXISTS ""LastName"" character varying(100),
                    ADD COLUMN IF NOT EXISTS ""ProfileImageUrl"" character varying(255),
                    ADD COLUMN IF NOT EXISTS ""DateJoined"" timestamp with time zone DEFAULT NOW(),
                    ADD COLUMN IF NOT EXISTS ""IsActive"" boolean DEFAULT true,
                    ADD COLUMN IF NOT EXISTS ""AverageScore"" decimal(5,2),
                    ADD COLUMN IF NOT EXISTS ""HandicapScore"" integer,
                    ADD COLUMN IF NOT EXISTS ""PreferredHand"" character varying(10),
                    ADD COLUMN IF NOT EXISTS ""BowlingStyle"" character varying(20),
                    ADD COLUMN IF NOT EXISTS ""CurrentRating"" integer DEFAULT 1200,
                    ADD COLUMN IF NOT EXISTS ""HighestRating"" integer DEFAULT 1200,
                    ADD COLUMN IF NOT EXISTS ""TotalMatches"" integer DEFAULT 0,
                    ADD COLUMN IF NOT EXISTS ""Wins"" integer DEFAULT 0,
                    ADD COLUMN IF NOT EXISTS ""Losses"" integer DEFAULT 0,
                    ADD COLUMN IF NOT EXISTS ""CurrentStreak"" integer DEFAULT 0,
                    ADD COLUMN IF NOT EXISTS ""LongestStreak"" integer DEFAULT 0,
                    ADD COLUMN IF NOT EXISTS ""BiggestUpset"" integer DEFAULT 0,
                    ADD COLUMN IF NOT EXISTS ""LastMatchDate"" timestamp with time zone,
                    ADD COLUMN IF NOT EXISTS ""ResetToken"" text,
                    ADD COLUMN IF NOT EXISTS ""ResetTokenExpiry"" timestamp with time zone;
                ");
                
                // Drop and recreate RefreshTokens table with complete schema
                await _context.Database.ExecuteSqlRawAsync(@"
                    DROP TABLE IF EXISTS ""RefreshTokens"";
                ");
                
                await _context.Database.ExecuteSqlRawAsync(@"
                    CREATE TABLE ""RefreshTokens"" (
                        ""Id"" SERIAL PRIMARY KEY,
                        ""UserId"" character varying(450) NOT NULL,
                        ""Token"" text NOT NULL,
                        ""Expires"" timestamp with time zone NOT NULL,
                        ""IsActive"" boolean NOT NULL DEFAULT true,
                        ""CreatedAt"" timestamp with time zone NOT NULL,
                        ""RevokedAt"" timestamp with time zone NULL,
                        ""ReplacedByToken"" text NULL,
                        ""ReasonRevoked"" text NULL,
                        FOREIGN KEY (""UserId"") REFERENCES ""AspNetUsers""(""Id"") ON DELETE CASCADE
                    );
                ");
                
                return Ok(new { 
                    message = "Database schema updated successfully - missing columns and tables added",
                    timestamp = DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                return Ok(new { 
                    message = "Schema update failed", 
                    error = ex.Message,
                    innerError = ex.InnerException?.Message,
                    timestamp = DateTime.UtcNow
                });
            }
        }

        [HttpGet("test-events")]
        public async Task<IActionResult> TestEventsEndpoint()
        {
            try
            {
                Console.WriteLine("🔧 DebugController: Testing events endpoint...");
                
                // Test if Events table exists
                var canConnect = await _context.Database.CanConnectAsync();
                Console.WriteLine($"🔧 DebugController: Can connect to database: {canConnect}");
                
                if (!canConnect)
                {
                    return Ok(new { 
                        message = "Cannot connect to database",
                        canConnect = false,
                        timestamp = DateTime.UtcNow
                    });
                }

                // Try to query Events table
                var eventCount = 0;
                try
                {
                    eventCount = await _context.Events.CountAsync();
                    Console.WriteLine($"🔧 DebugController: Events table exists, count: {eventCount}");
                }
                catch (Exception eventsEx)
                {
                    Console.WriteLine($"🔧 DebugController: Events table error: {eventsEx.Message}");
                    return Ok(new { 
                        message = "Events table error",
                        error = eventsEx.Message,
                        innerError = eventsEx.InnerException?.Message,
                        canConnect = true,
                        timestamp = DateTime.UtcNow
                    });
                }

                // Try to get events
                var events = await _context.Events
                    .OrderByDescending(e => e.CreatedAt)
                    .Take(5)
                    .ToListAsync();

                return Ok(new { 
                    message = "Events endpoint test successful",
                    canConnect = true,
                    eventCount = eventCount,
                    sampleEvents = events.Select(e => new { e.Id, e.Name, e.CreatedAt }),
                    timestamp = DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"🔧 DebugController: Events test failed: {ex.Message}");
                return Ok(new { 
                    message = "Events test failed", 
                    error = ex.Message,
                    innerError = ex.InnerException?.Message,
                    timestamp = DateTime.UtcNow
                });
            }
        }

        [HttpGet("create-events-table")]
        public async Task<IActionResult> CreateEventsTable()
        {
            try
            {
                Console.WriteLine("🔧 DebugController: Creating Events table manually...");
                
                // Create Events table manually with proper schema
                await _context.Database.ExecuteSqlRawAsync(@"
                    CREATE TABLE IF NOT EXISTS ""Events"" (
                        ""Id"" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                        ""Name"" character varying(255) NOT NULL,
                        ""Description"" text,
                        ""EventType"" integer NOT NULL DEFAULT 0,
                        ""Category"" character varying(50) DEFAULT 'unofficial',
                        ""Status"" integer NOT NULL DEFAULT 0,
                        ""Location"" character varying(255),
                        ""VenueAddress"" text,
                        ""ContactPhone"" character varying(20),
                        ""ContactEmail"" character varying(255),
                        ""StartDate"" timestamp with time zone NOT NULL,
                        ""EndDate"" timestamp with time zone NOT NULL,
                        ""StartTime"" interval,
                        ""RegistrationDeadline"" timestamp with time zone,
                        ""MaxPlayers"" integer DEFAULT 0,
                        ""EntryFee"" decimal(18,2) DEFAULT 0,
                        ""PrizePool"" decimal(18,2) DEFAULT 0,
                        ""TournamentFormat"" character varying(100),
                        ""CreatedBy"" text,
                        ""EventSeriesId"" uuid,
                        ""IsPublic"" boolean DEFAULT true,
                        ""CreatedAt"" timestamp with time zone DEFAULT NOW(),
                        ""UpdatedAt"" timestamp with time zone DEFAULT NOW()
                    );
                ");

                Console.WriteLine("🔧 DebugController: Events table created successfully");

                // Add some sample events
                await _context.Database.ExecuteSqlRawAsync(@"
                    INSERT INTO ""Events"" (""Name"", ""Description"", ""EventType"", ""Category"", ""Status"", ""Location"", ""StartDate"", ""EndDate"", ""MaxPlayers"", ""IsPublic"", ""CreatedAt"", ""UpdatedAt"")
                    VALUES 
                    ('Monday Night League', 'Weekly competitive bowling league', 1, 'official', 1, 'Arlington Lanes', NOW() + INTERVAL '1 day', NOW() + INTERVAL '8 days', 24, true, NOW(), NOW()),
                    ('Friday Night Fun', 'Casual Friday night bowling', 0, 'unofficial', 1, 'Sunset Bowling', NOW() + INTERVAL '3 days', NOW() + INTERVAL '3 days', 16, true, NOW(), NOW()),
                    ('Tournament Championship', 'Annual championship tournament', 2, 'official', 0, 'Grand Bowl Arena', NOW() + INTERVAL '14 days', NOW() + INTERVAL '16 days', 32, true, NOW(), NOW())
                    ON CONFLICT DO NOTHING;
                ");

                Console.WriteLine("🔧 DebugController: Sample events added");

                // Test the table
                var eventCount = await _context.Events.CountAsync();
                Console.WriteLine($"🔧 DebugController: Events table now has {eventCount} events");

                return Ok(new { 
                    message = "Events table created and populated successfully",
                    eventCount = eventCount,
                    timestamp = DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"🔧 DebugController: Failed to create Events table: {ex.Message}");
                return Ok(new { 
                    message = "Failed to create Events table", 
                    error = ex.Message,
                    innerError = ex.InnerException?.Message,
                    timestamp = DateTime.UtcNow
                });
            }
        }

    [HttpGet("ensure-created")]
    public async Task<IActionResult> EnsureDatabaseCreated()
    {
        try
        {
            // Ensure both database contexts have their schemas created
            var authCreated = await _authContext.Database.EnsureCreatedAsync();
            var mainCreated = await _context.Database.EnsureCreatedAsync();
            
            return Ok(new { 
                message = "Database schema creation completed",
                authDbCreated = authCreated,
                mainDbCreated = mainCreated,
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            return Ok(new { 
                message = "Database creation failed", 
                error = ex.Message,
                innerError = ex.InnerException?.Message,
                timestamp = DateTime.UtcNow
            });
        }
    }

    [HttpGet("force-migration")]
    public async Task<IActionResult> ForceMarkMigrationComplete()
    {
        try
        {
            // Since tables exist but migration isn't marked as applied,
            // let's manually mark the migration as completed
            var pendingMigrations = await _context.Database.GetPendingMigrationsAsync();
            
            if (pendingMigrations.Any())
            {
                // Create the __EFMigrationsHistory table and mark migration as applied
                await _context.Database.ExecuteSqlRawAsync(@"
                    CREATE TABLE IF NOT EXISTS ""__EFMigrationsHistory"" (
                        ""MigrationId"" character varying(150) NOT NULL,
                        ""ProductVersion"" character varying(32) NOT NULL,
                        CONSTRAINT ""PK___EFMigrationsHistory"" PRIMARY KEY (""MigrationId"")
                    );
                ");
                
                // Mark the InitialCreate migration as applied
                var migrationId = pendingMigrations.First();
                await _context.Database.ExecuteSqlRawAsync($@"
                    INSERT INTO ""__EFMigrationsHistory"" (""MigrationId"", ""ProductVersion"") 
                    VALUES ('{migrationId}', '9.0.7')
                    ON CONFLICT DO NOTHING;
                ");
                
                return Ok(new { 
                    message = "Migration marked as completed successfully",
                    markedMigration = migrationId,
                    timestamp = DateTime.UtcNow
                });
            }
            else
            {
                return Ok(new { 
                    message = "No pending migrations to mark",
                    timestamp = DateTime.UtcNow
                });
            }
        }
        catch (Exception ex)
        {
            return Ok(new { 
                message = "Force migration failed", 
                error = ex.Message,
                innerError = ex.InnerException?.Message,
                timestamp = DateTime.UtcNow
            });
        }
    }

    [HttpPost("test-login")]
    public async Task<IActionResult> TestLogin([FromBody] LoginTestDto dto)
    {
        try
        {
            // Simple login test without refresh token
            var user = await _authContext.Users
                .Where(u => u.Email == dto.Email)
                .Select(u => new {
                    u.Id,
                    u.Email,
                    u.UserName,
                    u.PasswordHash
                })
                .FirstOrDefaultAsync();

            if (user == null)
            {
                return Ok(new { success = false, message = "User not found" });
            }

            var passwordValid = BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash);

            return Ok(new {
                success = passwordValid,
                message = passwordValid ? "Password valid" : "Invalid password",
                userId = user.Id,
                email = user.Email
            });
        }
        catch (Exception ex)
        {
            return Ok(new {
                success = false,
                message = $"Test failed: {ex.Message}",
                innerError = ex.InnerException?.Message,
                stackTrace = ex.StackTrace
            });
        }
    }

    public class LoginTestDto
    {
        public string Email { get; set; }
        public string Password { get; set; }
    }

    [HttpGet("db")]
    public async Task<IActionResult> TestDatabase()
    {
        try
        {
            // Simple database test - check if we can connect
            var canConnect = await _context.Database.CanConnectAsync();
            
            // Try a different approach - attempt to access the database through DbContext
            string additionalTest = "Not tested";
            if (canConnect)
            {
                additionalTest = "CanConnect returned true - connection should work";
            }
            else
            {
                // Try to get more info about why it's failing
                try
                {
                    var connection = _context.Database.GetDbConnection();
                    await connection.OpenAsync();
                    await connection.CloseAsync();
                    additionalTest = "Manual connection open/close succeeded";
                }
                catch (Exception connEx)
                {
                    additionalTest = $"Manual connection failed: {connEx.Message}";
                }
            }
            
            return Ok(new {
                message = "Database test completed",
                canConnect = canConnect,
                additionalInfo = additionalTest,
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            return Ok(new { 
                message = "Database test failed", 
                error = ex.Message,
                innerError = ex.InnerException?.Message,
                stackTrace = ex.StackTrace?.Split('\n').Take(3).ToArray(),
                timestamp = DateTime.UtcNow
            });
        }
    }

    [HttpGet("update-user-role")]
    public async Task<IActionResult> UpdateUserRole()
    {
        try
        {
            // Update the user's role to Organizer (2) so they can create events
            await _context.Database.ExecuteSqlRawAsync(@"
                UPDATE ""AspNetUsers"" 
                SET ""Role"" = 2 
                WHERE ""Email"" = 'jayayers@gmail.com';
            ");
            
            return Ok(new { 
                message = "User role updated to Organizer - can now create events",
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            return Ok(new { 
                message = "Role update failed", 
                error = ex.Message,
                innerError = ex.InnerException?.Message,
                timestamp = DateTime.UtcNow
            });
        }
    }

    [HttpGet("debug-events")]
    public async Task<IActionResult> DebugEvents()
    {
        try
        {
            // Get all events from the database
            var events = await _context.Database.SqlQueryRaw<dynamic>(@"
                SELECT 
                    ""Id"",
                    ""Name"",
                    ""Description"",
                    ""EventType"",
                    ""Category"",
                    ""Status"",
                    ""StartDate"",
                    ""EndDate"",
                    ""Location"",
                    ""MaxPlayers"",
                    ""IsPublic"",
                    ""CreatedAt"",
                    ""UpdatedAt""
                FROM ""Events""
                ORDER BY ""CreatedAt"" DESC
            ").ToListAsync();
            
            return Ok(new { 
                message = "Events debug info",
                totalEvents = events.Count,
                events = events,
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            return Ok(new { 
                message = "Events debug failed", 
                error = ex.Message,
                innerError = ex.InnerException?.Message,
                timestamp = DateTime.UtcNow
            });
        }
    }

    [HttpGet("clear-sync-queue")]
    public IActionResult ClearSyncQueue()
    {
        try
        {
            return Ok(new { 
                message = "Sync queue clear instructions",
                instructions = "Open browser console and run: localStorage.removeItem('quickEventSyncQueue')",
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            return Ok(new { 
                message = "Clear sync queue failed", 
                error = ex.Message,
                timestamp = DateTime.UtcNow
            });
        }
    }
}
