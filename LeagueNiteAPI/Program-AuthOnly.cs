using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.EntityFrameworkCore;
using System.Text;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Services;
using LeagueNiteAPI.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using LeagueNiteAPI.Models;

var builder = WebApplication.CreateBuilder(args);

// Configuration validation
var jwtKey = builder.Configuration["Jwt:Key"];
if (string.IsNullOrEmpty(jwtKey) || jwtKey.Length < 32)
{
    throw new InvalidOperationException("JWT Key not configured properly");
}

var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

Console.WriteLine("🔧 LeagueNite API Starting (AUTH ONLY MODE)...");
Console.WriteLine($"🔧 Environment: {builder.Environment.EnvironmentName}");

// Add Database Context
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
Console.WriteLine($"🔧 Database Connection: {connectionString?.Split(';')[0]}");

builder.Services.AddDbContext<AuthDbContext>(options =>
    options.UseNpgsql(connectionString));

// Add Identity
builder.Services.AddIdentity<ApplicationUser, IdentityRole>()
    .AddEntityFrameworkStores<AuthDbContext>()
    .AddDefaultTokenProviders();

// Add services
builder.Services.AddControllers();
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IAuthService, AuthService>();

// Add Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
                "http://localhost:8080",  // Lovable app
                "http://127.0.0.1:8080",
                "http://localhost:8081", 
                "http://127.0.0.1:8081",
                "http://localhost:5502",  // Live Server
                "http://127.0.0.1:5502",
                "http://localhost:5500",
                "http://127.0.0.1:5500"
            )
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

// JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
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
    });

builder.Services.AddAuthorization();

var app = builder.Build();

// Apply migrations and create database if needed
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<AuthDbContext>();
    
    try
    {
        Console.WriteLine("🔧 Ensuring database exists...");
        dbContext.Database.EnsureCreated();
        Console.WriteLine("✅ Database ready!");
        Console.WriteLine("ℹ️ No seed data - users will register through the API");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"❌ Database error: {ex.Message}");
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseRouting();
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

Console.WriteLine("🚀 LeagueNite API (AUTH ONLY) is running!");
Console.WriteLine("🚀 Listening on: http://localhost:52760");
Console.WriteLine("🚀 Auth endpoints:");
Console.WriteLine("   - Register: POST http://localhost:52760/api/auth/register");
Console.WriteLine("   - Login: POST http://localhost:52760/api/auth/login");

app.Run();