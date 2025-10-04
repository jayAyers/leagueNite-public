using FluentValidation;
using LeagueNiteAPI.DTOs;

namespace LeagueNiteAPI.Validators;

public class AddToCartDtoValidator : AbstractValidator<AddToCartDto>
{
    public AddToCartDtoValidator()
    {
        RuleFor(x => x.ProductId)
            .GreaterThan(0)
            .WithMessage("Product ID must be greater than 0");

        RuleFor(x => x.Quantity)
            .GreaterThan(0)
            .WithMessage("Quantity must be greater than 0")
            .LessThanOrEqualTo(100)
            .WithMessage("Quantity cannot exceed 100 items");

        RuleFor(x => x.ProductOptions)
            .MaximumLength(500)
            .WithMessage("Product options cannot exceed 500 characters")
            .Must(BeValidJsonOrEmpty)
            .When(x => !string.IsNullOrEmpty(x.ProductOptions))
            .WithMessage("Product options must be valid JSON if provided");
    }

    private static bool BeValidJsonOrEmpty(string? json)
    {
        if (string.IsNullOrEmpty(json)) return true;
        
        try
        {
            System.Text.Json.JsonDocument.Parse(json);
            return true;
        }
        catch
        {
            return false;
        }
    }
}

public class CreateOrderDtoValidator : AbstractValidator<CreateOrderDto>
{
    public CreateOrderDtoValidator()
    {
        RuleFor(x => x.ShippingAddress)
            .NotEmpty()
            .WithMessage("Shipping address is required")
            .MaximumLength(1000)
            .WithMessage("Shipping address cannot exceed 1000 characters")
            .Must(BeValidJson)
            .WithMessage("Shipping address must be valid JSON");

        RuleFor(x => x.BillingAddress)
            .MaximumLength(1000)
            .WithMessage("Billing address cannot exceed 1000 characters")
            .Must(BeValidJsonOrEmpty)
            .When(x => !string.IsNullOrEmpty(x.BillingAddress))
            .WithMessage("Billing address must be valid JSON if provided");

        RuleFor(x => x.PaymentMethod)
            .MaximumLength(100)
            .WithMessage("Payment method cannot exceed 100 characters")
            .Must(BeValidPaymentMethod)
            .When(x => !string.IsNullOrEmpty(x.PaymentMethod))
            .WithMessage("Invalid payment method");

        RuleFor(x => x.Notes)
            .MaximumLength(1000)
            .WithMessage("Notes cannot exceed 1000 characters");
    }

    private static bool BeValidJson(string json)
    {
        if (string.IsNullOrEmpty(json)) return false;
        
        try
        {
            var doc = System.Text.Json.JsonDocument.Parse(json);
            // Basic validation that it's an object with required address fields
            var root = doc.RootElement;
            if (root.ValueKind != System.Text.Json.JsonValueKind.Object)
                return false;
                
            // Check for basic address fields
            return root.TryGetProperty("street", out _) || 
                   root.TryGetProperty("address1", out _) ||
                   root.TryGetProperty("line1", out _);
        }
        catch
        {
            return false;
        }
    }

    private static bool BeValidJsonOrEmpty(string? json)
    {
        if (string.IsNullOrEmpty(json)) return true;
        return BeValidJson(json);
    }

    private static bool BeValidPaymentMethod(string paymentMethod)
    {
        var validMethods = new[]
        {
            "Credit Card", "Debit Card", "PayPal", "Apple Pay", 
            "Google Pay", "Bank Transfer", "Cash on Delivery"
        };
        return validMethods.Contains(paymentMethod);
    }
}