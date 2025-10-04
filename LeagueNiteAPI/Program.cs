using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.EntityFrameworkCore;
using System.Text;
using System.Linq;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Services;
using LeagueNiteAPI.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using LeagueNiteAPI.Models;
using Microsoft.AspNetCore.SignalR;
using LeagueNiteAPI.Hubs;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Http;

var builder = WebApplication.CreateBuilder(args);

// Configure Kestrel for Azure App Service
if (builder.Environment.EnvironmentName == "Staging" || builder.Environment.EnvironmentName == "Production")
{
    // Azure App Service on Windows uses HTTP.sys and expects the app to listen on the port it provides
    var port = Environment.GetEnvironmentVariable("ASPNETCORE_PORT") ??
               Environment.GetEnvironmentVariable("PORT") ??
               "8080";

    // Use * to bind to all interfaces, which works with Azure's HTTP.sys
    builder.WebHost.UseUrls($"http://*:{port}");
    Console.WriteLine($"🔧 Configured for Azure App Service on port: {port}");
}

// Configuration validation - CRITICAL for production reliability
var jwtKey = builder.Configuration["Jwt:Key"];
if (string.IsNullOrEmpty(jwtKey) || jwtKey.Length < 32)
{
    throw new InvalidOperationException(
        "JWT Key is not configured or is not secure. " +
        "Please set a strong key (at least 32 characters) in user secrets or environment variables. " +
        "For development, check appsettings.Development.json. " +
        "For production, use environment variables or Azure Key Vault."
    );
}

var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];
if (string.IsNullOrEmpty(jwtIssuer) || string.IsNullOrEmpty(jwtAudience))
{
    throw new InvalidOperationException(
        "JWT Issuer and Audience must be configured. " +
        "Check appsettings.Development.json or environment variables."
    );
}

Console.WriteLine("🔧 LeagueNite API Starting...");
Console.WriteLine($"🔧 Environment: {builder.Environment.EnvironmentName}");
Console.WriteLine($"🔧 JWT Issuer: {jwtIssuer}");
Console.WriteLine($"🔧 JWT Audience: {jwtAudience}");
Console.WriteLine($"🔧 JWT Key Length: {jwtKey.Length} characters");

// Add Database Context
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
Console.WriteLine($"🔧 Database Connection: {connectionString?.Split(';')[0]}"); // Log host only for security

// Determine database provider based on connection string
var useSqlite = connectionString?.Contains("Data Source") == true || 
                builder.Configuration["Database:Provider"] == "SQLite";

if (useSqlite)
{
    Console.WriteLine("🔧 Using SQLite database provider");
    builder.Services.AddDbContext<AuthDbContext>(options =>
        options.UseSqlite(connectionString));
    builder.Services.AddDbContext<LeagueNiteDbContext>(options =>
        options.UseSqlite(connectionString));
}
else
{
    Console.WriteLine("🔧 Using PostgreSQL database provider");
    builder.Services.AddDbContext<AuthDbContext>(options =>
        options.UseNpgsql(connectionString));
    builder.Services.AddDbContext<LeagueNiteDbContext>(options =>
        options.UseNpgsql(connectionString));
}

// Authorization services
builder.Services.AddScoped<LeagueNiteAPI.Services.IAuthorizationService, LeagueNiteAPI.Services.AuthorizationService>();
Console.WriteLine("🔧 Database contexts and authorization services registered");

// Add Identity
builder.Services.AddIdentity<ApplicationUser, IdentityRole>()
    .AddEntityFrameworkStores<AuthDbContext>()
    .AddDefaultTokenProviders();
Console.WriteLine("🔧 Identity services registered");

// Add services to the container
builder.Services.AddControllers();
Console.WriteLine("🔧 Controllers registered");

// Add Swagger/OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "LeagueNite API",
        Version = "v1",
        Description = "API for LeagueNite application"
    });
    
    // Add JWT Authentication to Swagger
    c.AddSecurityDefinition("Bearer", new Microsoft.OpenApi.Models.OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Bearer {token}\"",
        Name = "Authorization",
        In = Microsoft.OpenApi.Models.ParameterLocation.Header,
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    
    c.AddSecurityRequirement(new Microsoft.OpenApi.Models.OpenApiSecurityRequirement
    {
        {
            new Microsoft.OpenApi.Models.OpenApiSecurityScheme
            {
                Reference = new Microsoft.OpenApi.Models.OpenApiReference
                {
                    Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
    
    // Include XML comments if available
    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath))
    {
        c.IncludeXmlComments(xmlPath);
    }
});
Console.WriteLine("🔧 Swagger/OpenAPI configured");

// Register application services
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<ISessionService, SessionService>();
builder.Services.AddScoped<IStatisticsService, StatisticsService>();
builder.Services.AddScoped<UserSyncService>();
builder.Services.AddHttpClient<UserSyncService>();
builder.Services.AddScoped<UserSyncNotificationService>();
builder.Services.AddHttpClient<UserSyncNotificationService>();

// News Feed Services
builder.Services.AddDistributedMemoryCache(); // Use in-memory distributed cache
builder.Services.AddScoped<LeagueNiteAPI.Services.Interfaces.IRssReaderService, LeagueNiteAPI.Services.RssReaderService>();
builder.Services.AddScoped<LeagueNiteAPI.Services.Interfaces.IFeedService, LeagueNiteAPI.Services.FeedService>();
builder.Services.AddHttpClient<LeagueNiteAPI.Services.RssReaderService>();

Console.WriteLine("🔧 Application services registered");

// CORS - Allow frontend (read from configuration)
var allowedOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? new string[0];
var defaultOrigins = new string[]
{
    "http://localhost:3000",
    "http://127.0.0.1:3000", 
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8081",
    "http://127.0.0.1:8081"
};

var allOrigins = allowedOrigins.Concat(defaultOrigins).ToArray();
Console.WriteLine($"🔧 Allowed CORS origins: {string.Join(", ", allOrigins)}");

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(allOrigins)
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });
});
Console.WriteLine("🔧 CORS configured");

// Authentication
builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ClockSkew = TimeSpan.Zero
        };
        // Allow SignalR to receive token via query string during WebSocket handshake
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
                {
                    context.Token = accessToken;
                }
                return Task.CompletedTask;
            }
        };
    });

// Prevent cookie auth from redirecting API/hub requests to /Account/Login
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Events.OnRedirectToLogin = context =>
    {
        if (context.Request.Path.StartsWithSegments("/api") || context.Request.Path.StartsWithSegments("/hubs"))
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        }
        context.Response.Redirect(context.RedirectUri);
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = context =>
    {
        if (context.Request.Path.StartsWithSegments("/api") || context.Request.Path.StartsWithSegments("/hubs"))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        }
        context.Response.Redirect(context.RedirectUri);
        return Task.CompletedTask;
    };
});

builder.Services.AddAuthorization();
Console.WriteLine("🔧 JWT Authentication configured");

// Health Checks
builder.Services.AddHealthChecks()
    .AddCheck("self", () => Microsoft.Extensions.Diagnostics.HealthChecks.HealthCheckResult.Healthy(), tags: new[] { "live" })
    .AddNpgSql(connectionString!, tags: new[] { "ready", "db" });

// SignalR
builder.Services.AddSignalR();

Console.WriteLine("🔧 Health checks configured");

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment() || app.Environment.IsStaging())
{
    app.UseDeveloperExceptionPage();
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "LeagueNite API V1");
        c.RoutePrefix = "swagger"; // Swagger UI will be available at /swagger
    });
    Console.WriteLine($"🔧 {app.Environment.EnvironmentName} mode enabled - Swagger available at /swagger");
}

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
app.UseRouting();
app.UseStaticFiles();

app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();

// Conventional routing for MVC views and attribute-routed APIs
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");
app.MapControllers();
app.MapHealthChecks("/health/live", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("live")
});

app.MapHealthChecks("/health/ready", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("ready")
});

// Map SignalR hubs (minimal)
app.MapHub<VoiceHub>("/hubs/voice");
app.MapHub<EventHub>("/hubs/events");

// Ensure database is created and migrated
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<LeagueNiteDbContext>();
    try
    {
        context.Database.EnsureCreated();
        Console.WriteLine("🔧 Database tables created successfully");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"🔧 Database creation failed: {ex.Message}");
    }
}

Console.WriteLine("🚀 LeagueNite API is starting...");
Console.WriteLine($"🚀 Current Environment: {app.Environment.EnvironmentName}");

if (app.Environment.IsDevelopment())
{
    Console.WriteLine("🚀 Listening on: https://localhost:7003 and http://localhost:7004");
    Console.WriteLine("🚀 Health checks: http://localhost:7004/health/live");
    Console.WriteLine("🚀 Auth endpoints:");
    Console.WriteLine("   - Register: POST http://localhost:7004/api/auth/register");
    Console.WriteLine("   - Login: POST http://localhost:7004/api/auth/login");
    Console.WriteLine("   - Current User: GET http://localhost:7004/api/auth/me (requires auth)");
}
else
{
    var actualPort = Environment.GetEnvironmentVariable("ASPNETCORE_PORT") ??
                     Environment.GetEnvironmentVariable("PORT") ??
                     "8080";
    Console.WriteLine($"🚀 Listening on: http://*:{actualPort}");
    Console.WriteLine($"🚀 Health checks: http://localhost:{actualPort}/health/live");
    Console.WriteLine("🚀 Auth endpoints:");
    Console.WriteLine($"   - Register: POST /api/auth/register");
    Console.WriteLine($"   - Login: POST /api/auth/login");
    Console.WriteLine($"   - Current User: GET /api/auth/me (requires auth)");
}

Console.WriteLine("🚀 Event endpoints:");
Console.WriteLine("   - Events: GET /api/events");
Console.WriteLine("   - EventSeries: GET /api/eventseries");
Console.WriteLine("   - Participants: GET /api/participants");

app.Run();