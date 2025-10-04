using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.Helpers;
using System.Linq.Expressions;

namespace LeagueNiteAPI.Services;

public abstract class OptimizedServiceBase
{
    protected readonly LeagueNiteDbContext _context;
    protected readonly ILogger _logger;

    protected OptimizedServiceBase(LeagueNiteDbContext context, ILogger logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Gets a tracked context for write operations
    /// </summary>
    protected LeagueNiteDbContext GetTrackedContext()
    {
        _context.ChangeTracker.QueryTrackingBehavior = QueryTrackingBehavior.TrackAll;
        return _context;
    }

    /// <summary>
    /// Gets a no-tracking context for read-only operations
    /// </summary>
    protected LeagueNiteDbContext GetReadOnlyContext()
    {
        _context.ChangeTracker.QueryTrackingBehavior = QueryTrackingBehavior.NoTracking;
        return _context;
    }

    /// <summary>
    /// Creates paginated result with performance optimizations
    /// </summary>
    protected async Task<PaginatedResult<T>> CreatePaginatedResultAsync<T>(
        IQueryable<T> query,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        return await PaginationHelper.CreatePaginatedResultAsync(query, page, pageSize, cancellationToken);
    }

    /// <summary>
    /// Executes a bulk update operation
    /// </summary>
    protected async Task<int> BulkUpdateAsync<T>(
        IQueryable<T> query,
        Expression<Func<Microsoft.EntityFrameworkCore.Query.SetPropertyCalls<T>, Microsoft.EntityFrameworkCore.Query.SetPropertyCalls<T>>> updateExpression,
        CancellationToken cancellationToken = default) where T : class
    {
        return await query.ExecuteUpdateAsync(updateExpression, cancellationToken);
    }

    /// <summary>
    /// Executes a bulk delete operation
    /// </summary>
    protected async Task<int> BulkDeleteAsync<T>(
        IQueryable<T> query,
        CancellationToken cancellationToken = default) where T : class
    {
        return await query.ExecuteDeleteAsync(cancellationToken);
    }

    /// <summary>
    /// Loads related data efficiently
    /// </summary>
    protected async Task LoadRelatedDataAsync<T, TProperty>(
        T entity,
        Expression<Func<T, IEnumerable<TProperty>>> navigationProperty,
        CancellationToken cancellationToken = default) 
        where T : class 
        where TProperty : class
    {
        await _context.Entry(entity)
            .Collection(navigationProperty)
            .LoadAsync(cancellationToken);
    }

    /// <summary>
    /// Optimized exists check without loading entity
    /// </summary>
    protected async Task<bool> ExistsAsync<T>(
        Expression<Func<T, bool>> predicate,
        CancellationToken cancellationToken = default) where T : class
    {
        return await _context.Set<T>().AnyAsync(predicate, cancellationToken);
    }

    /// <summary>
    /// Gets single entity with minimal data
    /// </summary>
    protected async Task<TResult?> GetSingleAsync<T, TResult>(
        Expression<Func<T, bool>> predicate,
        Expression<Func<T, TResult>> selector,
        CancellationToken cancellationToken = default) where T : class
    {
        return await _context.Set<T>()
            .Where(predicate)
            .Select(selector)
            .FirstOrDefaultAsync(cancellationToken);
    }

    /// <summary>
    /// Batches database operations for better performance
    /// </summary>
    protected async Task<int> SaveChangesWithBatchingAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            return await _context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException ex)
        {
            _logger.LogWarning("Concurrency conflict detected: {Message}", ex.Message);
            throw;
        }
        catch (DbUpdateException ex)
        {
            _logger.LogError(ex, "Database update error occurred");
            throw;
        }
    }

    /// <summary>
    /// Executes operation with explicit transaction
    /// </summary>
    protected async Task<T> ExecuteInTransactionAsync<T>(
        Func<Task<T>> operation,
        CancellationToken cancellationToken = default)
    {
        using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var result = await operation();
            await transaction.CommitAsync(cancellationToken);
            return result;
        }
        catch
        {
            await transaction.RollbackAsync(cancellationToken);
            throw;
        }
    }

    /// <summary>
    /// Clears change tracker to prevent memory leaks
    /// </summary>
    protected void ClearChangeTracker()
    {
        _context.ChangeTracker.Clear();
    }
}