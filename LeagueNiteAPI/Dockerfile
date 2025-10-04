# Use the official .NET SDK image as the base image
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build

# Set the working directory
WORKDIR /app

# Copy the project file and restore dependencies
COPY LeagueNiteAPI.csproj ./
RUN dotnet restore LeagueNiteAPI.csproj

# Copy the rest of the application
COPY . ./

# Build the application
RUN dotnet build LeagueNiteAPI.csproj -c Release -o /app/build

# Publish the application
RUN dotnet publish LeagueNiteAPI.csproj -c Release -o /app/publish

# Build the runtime image
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime

# Set the working directory
WORKDIR /app

# Copy the published application from the build stage
COPY --from=build /app/publish .

# Expose port 80
EXPOSE 80

# Start the application
ENTRYPOINT ["dotnet", "LeagueNiteAPI.dll"] 