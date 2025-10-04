using Microsoft.EntityFrameworkCore;

namespace LeagueNiteAPI.Helpers;

public static class PaginationHelper
{
    public const int DefaultPageSize = 20;
    public const int MaxPageSize = 100;

    public static PaginationRequest ValidatePagination(int page, int pageSize)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = DefaultPageSize;
        if (pageSize > MaxPageSize) pageSize = MaxPageSize;

        return new PaginationRequest { Page = page, PageSize = pageSize };
    }

    public static async Task<PaginatedResult<T>> CreatePaginatedResultAsync<T>(
        IQueryable<T> query, 
        int page, 
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        var pagination = ValidatePagination(page, pageSize);
        
        var totalCount = await query.CountAsync(cancellationToken);
        var totalPages = (int)Math.Ceiling((double)totalCount / pagination.PageSize);
        
        var items = await query
            .Skip((pagination.Page - 1) * pagination.PageSize)
            .Take(pagination.PageSize)
            .ToListAsync(cancellationToken);

        return new PaginatedResult<T>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize,
            TotalPages = totalPages,
            HasNextPage = pagination.Page < totalPages,
            HasPreviousPage = pagination.Page > 1
        };
    }

    public static PaginatedResult<T> CreatePaginatedResult<T>(
        IEnumerable<T> items, 
        int totalCount,
        int page, 
        int pageSize)
    {
        var pagination = ValidatePagination(page, pageSize);
        var totalPages = (int)Math.Ceiling((double)totalCount / pagination.PageSize);

        return new PaginatedResult<T>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize,
            TotalPages = totalPages,
            HasNextPage = pagination.Page < totalPages,
            HasPreviousPage = pagination.Page > 1
        };
    }
}

public class PaginationRequest
{
    public int Page { get; set; }
    public int PageSize { get; set; }
}

public class PaginatedResult<T>
{
    public IEnumerable<T> Items { get; set; } = new List<T>();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
    public bool HasNextPage { get; set; }
    public bool HasPreviousPage { get; set; }

    // Helper properties for API responses
    public PaginationMetadata Metadata => new()
    {
        TotalCount = TotalCount,
        Page = Page,
        PageSize = PageSize,
        TotalPages = TotalPages,
        HasNextPage = HasNextPage,
        HasPreviousPage = HasPreviousPage
    };
}

public class PaginationMetadata
{
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
    public bool HasNextPage { get; set; }
    public bool HasPreviousPage { get; set; }
}