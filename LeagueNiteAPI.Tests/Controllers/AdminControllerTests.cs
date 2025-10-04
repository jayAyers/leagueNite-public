using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;
using LeagueNiteAPI.Controllers;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.ViewModels;

namespace LeagueNiteAPI.Tests.Controllers
{
    public class AdminControllerTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly Mock<ILogger<AdminController>> _mockLogger;
        private readonly AdminController _controller;

        public AdminControllerTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _mockLogger = new Mock<ILogger<AdminController>>();
            _controller = new AdminController(_context, _mockLogger.Object);
        }

        [Fact]
        public void Index_ReturnsViewResult()
        {
            // Act
            var result = _controller.Index();

            // Assert
            Assert.IsType<ViewResult>(result);
        }

        [Fact]
        public void Testing_ReturnsViewResult()
        {
            // Act
            var result = _controller.Testing();

            // Assert
            Assert.IsType<ViewResult>(result);
        }

        [Fact]
        public void Compliance_ReturnsViewResult()
        {
            // Act
            var result = _controller.Compliance();

            // Assert
            Assert.IsType<ViewResult>(result);
        }

        [Fact]
        public async Task RunSystemTests_ReturnsJsonResult()
        {
            // Act
            var result = await _controller.RunSystemTests();

            // Assert
            var jsonResult = Assert.IsType<JsonResult>(result);
            Assert.NotNull(jsonResult.Value);
        }

        [Fact]
        public async Task TestDatabaseConnectivity_ReturnsTestResult()
        {
            // Act
            var result = await _controller.TestDatabaseConnectivity();

            // Assert
            Assert.IsType<TestResult>(result);
            Assert.Equal("Database Connectivity", result.TestName);
        }

        [Fact]
        public async Task TestApiEndpoints_ReturnsTestResult()
        {
            // Act
            var result = await _controller.TestApiEndpoints();

            // Assert
            Assert.IsType<TestResult>(result);
            Assert.Equal("API Endpoints", result.TestName);
        }

        [Fact]
        public async Task TestAuthentication_ReturnsTestResult()
        {
            // Act
            var result = await _controller.TestAuthentication();

            // Assert
            Assert.IsType<TestResult>(result);
            Assert.Equal("Authentication System", result.TestName);
        }

        [Fact]
        public async Task TestSignalR_ReturnsTestResult()
        {
            // Act
            var result = await _controller.TestSignalR();

            // Assert
            Assert.IsType<TestResult>(result);
            Assert.Equal("SignalR Hubs", result.TestName);
        }

        [Fact]
        public async Task TestPerformance_ReturnsTestResult()
        {
            // Act
            var result = await _controller.TestPerformance();

            // Assert
            Assert.IsType<TestResult>(result);
            Assert.Equal("Performance Metrics", result.TestName);
        }

        [Fact]
        public async Task TestSecurity_ReturnsTestResult()
        {
            // Act
            var result = await _controller.TestSecurity();

            // Assert
            Assert.IsType<TestResult>(result);
            Assert.Equal("Security Scan", result.TestName);
        }

        [Fact]
        public async Task ValidateUSBCCompliance_ReturnsJsonResult()
        {
            // Act
            var result = await _controller.ValidateUSBCCompliance();

            // Assert
            var jsonResult = Assert.IsType<JsonResult>(result);
            Assert.NotNull(jsonResult.Value);
        }

        [Fact]
        public async Task GenerateComplianceReport_ReturnsJsonResult()
        {
            // Act
            var result = await _controller.GenerateComplianceReport();

            // Assert
            var jsonResult = Assert.IsType<JsonResult>(result);
            Assert.NotNull(jsonResult.Value);
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}