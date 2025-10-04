# LeagueNite API

ASP.NET Core Web API backend for the LeagueNite bowling league management system.

## Features

- **Authentication & Authorization**: JWT-based authentication with Identity framework
- **Session Management**: Create, track, and manage bowling sessions
- **Real-time Updates**: SignalR hubs for live scoring and session updates
- **League Management**: Comprehensive league and tournament support
- **E-commerce Integration**: Product catalog and order management
- **Oil Pattern System**: Advanced oil pattern editor integration
- **Statistics & Analytics**: Player performance tracking and analytics

## Getting Started

### Prerequisites

- .NET 8.0 SDK
- SQL Server (LocalDB or full instance)
- Visual Studio 2022 or VS Code

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-repo/leagueNite.git
   cd leagueNite/LeagueNiteAPI
   ```

2. **Update connection string**
   - Edit `appsettings.json`
   - Update the `DefaultConnection` string for your SQL Server instance

3. **Install dependencies**
   ```bash
   dotnet restore
   ```

4. **Create and seed database**
   ```bash
   dotnet ef database update
   ```
   The database will be automatically seeded with sample data on first run.

5. **Run the application**
   ```bash
   dotnet run
   ```

The API will be available at `https://localhost:7001` with Swagger UI at the root.

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/refresh` - Refresh JWT token

### Sessions
- `GET /api/sessions` - Get user sessions (with filtering)
- `GET /api/sessions/{id}` - Get session details
- `POST /api/sessions` - Create new session
- `PUT /api/sessions/{id}` - Update session
- `POST /api/sessions/{id}/start` - Start session
- `POST /api/sessions/{id}/end` - End session
- `DELETE /api/sessions/{id}` - Delete session
- `GET /api/sessions/dashboard` - Get dashboard data

### Real-time Hubs
- `/hubs/scoring` - Real-time scoring updates
- `/hubs/session` - Session and league updates

## Database Schema

The API uses Entity Framework Core with the following main entities:

- **ApplicationUser** - Extended Identity user with bowling-specific properties
- **League** - Bowling leagues with seasons and schedules
- **Session** - Individual bowling sessions
- **Game** - Individual games within sessions
- **Frame** - Frame-by-frame scoring data
- **Tournament** - Tournament management
- **Product** - E-commerce product catalog
- **Order** - Customer orders
- **OilPattern** - Oil pattern data from React editor
- **Statistics** - Calculated player statistics

## Configuration

### JWT Settings
```json
{
  "JwtSettings": {
    "SecretKey": "your-secret-key",
    "Issuer": "LeagueNiteAPI",
    "Audience": "LeagueNiteFrontend",
    "ExpiryInHours": 24
  }
}
```

### CORS Configuration
The API is configured to accept requests from:
- `http://localhost:3000` (React dev server)
- `http://127.0.0.1:5500` (Live Server)
- `http://localhost:5500` (Live Server)

## Frontend Integration

### JavaScript API Client Example
```javascript
// Login
const response = await fetch('https://localhost:7001/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const { token, user } = await response.json();
localStorage.setItem('authToken', token);

// Authenticated requests
const sessionsResponse = await fetch('https://localhost:7001/api/sessions', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### SignalR Integration
```javascript
import { HubConnectionBuilder } from '@microsoft/signalr';

const connection = new HubConnectionBuilder()
  .withUrl('https://localhost:7001/hubs/scoring', {
    accessTokenFactory: () => localStorage.getItem('authToken')
  })
  .build();

// Join session for real-time updates
await connection.start();
await connection.invoke('JoinSessionGroup', sessionId);

// Listen for score updates
connection.on('ScoreUpdated', (data) => {
  console.log('Score updated:', data);
});
```

## Development Notes

### Service Architecture
- **AuthService** - Authentication and user management (fully implemented)
- **SessionService** - Session management (fully implemented)
- **ScoringService** - Game scoring (stub implementation)
- **LeagueService** - League management (stub implementation)
- **ShopService** - E-commerce (stub implementation)
- **OilPatternService** - Oil patterns (stub implementation)
- **StatisticsService** - Analytics (stub implementation)

### Sample Data
The application seeds the database with:
- Admin user: `admin@leaguenite.com` / `Admin123!`
- Sample bowlers with leagues and sessions
- Sample products and oil patterns
- Test sessions with completed games

### Next Steps
1. Implement remaining service methods
2. Add comprehensive validation
3. Implement advanced statistics calculations
4. Add file upload for profile images
5. Implement push notifications
6. Add audit logging
7. Implement caching strategies

## Security

- JWT tokens with configurable expiration
- Password requirements enforced
- Role-based authorization
- SQL injection protection via Entity Framework
- CORS properly configured
- HTTPS enforcement

## Testing

Run the API and test endpoints using:
- Swagger UI (available at root URL)
- Postman collection (to be created)
- Unit tests (to be implemented)

## Deployment

For production deployment:
1. Update connection strings for production database
2. Configure proper JWT secret keys
3. Set up HTTPS certificates
4. Configure CORS for production domains
5. Set up logging and monitoring
6. Configure backup strategies

## Contributing

1. Follow C# coding conventions
2. Update API documentation for new endpoints
3. Add appropriate error handling
4. Include input validation
5. Write unit tests for new services