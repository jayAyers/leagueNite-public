using Microsoft.AspNetCore.Mvc;
using LeagueNiteAPI.Services;

namespace LeagueNiteAPI.Controllers;

public class ShopController : Controller
{
    private readonly IShopService _shopService;

    public ShopController(IShopService shopService)
    {
        _shopService = shopService;
    }

    public async Task<IActionResult> Index(string? category, string? search, int page = 1, int pageSize = 12)
    {
        ViewData["Title"] = "Pro Shop - Strike Zone";
        
        try
        {
            var result = await _shopService.GetProductsAsync(category, search, page, pageSize);
            dynamic shopData = result;
            
            var viewModel = new ViewModels.ShopIndexViewModel
            {
                Products = ((IEnumerable<dynamic>)shopData.products).Select(p => new ViewModels.ProductSummary
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description ?? "",
                    Price = p.IsOnSale ? p.SalePrice : p.Price,
                    ImageUrl = p.ImageUrls?.Length > 0 ? p.ImageUrls[0] : "/images/products/default-product.jpg",
                    Category = p.Category ?? "",
                    InStock = p.IsInStock,
                    Rating = (decimal)p.AverageRating,
                    ReviewCount = p.ReviewCount
                }).ToList(),
                
                Categories = ((IEnumerable<string>)shopData.categories).Select((c, index) => new ViewModels.CategorySummary
                {
                    Id = index + 1,
                    Name = c,
                    ProductCount = 0 // We could calculate this if needed
                }).ToList(),
                
                Filters = new ViewModels.ProductFilters
                {
                    SearchTerm = search,
                    SortBy = "name",
                    SortDirection = "asc"
                },
                
                TotalProducts = shopData.totalCount,
                CurrentPage = shopData.page,
                TotalPages = shopData.totalPages
            };
            
            return View(viewModel);
        }
        catch
        {
            // Return empty view model on error
            var emptyModel = new ViewModels.ShopIndexViewModel();
            return View(emptyModel);
        }
    }

    public async Task<IActionResult> Product(int id)
    {
        ViewData["Title"] = "Product Details";
        
        // This will serve individual product pages
        // corresponding to 4.1 - Shop Ball.html
        return View();
    }

    public async Task<IActionResult> Compare()
    {
        ViewData["Title"] = "Compare Products";
        
        // This will serve the product comparison page
        // corresponding to 4.2 - Shop Ball Compare.html
        return View();
    }
}