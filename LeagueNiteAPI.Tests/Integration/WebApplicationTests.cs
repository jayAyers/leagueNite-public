using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using System.Net;
using System.Text;
using System.Text.Json;
using Xunit;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.Tests.Integration
{
    public class WebApplicationTests : IClassFixture<WebApplicationFactory<Program>>
    {
        private readonly WebApplicationFactory<Program> _factory;
        private readonly HttpClient _client;

        public WebApplicationTests(WebApplicationFactory<Program> factory)
        {
            _factory = factory.WithWebHostBuilder(builder =>
            {
                builder.ConfigureServices(services =>
                {
                    // Remove existing DbContext registration
                    var descriptor = services.SingleOrDefault(
                        d => d.ServiceType == typeof(DbContextOptions<ApplicationDbContext>));
                    
                    if (descriptor != null)
                    {
                        services.Remove(descriptor);
                    }

                    // Add in-memory database
                    services.AddDbContext<ApplicationDbContext>(options =>
                    {
                        options.UseInMemoryDatabase("TestDatabase");
                    });

                    // Build service provider
                    var serviceProvider = services.BuildServiceProvider();

                    // Create scope and seed database
                    using var scope = serviceProvider.CreateScope();
                    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                    SeedTestData(context);
                });
            });

            _client = _factory.CreateClient();
        }

        private static void SeedTestData(ApplicationDbContext context)
        {
            context.Database.EnsureCreated();

            // Clear existing data
            context.Leagues.RemoveRange(context.Leagues);
            context.Games.RemoveRange(context.Games);
            context.SaveChanges();

            // Add test data
            var leagues = new List<League>
            {
                new League
                {
                    Id = 1,
                    Name = "Test League",
                    StartDate = DateTime.UtcNow.AddDays(-30),
                    EndDate = DateTime.UtcNow.AddDays(30),
                    IsActive = true,
                    Description = "Integration Test League"
                }
            };

            context.Leagues.AddRange(leagues);
            context.SaveChanges();
        }

        [Theory]
        [InlineData("/")]
        [InlineData("/Home")]
        [InlineData("/Home/Index")]
        [InlineData("/Sessions")]
        [InlineData("/Shop")]
        [InlineData("/Live/Watch")]
        public async Task Get_EndpointsReturnSuccessAndCorrectContentType(string url)
        {
            // Act
            var response = await _client.GetAsync(url);

            // Assert
            response.EnsureSuccessStatusCode();
            Assert.Equal("text/html; charset=utf-8", response.Content.Headers.ContentType?.ToString());
        }

        [Fact]
        public async Task GetApi_Leagues_ReturnsSuccessAndJson()
        {
            // Act
            var response = await _client.GetAsync("/api/League");

            // Assert
            response.EnsureSuccessStatusCode();
            Assert.Equal("application/json; charset=utf-8", response.Content.Headers.ContentType?.ToString());

            var content = await response.Content.ReadAsStringAsync();
            var leagues = JsonSerializer.Deserialize<League[]>(content, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            Assert.NotNull(leagues);
            Assert.Single(leagues);
        }

        [Fact]
        public async Task PostApi_League_CreatesNewLeague()
        {
            // Arrange
            var newLeague = new
            {
                Name = "Integration Test League",
                StartDate = DateTime.UtcNow,
                EndDate = DateTime.UtcNow.AddDays(60),
                IsActive = true,
                Description = "Created via integration test"
            };

            var json = JsonSerializer.Serialize(newLeague);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // Act
            var response = await _client.PostAsync("/api/League", content);

            // Assert
            Assert.Equal(HttpStatusCode.Created, response.StatusCode);

            var responseContent = await response.Content.ReadAsStringAsync();
            var createdLeague = JsonSerializer.Deserialize<League>(responseContent, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            Assert.NotNull(createdLeague);
            Assert.Equal("Integration Test League", createdLeague.Name);
        }

        [Fact]
        public async Task GetApi_Statistics_ReturnsSuccessAndJson()
        {
            // Act
            var response = await _client.GetAsync("/api/Statistics/leaderboard");

            // Assert
            response.EnsureSuccessStatusCode();
            Assert.Equal("application/json; charset=utf-8", response.Content.Headers.ContentType?.ToString());
        }

        [Fact]
        public async Task Get_Admin_RequiresAuthentication()
        {
            // Act
            var response = await _client.GetAsync("/Admin");

            // Assert
            // Should redirect to login or return unauthorized
            Assert.True(response.StatusCode == HttpStatusCode.Redirect || 
                       response.StatusCode == HttpStatusCode.Unauthorized);
        }

        [Fact]
        public async Task Get_AuthPages_ReturnSuccess()
        {
            // Arrange & Act
            var loginResponse = await _client.GetAsync("/Auth/Login");
            var registerResponse = await _client.GetAsync("/Auth/Register");

            // Assert
            loginResponse.EnsureSuccessStatusCode();
            registerResponse.EnsureSuccessStatusCode();
        }

        [Fact]
        public async Task HealthCheck_ReturnsHealthy()
        {
            // Act
            var response = await _client.GetAsync("/health");

            // Assert
            if (response.StatusCode != HttpStatusCode.NotFound) // Only test if health endpoint exists
            {
                response.EnsureSuccessStatusCode();
            }
        }
    }
}