using System.Threading.Channels;
using Microsoft.EntityFrameworkCore;

namespace LeagueNiteAPI.Services;

public interface IBackgroundTaskService
{
    Task QueueBackgroundWorkItemAsync(Func<CancellationToken, Task> workItem);
    Task<Func<CancellationToken, Task>> DequeueAsync(CancellationToken cancellationToken);
}

public class BackgroundTaskService : IBackgroundTaskService
{
    private readonly Channel<Func<CancellationToken, Task>> _queue;

    public BackgroundTaskService()
    {
        var options = new BoundedChannelOptions(100)
        {
            FullMode = BoundedChannelFullMode.Wait,
            SingleReader = true,
            SingleWriter = false
        };

        _queue = Channel.CreateBounded<Func<CancellationToken, Task>>(options);
    }

    public async Task QueueBackgroundWorkItemAsync(Func<CancellationToken, Task> workItem)
    {
        if (workItem == null)
            throw new ArgumentNullException(nameof(workItem));

        await _queue.Writer.WriteAsync(workItem);
    }

    public async Task<Func<CancellationToken, Task>> DequeueAsync(CancellationToken cancellationToken)
    {
        return await _queue.Reader.ReadAsync(cancellationToken);
    }
}

public class QueuedHostedService : BackgroundService
{
    private readonly ILogger<QueuedHostedService> _logger;
    private readonly IBackgroundTaskService _taskQueue;

    public QueuedHostedService(
        IBackgroundTaskService taskQueue,
        ILogger<QueuedHostedService> logger)
    {
        _taskQueue = taskQueue;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Queued Hosted Service is running");

        await BackgroundProcessing(stoppingToken);
    }

    private async Task BackgroundProcessing(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                var workItem = await _taskQueue.DequeueAsync(stoppingToken);

                await workItem(stoppingToken);
            }
            catch (OperationCanceledException)
            {
                // Expected when cancellation token is triggered
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred executing background work item");
            }
        }
    }

    public override async Task StopAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Queued Hosted Service is stopping");

        await base.StopAsync(stoppingToken);
    }
}

// Async operations service for heavy tasks
public interface IAsyncOperationsService
{
    Task RecalculateUserStatisticsAsync(string userId);
    Task RecalculateLeagueStandingsAsync(int leagueId);
    Task ProcessBulkGameScoresAsync(int sessionId, List<object> gameScores);
    Task SendNotificationBatchAsync(List<string> userIds, string message, string type);
}

public class AsyncOperationsService : IAsyncOperationsService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly IBackgroundTaskService _backgroundTaskService;
    private readonly ILogger<AsyncOperationsService> _logger;

    public AsyncOperationsService(
        IServiceProvider serviceProvider,
        IBackgroundTaskService backgroundTaskService,
        ILogger<AsyncOperationsService> logger)
    {
        _serviceProvider = serviceProvider;
        _backgroundTaskService = backgroundTaskService;
        _logger = logger;
    }

    public async Task RecalculateUserStatisticsAsync(string userId)
    {
        await _backgroundTaskService.QueueBackgroundWorkItemAsync(async token =>
        {
            using var scope = _serviceProvider.CreateScope();
            var statisticsService = scope.ServiceProvider.GetRequiredService<IStatisticsService>();
            
            _logger.LogInformation("Recalculating statistics for user {UserId}", userId);
            
            try
            {
                await statisticsService.RecalculateStatisticsAsync(userId);
                _logger.LogInformation("Successfully recalculated statistics for user {UserId}", userId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to recalculate statistics for user {UserId}", userId);
            }
        });
    }

    public async Task RecalculateLeagueStandingsAsync(int leagueId)
    {
        await _backgroundTaskService.QueueBackgroundWorkItemAsync(async token =>
        {
            using var scope = _serviceProvider.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<LeagueNiteAPI.Data.LeagueNiteDbContext>();
            
            _logger.LogInformation("Recalculating standings for league {LeagueId}", leagueId);
            
            try
            {
                // Bulk recalculation logic here
                var standings = await context.LeagueStandings
                    .Where(ls => ls.LeagueId == leagueId)
                    .ToListAsync(token);

                // Recalculate positions, averages, etc.
                foreach (var standing in standings)
                {
                    // Calculation logic would go here
                    // Note: LeagueStanding model doesn't have UpdatedAt property
                    // Add logic to recalculate standings here
                }

                await context.SaveChangesAsync(token);
                _logger.LogInformation("Successfully recalculated standings for league {LeagueId}", leagueId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to recalculate standings for league {LeagueId}", leagueId);
            }
        });
    }

    public async Task ProcessBulkGameScoresAsync(int sessionId, List<object> gameScores)
    {
        await _backgroundTaskService.QueueBackgroundWorkItemAsync(async token =>
        {
            using var scope = _serviceProvider.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<LeagueNiteAPI.Data.LeagueNiteDbContext>();
            
            _logger.LogInformation("Processing bulk game scores for session {SessionId}", sessionId);
            
            try
            {
                // Batch processing logic
                const int batchSize = 50;
                var batches = gameScores.Chunk(batchSize);

                foreach (var batch in batches)
                {
                    // Process each batch
                    foreach (var gameScore in batch)
                    {
                        // Processing logic would go here
                    }

                    await context.SaveChangesAsync(token);
                    
                    // Small delay to prevent overwhelming the database
                    await Task.Delay(100, token);
                }

                _logger.LogInformation("Successfully processed {Count} game scores for session {SessionId}", 
                    gameScores.Count, sessionId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to process bulk game scores for session {SessionId}", sessionId);
            }
        });
    }

    public async Task SendNotificationBatchAsync(List<string> userIds, string message, string type)
    {
        await _backgroundTaskService.QueueBackgroundWorkItemAsync(async token =>
        {
            _logger.LogInformation("Sending notification batch to {Count} users", userIds.Count);
            
            try
            {
                // Batch notification logic
                const int batchSize = 100;
                var batches = userIds.Chunk(batchSize);

                foreach (var batch in batches)
                {
                    // Send notifications to batch
                    var tasks = batch.Select(userId => SendNotificationAsync(userId, message, type, token));
                    await Task.WhenAll(tasks);
                    
                    // Small delay between batches
                    await Task.Delay(200, token);
                }

                _logger.LogInformation("Successfully sent notifications to {Count} users", userIds.Count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send notification batch");
            }
        });
    }

    private async Task SendNotificationAsync(string userId, string message, string type, CancellationToken token)
    {
        // Notification sending logic would go here
        // This could integrate with SignalR, email service, push notifications, etc.
        await Task.Delay(50, token); // Simulate sending
    }
}