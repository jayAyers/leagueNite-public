using AutoMapper;
using LeagueNiteAPI.Models;
using LeagueNiteAPI.DTOs;
using System.Text.Json;

namespace LeagueNiteAPI.Mappings;

public class AutoMapperProfile : Profile
{
    public AutoMapperProfile()
    {
        // Session mappings
        CreateMap<CreateSessionDto, Session>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => "Not Started"))
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow))
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

        CreateMap<UpdateSessionDto, Session>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.UserId, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

        CreateMap<Session, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.Name,
                src.Type,
                src.Status,
                src.ScheduledDate,
                src.StartTime,
                src.EndTime,
                src.Notes,
                src.Location,
                src.LeagueId,
                src.TournamentId,
                src.TotalGames,
                src.CompletedGames,
                src.HighGame,
                src.HighSeries,
                src.AverageScore,
                src.CreatedAt,
                src.UpdatedAt
            }));

        // Game mappings
        CreateMap<CreateGameDto, Game>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => "Not Started"))
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow))
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

        CreateMap<UpdateGameScoreDto, Game>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.SessionId, opt => opt.Ignore())
            .ForMember(dest => dest.UserId, opt => opt.Ignore())
            .ForMember(dest => dest.GameNumber, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

        CreateMap<Game, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.SessionId,
                src.GameNumber,
                src.Status,
                src.FrameScores,
                src.FinalScore,
                src.Strikes,
                src.Spares,
                src.OpenFrames,
                src.SplitCount,
                src.LaneNumber,
                src.OilPatternId,
                src.GameNotes,
                src.StartTime,
                src.EndTime,
                src.CreatedAt,
                src.UpdatedAt
            }));

        // Frame mappings
        CreateMap<UpdateFrameDto, Frame>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.GameId, opt => opt.Ignore())
            .ForMember(dest => dest.FrameNumber, opt => opt.Ignore())
            .AfterMap((src, dest) =>
            {
                // Calculate frame totals
                if (dest.FrameNumber < 10)
                {
                    dest.TotalPins = (dest.Ball1Pins ?? 0) + (dest.Ball2Pins ?? 0);
                    if (dest.Ball1Pins == 10)
                    {
                        dest.FrameType = "Strike";
                    }
                    else if (dest.TotalPins == 10)
                    {
                        dest.FrameType = "Spare";
                    }
                    else
                    {
                        dest.FrameType = "Open";
                    }
                }
                else
                {
                    dest.TotalPins = (dest.Ball1Pins ?? 0) + (dest.Ball2Pins ?? 0) + (dest.Ball3Pins ?? 0);
                }
            });

        CreateMap<Frame, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.GameId,
                src.FrameNumber,
                src.Ball1Pins,
                src.Ball2Pins,
                src.Ball3Pins,
                src.TotalPins,
                src.RunningTotal,
                src.FrameType,
                src.IsStrike,
                src.IsSpare,
                src.IsSplit
            }));

        // League mappings
        CreateMap<CreateLeagueDto, League>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => true))
            .ForMember(dest => dest.IsPublic, opt => opt.MapFrom(src => true))
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow))
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

        CreateMap<League, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.Name,
                src.Description,
                src.Season,
                src.StartDate,
                src.EndDate,
                src.BowlingDay,
                src.BowlingTime,
                src.Format,
                src.NumberOfWeeks,
                src.GamesPerWeek,
                src.IsActive,
                src.IsPublic,
                src.VenueLocation,
                src.MaxTeams,
                src.EntryFee,
                src.PrizePool,
                src.CreatedAt,
                src.UpdatedAt
            }));

        // Shop mappings
        CreateMap<AddToCartDto, CartItem>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.UserId, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow))
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

        CreateMap<CreateOrderDto, Order>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.UserId, opt => opt.Ignore())
            .ForMember(dest => dest.OrderNumber, opt => opt.Ignore())
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => "Pending"))
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow))
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

        CreateMap<Product, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.Name,
                src.Brand,
                src.Description,
                src.Category,
                src.Price,
                src.SalePrice,
                src.IsOnSale,
                src.IsActive,
                src.IsFeatured,
                src.SKU,
                src.StockQuantity,
                IsInStock = src.StockQuantity > 0,
                ImageUrls = !string.IsNullOrEmpty(src.ImageUrls) ? 
                    JsonSerializer.Deserialize<string[]>(src.ImageUrls, (JsonSerializerOptions?)null) : new string[0],
                Specifications = !string.IsNullOrEmpty(src.Specifications) ?
                    JsonSerializer.Deserialize<Dictionary<string, object>>(src.Specifications, (JsonSerializerOptions?)null) : new Dictionary<string, object>(),
                src.Weight,
                src.Coverstock,
                src.Core,
                src.HookPotential,
                src.CreatedAt,
                src.UpdatedAt
            }));

        CreateMap<Order, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.OrderNumber,
                src.Status,
                src.SubTotal,
                src.Tax,
                src.Shipping,
                src.Total,
                src.ShippingAddress,
                src.BillingAddress,
                src.PaymentMethod,
                src.TrackingNumber,
                src.Notes,
                src.CreatedAt,
                src.UpdatedAt,
                src.ShippedAt,
                src.DeliveredAt
            }));

        CreateMap<CartItem, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.ProductId,
                src.Quantity,
                src.ProductOptions,
                src.CreatedAt,
                src.UpdatedAt
            }));

        // Oil Pattern mappings
        CreateMap<CreateOilPatternDto, OilPattern>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.IsOfficial, opt => opt.MapFrom(src => false))
            .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => true))
            .ForMember(dest => dest.UsageCount, opt => opt.MapFrom(src => 0))
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow))
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

        CreateMap<UpdateOilPatternDto, OilPattern>()
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.Type, opt => opt.Ignore())
            .ForMember(dest => dest.IsOfficial, opt => opt.Ignore())
            .ForMember(dest => dest.IsActive, opt => opt.Ignore())
            .ForMember(dest => dest.UsageCount, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedBy, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTime.UtcNow))
            .ForMember(dest => dest.AverageScore, opt => opt.Ignore())
            .ForMember(dest => dest.GamesPlayed, opt => opt.Ignore());

        CreateMap<OilPattern, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.Name,
                src.Description,
                src.Type,
                src.LengthFeet,
                src.TotalVolume,
                src.Difficulty,
                PatternData = !string.IsNullOrEmpty(src.PatternData) ?
                    JsonSerializer.Deserialize<object>(src.PatternData, (JsonSerializerOptions?)null) : null,
                src.WoodConditionData,
                src.HueValue,
                src.IsPublic,
                src.IsOfficial,
                src.IsActive,
                src.CreatedBy,
                src.Tags,
                src.CreatedAt,
                src.UpdatedAt,
                src.UsageCount,
                src.AverageScore,
                src.GamesPlayed
            }));

        // User and Authentication mappings
        CreateMap<ApplicationUser, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.UserName,
                src.Email,
                src.FirstName,
                src.LastName,
                FullName = $"{src.FirstName} {src.LastName}",
                src.ProfileImageUrl,
                src.DateJoined,
                src.IsActive,
                src.AverageScore,
                src.HandicapScore,
                src.PreferredHand,
                src.BowlingStyle
            }));

        // Statistics mappings
        CreateMap<Statistics, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.UserId,
                src.Period,
                src.TotalGames,
                src.TotalPinfall,
                src.Average,
                src.HighGame,
                src.HighSeries,
                src.TotalStrikes,
                src.TotalSpares,
                src.TotalSplits,
                src.StrikePercentage,
                src.SparePercentage,
                src.FirstBallAverage,
                src.Games200Plus,
                src.Games250Plus,
                src.Games300,
                src.LastCalculated
            }));

        // Team mappings
        CreateMap<Team, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.Name,
                src.LeagueId,
                src.Division,
                src.IsActive,
                src.CreatedAt
            }));

        // League Standing mappings
        CreateMap<LeagueStanding, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.LeagueId,
                src.TeamId,
                src.UserId,
                src.Position,
                src.GamesPlayed,
                src.Wins,
                src.Losses,
                src.Ties,
                src.TotalPinfall,
                src.Average,
                src.HandicapAverage,
                src.HighGame,
                src.HighSeries,
                src.Points,
                src.LastUpdated
            }));

        // Equipment mappings
        CreateMap<Equipment, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.UserId,
                src.Type,
                src.Name,
                src.Brand,
                src.Specifications,
                src.PurchaseDate,
                src.PurchasePrice,
                src.Notes,
                src.IsActive,
                src.IsFavorite,
                src.CreatedAt
            }));

        // Tournament mappings
        CreateMap<Tournament, object>()
            .ForMember(dest => dest, opt => opt.MapFrom(src => new
            {
                src.Id,
                src.Name,
                src.Description,
                src.Format,
                src.Status,
                src.StartDate,
                src.EndDate,
                src.RegistrationDeadline,
                src.Location,
                src.MaxParticipants,
                src.CurrentParticipants,
                src.EntryFee,
                src.PrizePool,
                src.Rules,
                src.PrizeStructure,
                src.LeagueId,
                src.IsPublic,
                src.RegistrationOpen,
                src.CreatedAt,
                src.UpdatedAt
            }));
    }
}