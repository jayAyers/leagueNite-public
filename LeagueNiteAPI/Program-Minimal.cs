using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.EntityFrameworkCore;
using System.Text;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Services;
using LeagueNiteAPI.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using LeagueNiteAPI.Models;
using AutoMapper;
using FluentValidation;
using FluentValidation.AspNetCore;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

// Configuration validation
var jwtKey = builder.Configuration["Jwt:Key"];
if (string.IsNullOrEmpty(jwtKey) || jwtKey.Length < 32)
{
    throw new InvalidOperationException("JWT Key not configured properly");
}

var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

Console.WriteLine("LeagueNite API Starting (MINIMAL MODE)...");
Console.WriteLine($"Environment: {builder.Environment.EnvironmentName}");

// Add Database Contexts
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
Console.WriteLine($"Database Connection: {connectionString?.Split(';')[0]}");

builder.Services.AddDbContext<LeagueNiteDbContext>(options =>
    options.UseSqlServer(connectionString));

builder.Services.AddDbContext<AuthDbContext>(options =>
    options.UseSqlServer(connectionString));

// Add Identity
builder.Services.AddIdentity<ApplicationUser, IdentityRole>()
    .AddEntityFrameworkStores<AuthDbContext>()
    .AddDefaultTokenProviders();

// Add services
builder.Services.AddControllers();
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IEmailService, EmailService>();

// Add Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
                "http://localhost:8080",
                "http://127.0.0.1:8080",
                "http://localhost:8081",
                "http://127.0.0.1:8081",
                "http://localhost:5502",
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

// Add health checks
builder.Services.AddHealthChecks();

var app = builder.Build();

// Database initialization skipped - use migrations manually
Console.WriteLine("Database initialization skipped for cleaner startup");
Console.WriteLine("To initialize databases:");
Console.WriteLine("  Auth DB: dotnet ef database update --context AuthDbContext");
Console.WriteLine("  Main DB: dotnet ef database update --context LeagueNiteDbContext");

// Configure middleware
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    Console.WriteLine("Swagger UI available at /swagger");
}

app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();

// Map controllers
app.MapControllers();
app.MapHealthChecks("/health");

// Start the app
var urls = builder.Configuration["Urls"] ?? "http://localhost:5000";
Console.WriteLine($"Starting server on {urls}");
app.Run();