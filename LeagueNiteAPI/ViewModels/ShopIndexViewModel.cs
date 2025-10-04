using LeagueNiteAPI.Models;

namespace LeagueNiteAPI.ViewModels;

public class ShopIndexViewModel
{
    public List<ProductSummary> Products { get; set; } = new();
    public List<CategorySummary> Categories { get; set; } = new();
    public ProductFilters Filters { get; set; } = new();
    public int TotalProducts { get; set; }
    public int CurrentPage { get; set; } = 1;
    public int TotalPages { get; set; }
}

public class ProductSummary
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public bool InStock { get; set; }
    public decimal Rating { get; set; }
    public int ReviewCount { get; set; }
}

public class CategorySummary
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int ProductCount { get; set; }
}

public class ProductFilters
{
    public string? SearchTerm { get; set; }
    public int? CategoryId { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public bool? InStockOnly { get; set; }
    public string? SortBy { get; set; } = "name";
    public string? SortDirection { get; set; } = "asc";
}