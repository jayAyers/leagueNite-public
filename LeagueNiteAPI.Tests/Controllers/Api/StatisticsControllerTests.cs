using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;
using LeagueNiteAPI.Controllers.Api;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.Data;

namespace LeagueNiteAPI.Tests.Controllers.Api
{
    public class StatisticsControllerTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly Mock<ILogger<StatisticsController>> _mockLogger;
        private readonly StatisticsController _controller;

        public StatisticsControllerTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _mockLogger = new Mock<ILogger<StatisticsController>>();
            _controller = new StatisticsController(_context, _mockLogger.Object);

            SeedTestData();
        }

        private void SeedTestData()
        {
            var games = new List<Game>
            {
                new Game
                {
                    Id = 1,
                    PlayerId = "player1",
                    Score = 180,
                    DatePlayed = DateTime.UtcNow.AddDays(-1),
                    LeagueId = 1
                },
                new Game
                {
                    Id = 2,
                    PlayerId = "player1",
                    Score = 220,
                    DatePlayed = DateTime.UtcNow.AddDays(-2),
                    LeagueId = 1
                },
                new Game
                {
                    Id = 3,
                    PlayerId = "player2",
                    Score = 150,
                    DatePlayed = DateTime.UtcNow.AddDays(-1),
                    LeagueId = 1
                }
            };

            _context.Games.AddRange(games);
            _context.SaveChanges();
        }

        [Fact]
        public async Task GetPlayerStats_ExistingPlayer_ReturnsStats()
        {
            // Act
            var result = await _controller.GetPlayerStats("player1");

            // Assert
            var actionResult = Assert.IsType<ActionResult<object>>(result);
            Assert.NotNull(actionResult.Value);
        }

        [Fact]
        public async Task GetPlayerStats_NonExistingPlayer_ReturnsNotFound()
        {
            // Act
            var result = await _controller.GetPlayerStats("nonexistent");

            // Assert
            Assert.IsType<NotFoundResult>(result.Result);
        }

        [Fact]
        public async Task GetLeaderboard_ReturnsTopPlayers()
        {
            // Act
            var result = await _controller.GetLeaderboard();

            // Assert
            var actionResult = Assert.IsType<ActionResult<IEnumerable<object>>>(result);
            var leaderboard = Assert.IsAssignableFrom<IEnumerable<object>>(actionResult.Value);
            Assert.NotEmpty(leaderboard);
        }

        [Fact]
        public async Task GetGameHistory_ExistingPlayer_ReturnsGames()
        {
            // Act
            var result = await _controller.GetGameHistory("player1", 1, 10);

            // Assert
            var actionResult = Assert.IsType<ActionResult<object>>(result);
            Assert.NotNull(actionResult.Value);
        }

        [Fact]
        public async Task GetSeasonStats_ValidSeason_ReturnsStats()
        {
            // Act
            var result = await _controller.GetSeasonStats(2024);

            // Assert
            var actionResult = Assert.IsType<ActionResult<object>>(result);
            Assert.NotNull(actionResult.Value);
        }

        [Fact]
        public async Task GetTrends_ExistingPlayer_ReturnsTrends()
        {
            // Act
            var result = await _controller.GetTrends("player1");

            // Assert
            var actionResult = Assert.IsType<ActionResult<object>>(result);
            Assert.NotNull(actionResult.Value);
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}