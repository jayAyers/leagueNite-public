# VoiceUIService Quick Start Guide

## Overview
This guide will help you get the VoiceUIService up and running in under 10 minutes. The service is designed to integrate with the existing LeagueNite platform and extend voice capabilities across multiple sports.

## Prerequisites

### Required Software
- [Docker](https://docs.docker.com/get-docker/) (v20.10+)
- [Docker Compose](https://docs.docker.com/compose/install/) (v2.0+)
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) (for development)

### API Keys (Optional for testing)
- Google Speech-to-Text API Key
- Google Text-to-Speech API Key
- OpenAI API Key

## Quick Start (5 minutes)

### 1. Clone and Setup
```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd VoiceUIService

# Create environment file
cp .env.example .env
```

### 2. Configure Environment
Edit the `.env` file with your settings:
```bash
# Basic Configuration
VOICE_SERVICE_PORT=4006
VOICE_SERVICE_ENVIRONMENT=Development

# Database (defaults work for local development)
VOICE_SERVICE_DB_HOST=postgres
VOICE_SERVICE_DB_NAME=voice_service
VOICE_SERVICE_DB_USER=postgres
VOICE_SERVICE_DB_PASSWORD=password

# Redis
REDIS_HOST=redis
REDIS_PORT=6379

# JWT (generate a secure key for production)
JWT_KEY=your-super-secret-jwt-key-here-minimum-32-characters
JWT_ISSUER=VoiceUIService
JWT_AUDIENCE=LeagueNitePlatform

# Service URLs (update these to match your setup)
AUTH_SERVICE_URL=http://localhost:4000
USER_SERVICE_URL=http://localhost:4001
NOTIFICATION_SERVICE_URL=http://localhost:4002
CONTENT_SERVICE_URL=http://localhost:4004
ANALYTICS_SERVICE_URL=http://localhost:4005

# Voice Processing APIs (optional for testing)
GOOGLE_SPEECH_API_KEY=your-google-speech-api-key
GOOGLE_TTS_API_KEY=your-google-tts-api-key
OPENAI_API_KEY=your-openai-api-key
```

### 3. Start Services
```bash
# Start all services with Docker Compose
docker-compose up -d

# Check service status
docker-compose ps
```

### 4. Verify Installation
```bash
# Check if the service is running
curl http://localhost:4006/health

# Expected response:
# {
#   "status": "Healthy",
#   "checks": {
#     "database": "Healthy",
#     "redis": "Healthy"
#   }
# }
```

### 5. Access Services
- **VoiceUIService API**: http://localhost:4006
- **API Documentation**: http://localhost:4006/swagger
- **Grafana Dashboard**: http://localhost:3001 (admin/admin)
- **Prometheus**: http://localhost:9091
- **Kibana**: http://localhost:5602

## Testing the Service

### 1. Start a Voice Session
```bash
curl -X POST http://localhost:4006/api/v1/voice/start-session \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "mode": "continuous",
    "language": "en-US",
    "sport": "basketball",
    "consentGiven": true
  }'
```

### 2. Process a Voice Command
```bash
curl -X POST http://localhost:4006/api/v1/voice/process \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "commandText": "show me the latest scores",
    "confidenceScore": 0.9,
    "audioLevel": 0.8,
    "language": "en-US"
  }'
```

### 3. Test Text-to-Speech
```bash
curl -X POST http://localhost:4006/api/v1/voice/synthesize \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "text": "Hello, this is a test of the voice service",
    "voice": "en-US-Standard-A",
    "speed": 1.0,
    "volume": 0.8
  }'
```

## Integration with Existing Voice UI

### 1. Update Basketball Scorer v4
Add this code to your existing `VoiceUI.js`:

```javascript
// Enhanced VoiceUI with VoiceUIService integration
class EnhancedVoiceUI extends VoiceUI {
    constructor(gameEngine, voiceServiceUrl = 'http://localhost:4006') {
        super(gameEngine);
        this.voiceServiceUrl = voiceServiceUrl;
        this.sessionId = null;
        this.isConnected = false;
    }

    async initializeVoiceService() {
        try {
            const response = await fetch(`${this.voiceServiceUrl}/api/v1/voice/start-session`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    mode: this.isPushToTalk ? 'push-to-talk' : 'continuous',
                    language: 'en-US',
                    sport: 'basketball'
                })
            });

            const session = await response.json();
            this.sessionId = session.id;
            this.isConnected = true;
            console.log('VoiceUIService connected:', session.id);
        } catch (error) {
            console.error('VoiceUIService connection failed:', error);
        }
    }

    async processCommandWithService(transcript, confidence) {
        if (!this.isConnected) {
            return this.processCommand(transcript, confidence);
        }

        try {
            const response = await fetch(`${this.voiceServiceUrl}/api/v1/voice/process`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.getAuthToken()}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    commandText: transcript,
                    confidenceScore: confidence,
                    sessionId: this.sessionId,
                    context: {
                        sport: 'basketball',
                        gameState: this.gameEngine.gameState
                    }
                })
            });

            const result = await response.json();
            
            if (result.success) {
                this.handleServiceResponse(result);
            } else {
                this.processCommand(transcript, confidence);
            }
        } catch (error) {
            console.error('VoiceUIService processing failed:', error);
            this.processCommand(transcript, confidence);
        }
    }

    handleServiceResponse(result) {
        if (result.responseText) {
            this.speak(result.responseText);
        }
    }

    getAuthToken() {
        // Implement your authentication token retrieval
        return localStorage.getItem('authToken') || '';
    }
}

// Usage
const enhancedVoiceUI = new EnhancedVoiceUI(gameEngine);
await enhancedVoiceUI.initializeVoiceService();
```

### 2. Test Integration
```javascript
// Test the enhanced voice UI
enhancedVoiceUI.processCommandWithService("show me the latest scores", 0.9);
```

## Development Setup

### 1. Local Development
```bash
# Install dependencies
dotnet restore

# Run migrations
dotnet ef database update

# Start the service
dotnet run

# Run tests
dotnet test
```

### 2. Database Setup
```bash
# Create database schema
psql -h localhost -p 5433 -U postgres -d voice_service -f scripts/schema.sql

# Seed initial data
psql -h localhost -p 5433 -U postgres -d voice_service -f scripts/seed-data.sql
```

### 3. Monitoring Setup
```bash
# Start monitoring stack
docker-compose -f docker-compose.monitoring.yml up -d

# Access monitoring tools
# Grafana: http://localhost:3001 (admin/admin)
# Prometheus: http://localhost:9091
# Kibana: http://localhost:5602
```

## Common Commands

### Service Management
```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f voice-service

# Restart a specific service
docker-compose restart voice-service

# Scale services
docker-compose up -d --scale voice-service=3
```

### Database Operations
```bash
# Backup database
docker exec voice-postgres pg_dump -U postgres voice_service > backup.sql

# Restore database
docker exec -i voice-postgres psql -U postgres voice_service < backup.sql

# Reset database
docker-compose down -v
docker-compose up -d postgres
```

### Health Checks
```bash
# Check service health
curl http://localhost:4006/health

# Check database connectivity
curl http://localhost:4006/health/database

# Check Redis connectivity
curl http://localhost:4006/health/redis

# Check external services
curl http://localhost:4006/health/services
```

## Troubleshooting

### Common Issues

1. **Service won't start**
   ```bash
   # Check logs
   docker-compose logs voice-service
   
   # Check port conflicts
   netstat -tulpn | grep 4006
   
   # Restart with clean state
   docker-compose down -v
   docker-compose up -d
   ```

2. **Database connection issues**
   ```bash
   # Check database status
   docker-compose logs postgres
   
   # Test connection
   docker exec voice-postgres pg_isready -U postgres
   
   # Reset database
   docker-compose down -v
   docker-compose up -d postgres
   ```

3. **Authentication errors**
   ```bash
   # Check JWT configuration
   echo $JWT_KEY
   
   # Generate new JWT key
   openssl rand -base64 32
   ```

4. **Voice processing not working**
   ```bash
   # Check API keys
   echo $GOOGLE_SPEECH_API_KEY
   echo $OPENAI_API_KEY
   
   # Test voice processing
   curl -X POST http://localhost:4006/api/v1/voice/process-text \
     -H "Content-Type: application/json" \
     -d '{"text": "test command"}'
   ```

### Performance Issues

1. **Slow response times**
   ```bash
   # Check resource usage
   docker stats
   
   # Scale services
   docker-compose up -d --scale voice-service=2
   
   # Check logs for errors
   docker-compose logs voice-service | grep ERROR
   ```

2. **High memory usage**
   ```bash
   # Check memory usage
   docker stats --no-stream
   
   # Restart services
   docker-compose restart
   
   # Increase memory limits in docker-compose.yml
   ```

## Next Steps

### 1. Production Deployment
- Update environment variables for production
- Configure SSL certificates
- Set up monitoring and alerting
- Configure backup strategies

### 2. Customization
- Add new sports and commands
- Customize voice responses
- Implement custom authentication
- Add additional integrations

### 3. Scaling
- Configure load balancing
- Set up auto-scaling
- Implement caching strategies
- Optimize database queries

### 4. Security
- Implement proper authentication
- Configure voice data encryption
- Set up audit logging
- Configure access controls

## Support

### Documentation
- [Full Integration Guide](INTEGRATION_GUIDE.md)
- [API Documentation](http://localhost:4006/swagger)
- [Architecture Overview](README.md)

### Community
- [GitHub Issues](https://github.com/leaguenite/voice-service/issues)
- [Discord Community](https://discord.gg/leaguenite)
- [Documentation](https://docs.leaguenite.com/voice)

### Getting Help
1. Check the troubleshooting section above
2. Review the logs: `docker-compose logs voice-service`
3. Check the health endpoints
4. Search existing issues on GitHub
5. Ask for help in the Discord community

## License
This project is licensed under the MIT License - see the LICENSE file for details. 