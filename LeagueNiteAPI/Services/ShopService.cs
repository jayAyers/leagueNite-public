using Microsoft.EntityFrameworkCore;
using LeagueNiteAPI.Data;
using LeagueNiteAPI.DTOs;
using LeagueNiteAPI.Models;
using System.Text.Json;

namespace LeagueNiteAPI.Services;

public class ShopService : IShopService
{
    private readonly LeagueNiteDbContext _context;

    public ShopService(LeagueNiteDbContext context)
    {
        _context = context;
    }

    public async Task<object> GetProductsAsync(string? category, string? search, int page, int pageSize)
    {
        var skip = (page - 1) * pageSize;
        
        var query = _context.Products
            .Where(p => p.IsActive);

        // Apply category filter
        if (!string.IsNullOrEmpty(category))
        {
            query = query.Where(p => p.Category.ToLower() == category.ToLower());
        }

        // Apply search filter
        if (!string.IsNullOrEmpty(search))
        {
            query = query.Where(p => 
                p.Name.Contains(search) ||
                p.Brand.Contains(search) ||
                p.Description.Contains(search));
        }

        var totalCount = await query.CountAsync();
        var products = await query
            .OrderByDescending(p => p.IsFeatured)
            .ThenByDescending(p => p.CreatedAt)
            .Skip(skip)
            .Take(pageSize)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.Brand,
                p.Description,
                p.Category,
                p.Price,
                p.SalePrice,
                p.IsOnSale,
                p.IsFeatured,
                p.SKU,
                p.StockQuantity,
                IsInStock = p.StockQuantity > 0,
                ImageUrls = !string.IsNullOrEmpty(p.ImageUrls) ? 
                    JsonSerializer.Deserialize<string[]>(p.ImageUrls, (JsonSerializerOptions?)null) : new string[0],
                p.Weight,
                p.Coverstock,
                p.Core,
                p.HookPotential,
                p.CreatedAt,
                ReviewCount = p.Reviews.Count,
                AverageRating = p.Reviews.Any() ? 
                    p.Reviews.Average(r => r.Rating) : 0
            })
            .ToListAsync();

        var categories = await _context.Products
            .Where(p => p.IsActive)
            .Select(p => p.Category)
            .Distinct()
            .OrderBy(c => c)
            .ToListAsync();

        return new
        {
            products,
            totalCount,
            page,
            pageSize,
            totalPages = (int)Math.Ceiling((double)totalCount / pageSize),
            categories,
            appliedFilters = new
            {
                category,
                search
            }
        };
    }

    public async Task<object?> GetProductByIdAsync(int productId)
    {
        var product = await _context.Products
            .Include(p => p.Reviews.Where(r => r.IsApproved))
                .ThenInclude(r => r.User)
            .FirstOrDefaultAsync(p => p.Id == productId && p.IsActive);

        if (product == null)
        {
            return null;
        }

        var reviews = product.Reviews
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new
            {
                r.Id,
                r.Rating,
                r.Title,
                r.Comment,
                r.IsVerifiedPurchase,
                r.CreatedAt,
                User = new
                {
                    Name = $"{r.User.FirstName} {r.User.LastName[0]}."
                }
            })
            .ToList();

        return new
        {
            product.Id,
            product.Name,
            product.Brand,
            product.Description,
            product.Category,
            product.Price,
            product.SalePrice,
            product.IsOnSale,
            FinalPrice = product.IsOnSale && product.SalePrice.HasValue ? product.SalePrice.Value : product.Price,
            DiscountPercentage = product.IsOnSale && product.SalePrice.HasValue ?
                Math.Round((1 - (product.SalePrice.Value / product.Price)) * 100, 0) : 0,
            product.IsFeatured,
            product.SKU,
            product.StockQuantity,
            IsInStock = product.StockQuantity > 0,
            ImageUrls = !string.IsNullOrEmpty(product.ImageUrls) ? 
                JsonSerializer.Deserialize<string[]>(product.ImageUrls) : new string[0],
            Specifications = !string.IsNullOrEmpty(product.Specifications) ?
                JsonSerializer.Deserialize<Dictionary<string, object>>(product.Specifications) : new Dictionary<string, object>(),
            product.Weight,
            product.Coverstock,
            product.Core,
            product.HookPotential,
            product.CreatedAt,
            product.UpdatedAt,
            Reviews = new
            {
                TotalCount = reviews.Count,
                AverageRating = reviews.Any() ? reviews.Average(r => r.Rating) : 0,
                RatingDistribution = reviews.GroupBy(r => r.Rating)
                    .ToDictionary(g => g.Key, g => g.Count()),
                Items = reviews.Take(10) // Show first 10 reviews
            }
        };
    }

    public async Task<object> GetFeaturedProductsAsync()
    {
        var featuredProducts = await _context.Products
            .Where(p => p.IsActive && p.IsFeatured)
            .OrderByDescending(p => p.CreatedAt)
            .Take(12)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.Brand,
                p.Category,
                p.Price,
                p.SalePrice,
                p.IsOnSale,
                FinalPrice = p.IsOnSale && p.SalePrice.HasValue ? p.SalePrice.Value : p.Price,
                DiscountPercentage = p.IsOnSale && p.SalePrice.HasValue ?
                    Math.Round((1 - (p.SalePrice.Value / p.Price)) * 100, 0) : 0,
                p.StockQuantity,
                IsInStock = p.StockQuantity > 0,
                ImageUrls = !string.IsNullOrEmpty(p.ImageUrls) ? 
                    JsonSerializer.Deserialize<string[]>(p.ImageUrls, (JsonSerializerOptions?)null) : new string[0],
                ReviewCount = p.Reviews.Count,
                AverageRating = p.Reviews.Any() ? 
                    p.Reviews.Average(r => r.Rating) : 0
            })
            .ToListAsync();

        return new
        {
            products = featuredProducts,
            totalCount = featuredProducts.Count
        };
    }

    public async Task<object> GetCartItemsAsync(string userId)
    {
        var cartItemsData = await _context.CartItems
            .Where(ci => ci.UserId == userId)
            .Include(ci => ci.Product)
            .OrderByDescending(ci => ci.CreatedAt)
            .Select(ci => new
            {
                ci.Id,
                ci.Quantity,
                ci.ProductOptions,
                ci.CreatedAt,
                ci.UpdatedAt,
                Product = new
                {
                    ci.Product.Id,
                    ci.Product.Name,
                    ci.Product.Brand,
                    ci.Product.Category,
                    ci.Product.Price,
                    ci.Product.SalePrice,
                    ci.Product.IsOnSale,
                    FinalPrice = ci.Product.IsOnSale && ci.Product.SalePrice.HasValue ? 
                        ci.Product.SalePrice.Value : ci.Product.Price,
                    ci.Product.StockQuantity,
                    IsInStock = ci.Product.StockQuantity > 0,
                    IsAvailable = ci.Product.IsActive && ci.Product.StockQuantity > 0,
                    ci.Product.ImageUrls
                },
                Subtotal = ci.Quantity * (ci.Product.IsOnSale && ci.Product.SalePrice.HasValue ? 
                    ci.Product.SalePrice.Value : ci.Product.Price)
            })
            .ToListAsync();

        var cartItems = cartItemsData.Select(ci => new
        {
            ci.Id,
            ci.Quantity,
            ci.ProductOptions,
            ci.CreatedAt,
            ci.UpdatedAt,
            Product = new
            {
                ci.Product.Id,
                ci.Product.Name,
                ci.Product.Brand,
                ci.Product.Category,
                ci.Product.Price,
                ci.Product.SalePrice,
                ci.Product.IsOnSale,
                ci.Product.FinalPrice,
                ci.Product.StockQuantity,
                ci.Product.IsInStock,
                ci.Product.IsAvailable,
                ImageUrls = !string.IsNullOrEmpty(ci.Product.ImageUrls) ? 
                    JsonSerializer.Deserialize<string[]>(ci.Product.ImageUrls) : new string[0]
            },
            ci.Subtotal
        }).ToList();

        var totalItems = cartItems.Sum(ci => ci.Quantity);
        var totalAmount = cartItems.Sum(ci => ci.Subtotal);
        var unavailableItems = cartItems.Count(ci => !ci.Product.IsAvailable);

        return new
        {
            items = cartItems,
            summary = new
            {
                totalItems,
                totalAmount,
                unavailableItems,
                estimatedTax = Math.Round(totalAmount * 0.08m, 2), // 8% tax estimate
                estimatedTotal = Math.Round(totalAmount * 1.08m, 2)
            }
        };
    }

    public async Task<(bool Success, string Message)> AddToCartAsync(AddToCartDto addToCartDto, string userId)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == addToCartDto.ProductId && p.IsActive);

        if (product == null)
        {
            return (false, "Product not found or unavailable");
        }

        if (product.StockQuantity < addToCartDto.Quantity)
        {
            return (false, $"Only {product.StockQuantity} items available in stock");
        }

        // Check if item already exists in cart
        var existingCartItem = await _context.CartItems
            .FirstOrDefaultAsync(ci => ci.UserId == userId && 
                                     ci.ProductId == addToCartDto.ProductId &&
                                     ci.ProductOptions == addToCartDto.ProductOptions);

        if (existingCartItem != null)
        {
            // Update quantity
            var newQuantity = existingCartItem.Quantity + addToCartDto.Quantity;
            
            if (product.StockQuantity < newQuantity)
            {
                return (false, $"Cannot add {addToCartDto.Quantity} more items. Only {product.StockQuantity - existingCartItem.Quantity} more available.");
            }

            existingCartItem.Quantity = newQuantity;
            existingCartItem.UpdatedAt = DateTime.UtcNow;
        }
        else
        {
            // Add new cart item
            var cartItem = new CartItem
            {
                UserId = userId,
                ProductId = addToCartDto.ProductId,
                Quantity = addToCartDto.Quantity,
                ProductOptions = addToCartDto.ProductOptions
            };

            _context.CartItems.Add(cartItem);
        }

        await _context.SaveChangesAsync();
        return (true, "Item added to cart successfully");
    }

    public async Task<(bool Success, string Message)> UpdateCartItemAsync(int cartItemId, int quantity, string userId)
    {
        var cartItem = await _context.CartItems
            .Include(ci => ci.Product)
            .FirstOrDefaultAsync(ci => ci.Id == cartItemId && ci.UserId == userId);

        if (cartItem == null)
        {
            return (false, "Cart item not found");
        }

        if (quantity <= 0)
        {
            return (false, "Quantity must be greater than 0");
        }

        if (cartItem.Product.StockQuantity < quantity)
        {
            return (false, $"Only {cartItem.Product.StockQuantity} items available in stock");
        }

        cartItem.Quantity = quantity;
        cartItem.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, "Cart item updated successfully");
    }

    public async Task<(bool Success, string Message)> RemoveFromCartAsync(int cartItemId, string userId)
    {
        var cartItem = await _context.CartItems
            .FirstOrDefaultAsync(ci => ci.Id == cartItemId && ci.UserId == userId);

        if (cartItem == null)
        {
            return (false, "Cart item not found");
        }

        _context.CartItems.Remove(cartItem);
        await _context.SaveChangesAsync();

        return (true, "Item removed from cart successfully");
    }

    public async Task<(bool Success, string Message, object? Order)> CreateOrderAsync(CreateOrderDto createOrderDto, string userId)
    {
        // Get cart items
        var cartItems = await _context.CartItems
            .Where(ci => ci.UserId == userId)
            .Include(ci => ci.Product)
            .ToListAsync();

        if (!cartItems.Any())
        {
            return (false, "Cart is empty", null);
        }

        // Validate stock availability
        foreach (var item in cartItems)
        {
            if (!item.Product.IsActive)
            {
                return (false, $"Product '{item.Product.Name}' is no longer available", null);
            }

            if (item.Product.StockQuantity < item.Quantity)
            {
                return (false, $"Insufficient stock for '{item.Product.Name}'. Only {item.Product.StockQuantity} available.", null);
            }
        }

        // Calculate totals
        var subTotal = cartItems.Sum(ci => ci.Quantity * (ci.Product.IsOnSale && ci.Product.SalePrice.HasValue ? 
            ci.Product.SalePrice.Value : ci.Product.Price));
        var tax = Math.Round(subTotal * 0.08m, 2); // 8% tax
        var shipping = subTotal >= 75 ? 0 : 9.99m; // Free shipping over $75
        var total = subTotal + tax + shipping;

        // Create order
        var order = new Order
        {
            UserId = userId,
            OrderNumber = $"LN{DateTime.UtcNow:yyyyMMdd}{new Random().Next(1000, 9999)}",
            Status = "Pending",
            SubTotal = subTotal,
            Tax = tax,
            Shipping = shipping,
            Total = total,
            ShippingAddress = createOrderDto.ShippingAddress,
            BillingAddress = createOrderDto.BillingAddress,
            PaymentMethod = createOrderDto.PaymentMethod,
            Notes = createOrderDto.Notes
        };

        _context.Orders.Add(order);
        await _context.SaveChangesAsync();

        // Create order items and update stock
        var orderItems = new List<OrderItem>();
        foreach (var cartItem in cartItems)
        {
            var unitPrice = cartItem.Product.IsOnSale && cartItem.Product.SalePrice.HasValue ? 
                cartItem.Product.SalePrice.Value : cartItem.Product.Price;

            var orderItem = new OrderItem
            {
                OrderId = order.Id,
                ProductId = cartItem.ProductId,
                Quantity = cartItem.Quantity,
                UnitPrice = unitPrice,
                TotalPrice = cartItem.Quantity * unitPrice,
                ProductOptions = cartItem.ProductOptions
            };

            orderItems.Add(orderItem);

            // Update stock
            cartItem.Product.StockQuantity -= cartItem.Quantity;
        }

        _context.OrderItems.AddRange(orderItems);

        // Clear cart
        _context.CartItems.RemoveRange(cartItems);

        await _context.SaveChangesAsync();

        var createdOrder = new
        {
            order.Id,
            order.OrderNumber,
            order.Status,
            order.SubTotal,
            order.Tax,
            order.Shipping,
            order.Total,
            order.CreatedAt,
            ItemCount = orderItems.Count,
            Items = orderItems.Select(oi => new
            {
                oi.ProductId,
                ProductName = cartItems.First(ci => ci.ProductId == oi.ProductId).Product.Name,
                oi.Quantity,
                oi.UnitPrice,
                oi.TotalPrice
            })
        };

        return (true, "Order created successfully", createdOrder);
    }

    public async Task<object> GetUserOrdersAsync(string userId)
    {
        var ordersData = await _context.Orders
            .Where(o => o.UserId == userId)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new
            {
                o.Id,
                o.OrderNumber,
                o.Status,
                o.SubTotal,
                o.Tax,
                o.Shipping,
                o.Total,
                o.CreatedAt,
                o.UpdatedAt,
                o.ShippedAt,
                o.DeliveredAt,
                o.TrackingNumber,
                ItemCount = o.OrderItems.Count,
                Items = o.OrderItems.Select(oi => new
                {
                    oi.ProductId,
                    ProductName = oi.Product.Name,
                    ProductBrand = oi.Product.Brand,
                    oi.Quantity,
                    oi.UnitPrice,
                    oi.TotalPrice,
                    oi.Product.ImageUrls
                })
            })
            .ToListAsync();

        var orders = ordersData.Select(o => new
        {
            o.Id,
            o.OrderNumber,
            o.Status,
            o.SubTotal,
            o.Tax,
            o.Shipping,
            o.Total,
            o.CreatedAt,
            o.UpdatedAt,
            o.ShippedAt,
            o.DeliveredAt,
            o.TrackingNumber,
            o.ItemCount,
            Items = o.Items.Select(oi => new
            {
                oi.ProductId,
                oi.ProductName,
                oi.ProductBrand,
                oi.Quantity,
                oi.UnitPrice,
                oi.TotalPrice,
                ImageUrls = !string.IsNullOrEmpty(oi.ImageUrls) ? 
                    JsonSerializer.Deserialize<string[]>(oi.ImageUrls) : new string[0]
            })
        }).ToList();

        return new
        {
            orders,
            totalOrders = orders.Count,
            totalSpent = orders.Sum(o => o.Total),
            pendingOrders = orders.Count(o => o.Status == "Pending"),
            shippedOrders = orders.Count(o => o.Status == "Shipped"),
            deliveredOrders = orders.Count(o => o.Status == "Delivered")
        };
    }

    public async Task<object?> GetOrderByIdAsync(int orderId, string userId)
    {
        var order = await _context.Orders
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId);

        if (order == null)
        {
            return null;
        }

        return new
        {
            order.Id,
            order.OrderNumber,
            order.Status,
            order.SubTotal,
            order.Tax,
            order.Shipping,
            order.Total,
            order.ShippingAddress,
            order.BillingAddress,
            order.PaymentMethod,
            order.TrackingNumber,
            order.Notes,
            order.CreatedAt,
            order.UpdatedAt,
            order.ShippedAt,
            order.DeliveredAt,
            Items = order.OrderItems.Select(oi => new
            {
                oi.Id,
                oi.ProductId,
                Product = new
                {
                    oi.Product.Id,
                    oi.Product.Name,
                    oi.Product.Brand,
                    oi.Product.Category,
                    ImageUrls = !string.IsNullOrEmpty(oi.Product.ImageUrls) ? 
                        JsonSerializer.Deserialize<string[]>(oi.Product.ImageUrls) : new string[0]
                },
                oi.Quantity,
                oi.UnitPrice,
                oi.TotalPrice,
                oi.ProductOptions
            }),
            Timeline = new object[]
            {
                new { Status = "Ordered", Date = order.CreatedAt, IsCompleted = true },
                new { Status = "Processing", Date = order.CreatedAt.AddHours(1), IsCompleted = order.Status != "Pending" },
                new { Status = "Shipped", Date = order.ShippedAt, IsCompleted = order.ShippedAt.HasValue },
                new { Status = "Delivered", Date = order.DeliveredAt, IsCompleted = order.DeliveredAt.HasValue }
            }
        };
    }
}