# LeagueNite

A modern bowling league management and social platform built with .NET 9, React, and PostgreSQL.

## Features

- **Real-time Scoring**: Live scoring system for bowling games
- **Social Features**: Friend system, chat, and social interactions
- **League Management**: Organize and manage bowling leagues
- **Tournament Organization**: Create and manage tournaments
- **User Authentication**: Secure JWT-based authentication
- **Cross-platform**: Web application with mobile-responsive design

## Architecture

- **Backend**: .NET 9 Web API with Entity Framework Core
- **Frontend**: React with TypeScript and Lovable framework
- **Database**: PostgreSQL with Redis for caching
- **Authentication**: JWT tokens with refresh token support
- **Real-time**: SignalR for live updates

## Quick Start

### Prerequisites

- .NET 9.0 SDK
- Node.js 18+
- PostgreSQL 15+
- Redis (optional, for caching)

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/leaguenite.git
   cd leaguenite
   ```

2. **Configure environment variables**
   ```bash
   cp env.template .env
   # Edit .env with your configuration
   ```

3. **Set up the database**
   ```bash
   cd LeagueNiteAPI
   dotnet ef database update
   ```

4. **Start the services**
   ```bash
   # Start the API
   cd LeagueNiteAPI
   dotnet run

   # Start the frontend (in another terminal)
   cd LOVABLE/app
   npm install
   npm start
   ```

## Development

### Project Structure

```
LeagueNite/
├── LeagueNiteAPI/           # Main .NET Web API
├── LeagueNiteAuth/          # Authentication service
├── LeagueNiteAPI.Tests/     # Unit and integration tests
├── LOVABLE/                 # React frontend
├── Prototypes/              # UI prototypes and mockups
├── Engines/                 # Game engines and utilities
└── Documentation/           # Technical documentation
```

### API Documentation

When running the API, Swagger documentation is available at:
- Development: `http://localhost:7002/swagger`
- Staging: `https://your-staging-url/swagger`

### Database Migrations

```bash
# Add a new migration
dotnet ef migrations add MigrationName

# Update database
dotnet ef database update

# Remove last migration
dotnet ef migrations remove
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Security

This project follows security best practices:
- Environment variables for all secrets
- JWT authentication with refresh tokens
- Input validation and sanitization
- Rate limiting
- HTTPS in production

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support and questions:
- Create an issue on GitHub
- Check the documentation in the `Documentation/` folder
- Review the API documentation via Swagger

## Roadmap

- [ ] Mobile app development
- [ ] Advanced analytics and reporting
- [ ] Integration with bowling center systems
- [ ] Tournament bracket management
- [ ] Real-time chat system