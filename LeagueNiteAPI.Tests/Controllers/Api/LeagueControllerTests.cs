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
    public class LeagueControllerTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly Mock<ILogger<LeagueController>> _mockLogger;
        private readonly LeagueController _controller;

        public LeagueControllerTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _mockLogger = new Mock<ILogger<LeagueController>>();
            _controller = new LeagueController(_context, _mockLogger.Object);

            SeedTestData();
        }

        private void SeedTestData()
        {
            var leagues = new List<League>
            {
                new League
                {
                    Id = 1,
                    Name = "Test League 1",
                    StartDate = DateTime.UtcNow.AddDays(-30),
                    EndDate = DateTime.UtcNow.AddDays(30),
                    IsActive = true,
                    Description = "Test League Description 1"
                },
                new League
                {
                    Id = 2,
                    Name = "Test League 2",
                    StartDate = DateTime.UtcNow.AddDays(-60),
                    EndDate = DateTime.UtcNow.AddDays(-30),
                    IsActive = false,
                    Description = "Test League Description 2"
                }
            };

            _context.Leagues.AddRange(leagues);
            _context.SaveChanges();
        }

        [Fact]
        public async Task GetLeagues_ReturnsAllLeagues()
        {
            // Act
            var result = await _controller.GetLeagues();

            // Assert
            var actionResult = Assert.IsType<ActionResult<IEnumerable<League>>>(result);
            var leagues = Assert.IsAssignableFrom<IEnumerable<League>>(actionResult.Value);
            Assert.Equal(2, leagues.Count());
        }

        [Fact]
        public async Task GetActiveLeagues_ReturnsOnlyActiveLeagues()
        {
            // Act
            var result = await _controller.GetActiveLeagues();

            // Assert
            var actionResult = Assert.IsType<ActionResult<IEnumerable<League>>>(result);
            var leagues = Assert.IsAssignableFrom<IEnumerable<League>>(actionResult.Value);
            Assert.Single(leagues);
            Assert.True(leagues.First().IsActive);
        }

        [Fact]
        public async Task GetLeague_ExistingId_ReturnsLeague()
        {
            // Act
            var result = await _controller.GetLeague(1);

            // Assert
            var actionResult = Assert.IsType<ActionResult<League>>(result);
            var league = Assert.IsType<League>(actionResult.Value);
            Assert.Equal("Test League 1", league.Name);
        }

        [Fact]
        public async Task GetLeague_NonExistingId_ReturnsNotFound()
        {
            // Act
            var result = await _controller.GetLeague(999);

            // Assert
            Assert.IsType<NotFoundResult>(result.Result);
        }

        [Fact]
        public async Task CreateLeague_ValidLeague_ReturnsCreatedAtAction()
        {
            // Arrange
            var newLeague = new League
            {
                Name = "New League",
                StartDate = DateTime.UtcNow,
                EndDate = DateTime.UtcNow.AddDays(60),
                IsActive = true,
                Description = "New League Description"
            };

            // Act
            var result = await _controller.CreateLeague(newLeague);

            // Assert
            var actionResult = Assert.IsType<CreatedAtActionResult>(result.Result);
            var league = Assert.IsType<League>(actionResult.Value);
            Assert.Equal("New League", league.Name);
            Assert.True(league.Id > 0);
        }

        [Fact]
        public async Task UpdateLeague_ExistingLeague_ReturnsNoContent()
        {
            // Arrange
            var leagueToUpdate = await _context.Leagues.FindAsync(1);
            leagueToUpdate.Name = "Updated League Name";

            // Act
            var result = await _controller.UpdateLeague(1, leagueToUpdate);

            // Assert
            Assert.IsType<NoContentResult>(result);

            // Verify the update
            var updatedLeague = await _context.Leagues.FindAsync(1);
            Assert.Equal("Updated League Name", updatedLeague.Name);
        }

        [Fact]
        public async Task UpdateLeague_MismatchedId_ReturnsBadRequest()
        {
            // Arrange
            var league = new League { Id = 2, Name = "Test" };

            // Act
            var result = await _controller.UpdateLeague(1, league);

            // Assert
            Assert.IsType<BadRequestResult>(result);
        }

        [Fact]
        public async Task DeleteLeague_ExistingLeague_ReturnsNoContent()
        {
            // Act
            var result = await _controller.DeleteLeague(2);

            // Assert
            Assert.IsType<NoContentResult>(result);

            // Verify deletion
            var deletedLeague = await _context.Leagues.FindAsync(2);
            Assert.Null(deletedLeague);
        }

        [Fact]
        public async Task DeleteLeague_NonExistingLeague_ReturnsNotFound()
        {
            // Act
            var result = await _controller.DeleteLeague(999);

            // Assert
            Assert.IsType<NotFoundResult>(result);
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}