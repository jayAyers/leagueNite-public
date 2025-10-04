# VoiceUIService 1.1 Dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY ["VoiceUIService1_1.csproj", "./"]
RUN dotnet restore "VoiceUIService1_1.csproj"
COPY . .
WORKDIR "/src"
RUN dotnet build "VoiceUIService1_1.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "VoiceUIService1_1.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "VoiceUIService.dll"]
