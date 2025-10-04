using System.ComponentModel.DataAnnotations;

namespace LeagueNiteAPI.DTOs;

public class AddToCartDto
{
    [Required]
    public int ProductId { get; set; }

    [Required]
    [Range(1, 100)]
    public int Quantity { get; set; }

    [StringLength(500)]
    public string? ProductOptions { get; set; } // JSON for size, color, etc.
}

public class CreateOrderDto
{
    [Required]
    [StringLength(1000)]
    public string ShippingAddress { get; set; } = string.Empty; // JSON object

    [StringLength(1000)]
    public string? BillingAddress { get; set; } // JSON object

    [StringLength(100)]
    public string? PaymentMethod { get; set; }

    [StringLength(1000)]
    public string? Notes { get; set; }
}

public class CreateLeagueDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? Description { get; set; }

    [Required]
    [StringLength(50)]
    public string Season { get; set; } = string.Empty;

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    [Required]
    public DayOfWeek BowlingDay { get; set; }

    [Required]
    public TimeSpan BowlingTime { get; set; }

    [Required]
    [StringLength(100)]
    public string Format { get; set; } = string.Empty;

    public int NumberOfWeeks { get; set; }
    public int GamesPerWeek { get; set; }
    
    [StringLength(200)]
    public string? VenueLocation { get; set; }

    public int MaxTeams { get; set; }
    public decimal EntryFee { get; set; }
    public decimal PrizePool { get; set; }
}

public class CreateOilPatternDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? Description { get; set; }

    [Required]
    [StringLength(50)]
    public string Type { get; set; } = string.Empty;

    [Required]
    public int LengthFeet { get; set; }

    [Required]
    public decimal TotalVolume { get; set; }

    [StringLength(50)]
    public string Difficulty { get; set; } = "Medium";

    [Required]
    public string PatternData { get; set; } = string.Empty; // JSON grid data

    [StringLength(1000)]
    public string? WoodConditionData { get; set; }

    public int? HueValue { get; set; }
    public bool IsPublic { get; set; } = true;

    [StringLength(200)]
    public string? Tags { get; set; }
}

public class UpdateOilPatternDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? Description { get; set; }

    [Required]
    public int LengthFeet { get; set; }

    [Required]
    public decimal TotalVolume { get; set; }

    [StringLength(50)]
    public string Difficulty { get; set; } = "Medium";

    [Required]
    public string PatternData { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? WoodConditionData { get; set; }

    public int? HueValue { get; set; }
    public bool IsPublic { get; set; }

    [StringLength(200)]
    public string? Tags { get; set; }
}