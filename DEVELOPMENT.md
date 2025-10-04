# Development Guide

## Prerequisites

- **.NET 9.0 SDK** - Download from [Microsoft](https://dotnet.microsoft.com/download)
- **Node.js 18+** - Download from [Node.js](https://nodejs.org/)
- **PostgreSQL 15+** - Download from [PostgreSQL](https://www.postgresql.org/download/)
- **Git** - For version control
- **Docker** (optional) - For containerized development

## Environment Setup

### 1. Database Setup

#### Using PostgreSQL (Recommended)
```bash
# Install PostgreSQL and create database
createdb leaguenite_db

# Or using Docker
docker run --name postgres -e POSTGRES_PASSWORD=yourpassword -p 5432:5432 -d postgres:15
```

#### Using SQLite (Development only)
```bash
# No additional setup required
# SQLite database will be created automatically
```

### 2. Environment Configuration

```bash
# Copy the environment template
cp env.template .env

# Edit .env with your configuration
# Required variables:
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=leaguenite_db
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your_secure_password
JWT_SECRET_KEY=your_very_long_secure_secret_key_minimum_256_bits
```

## Running the Application

### Backend (API)

```bash
cd LeagueNiteAPI

# Install dependencies
dotnet restore

# Run database migrations
dotnet ef database update

# Start the API
dotnet run
```

The API will be available at:
- HTTP: `http://localhost:7002`
- Swagger: `http://localhost:7002/swagger`

### Frontend

```bash
cd LOVABLE/app

# Install dependencies
npm install

# Start development server
npm start
```

The frontend will be available at `http://localhost:3000`

### Authentication Service

```bash
cd LeagueNiteAuth

# Install dependencies
dotnet restore

# Run database migrations
dotnet ef database update

# Start the auth service
dotnet run
```

The auth service will be available at `http://localhost:7001`

## Development Workflow

### 1. Database Changes

```bash
# Add a new migration
dotnet ef migrations add YourMigrationName

# Update the database
dotnet ef database update

# Remove the last migration (if needed)
dotnet ef migrations remove
```

### 2. API Development

- Controllers are in `LeagueNiteAPI/Controllers/`
- Models are in `LeagueNiteAPI/Models/`
- Services are in `LeagueNiteAPI/Services/`
- Database context is in `LeagueNiteAPI/Data/`

### 3. Frontend Development

- Components are in `LOVABLE/app/src/components/`
- Pages are in `LOVABLE/app/src/pages/`
- Services are in `LOVABLE/app/src/lib/`
- Styles are in `LOVABLE/app/src/styles/`

## Testing

### Backend Tests

```bash
cd LeagueNiteAPI.Tests
dotnet test
```

### Frontend Tests

```bash
cd LOVABLE/app
npm test
```

## Docker Development

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Individual Services

```bash
# Build and run API
docker build -t leaguenite-api ./LeagueNiteAPI
docker run -p 7002:80 leaguenite-api

# Build and run Frontend
docker build -t leaguenite-frontend ./LOVABLE/app
docker run -p 3000:80 leaguenite-frontend
```

## Common Issues

### Database Connection Issues

1. Ensure PostgreSQL is running
2. Check connection string in `.env`
3. Verify database exists
4. Check firewall settings

### Migration Issues

```bash
# Reset migrations (DANGER: Will delete all data)
dotnet ef database drop
dotnet ef database update
```

### Port Conflicts

If ports are in use:
- API: Change port in `launchSettings.json`
- Frontend: Use `npm start -- --port 3001`
- Database: Change port in `.env`

## Code Style

### Backend (.NET)

- Follow Microsoft C# coding conventions
- Use async/await for I/O operations
- Include XML documentation for public APIs
- Use dependency injection

### Frontend (React/TypeScript)

- Use functional components with hooks
- Follow React best practices
- Use TypeScript strict mode
- Include proper error handling

## Debugging

### Backend Debugging

```bash
# Run with debugger
dotnet run --launch-profile Development

# View detailed logs
dotnet run --verbosity detailed
```

### Frontend Debugging

- Use browser developer tools
- React Developer Tools extension
- Console logging with `console.log`

## Deployment

### Staging

```bash
# Build for staging
dotnet publish -c Release -o ./publish

# Deploy to staging server
# (See staging deployment guide)
```

### Production

```bash
# Build for production
dotnet publish -c Release -o ./publish

# Deploy with proper environment variables
# (See production deployment guide)
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Add tests
4. Run all tests
5. Submit a pull request

## Resources

- [.NET Documentation](https://docs.microsoft.com/en-us/dotnet/)
- [React Documentation](https://reactjs.org/docs/)
- [Entity Framework Core](https://docs.microsoft.com/en-us/ef/core/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
