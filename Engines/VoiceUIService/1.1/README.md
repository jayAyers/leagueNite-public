# VoiceUIService - Multi-Service Sports Platform

## Overview
VoiceUIService is a microservice component of the LeagueNite multi-service sports platform, providing advanced voice interaction capabilities for sports applications. Built on the foundation of the existing basketball-scorer-v4 voice UI system, this service extends voice capabilities across multiple sports and integrates with the broader platform architecture.

## Architecture

### Service Port: 4006
- **Base URL**: `http://localhost:4006`
- **Health Check**: `GET /health`
- **API Documentation**: `GET /swagger`

### Core Components

#### 1. Voice Processing Engine
- **Speech Recognition**: Google Speech-to-Text / AWS Transcribe
- **Text-to-Speech**: Google Text-to-Speech / AWS Polly
- **Natural Language Processing**: OpenAI GPT-4 / Azure Language Understanding
- **Real-time Processing**: WebSocket audio streaming

#### 2. Sports Command System
- **Multi-Sport Support**: Basketball, Bowling, Soccer, Baseball
- **Context-Aware Processing**: Game state, player selection, historical patterns
- **Phonetic Matching**: Soundex algorithm for player name recognition
- **Command Templates**: Mad-lib style phrase banks

#### 3. Integration Layer
- **AuthService Integration**: User verification and session management
- **UserService Integration**: Voice preferences and personalization
- **ContentService Integration**: Real-time sports data access
- **NotificationService Integration**: Voice alerts and reminders
- **AnalyticsService Integration**: Voice interaction tracking

## Features

### Core Voice Features
- ✅ Voice command processing and interpretation
- ✅ Natural language understanding for sports queries
- ✅ Text-to-speech response generation
- ✅ Speech-to-text conversion
- ✅ Voice session management and context
- ✅ Multi-language support (English primary)

### Sports-Specific Voice Commands
- ✅ "Show me the latest scores"
- ✅ "What's the weather for tonight's game?"
- ✅ "Set a reminder for the Lakers game"
- ✅ "Who's playing in the championship?"
- ✅ "Tell me about player statistics"
- ✅ "What are today's game predictions?"

### Advanced Features
- **Multi-Modal Voice Control**: Continuous, Push-to-Talk, Hold-to-Talk modes
- **Confidence Scoring**: Multi-factor confidence algorithm
- **Noise Reduction**: Real-time audio processing and filtering
- **Player Recognition**: Phonetic matching and alias systems
- **Cross-Sport Adaptation**: Modular command architecture

## API Endpoints

### Voice Session Management
```
POST   /api/v1/voice/start-session     # Initialize voice session
POST   /api/v1/voice/process           # Process voice command
GET    /api/v1/voice/session/:id       # Get session status
POST   /api/v1/voice/end-session       # End voice session
GET    /api/v1/voice/history           # Get user voice history
POST   /api/v1/voice/preferences       # Update voice preferences
```

### Voice Processing
```
POST   /api/v1/voice/stream-audio      # Stream audio for real-time processing
POST   /api/v1/voice/process-text      # Process text commands
GET    /api/v1/voice/synthesize        # Text-to-speech conversion
```

### Sports Integration
```
GET    /api/v1/voice/sports/:sport/commands    # Get sport-specific commands
POST   /api/v1/voice/sports/:sport/learn       # Learn new commands
GET    /api/v1/voice/players/search             # Search players by voice
```

## Database Schema

### Voice Sessions
```sql
CREATE TABLE voice.sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    session_token VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    mode VARCHAR(50) NOT NULL DEFAULT 'continuous',
    language VARCHAR(10) NOT NULL DEFAULT 'en-US',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE
);
```

### Voice Interactions
```sql
CREATE TABLE voice.interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES voice.sessions(id),
    command_text TEXT NOT NULL,
    response_text TEXT,
    confidence_score DECIMAL(3,2),
    processing_time_ms INTEGER,
    audio_level DECIMAL(3,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Voice Commands
```sql
CREATE TABLE voice.commands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sport VARCHAR(50) NOT NULL,
    command_pattern TEXT NOT NULL,
    action_type VARCHAR(100) NOT NULL,
    confidence_threshold DECIMAL(3,2) DEFAULT 0.7,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Voice User Preferences
```sql
CREATE TABLE voice.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    preferred_mode VARCHAR(50) DEFAULT 'continuous',
    wake_word VARCHAR(100) DEFAULT 'hey scorer',
    language VARCHAR(10) DEFAULT 'en-US',
    voice_speed DECIMAL(3,2) DEFAULT 1.0,
    voice_volume DECIMAL(3,2) DEFAULT 0.8,
    beep_enabled BOOLEAN DEFAULT true,
    silence_timeout_ms INTEGER DEFAULT 5000,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Security & Privacy

### Voice Data Protection
- **Encryption**: AES-256 encryption for voice data at rest
- **Transit Security**: TLS 1.3 for all voice data transmission
- **User Consent**: GDPR-compliant consent management
- **Data Retention**: Configurable retention policies
- **Access Control**: Role-based access to voice data

### Privacy Features
- **Voice Anonymization**: Optional voice data anonymization
- **Local Processing**: Edge computing for sensitive commands
- **Consent Management**: Granular consent controls
- **Data Portability**: Voice data export capabilities

## Performance Requirements

### Scalability
- **Concurrent Sessions**: 1000+ concurrent voice sessions
- **Response Time**: < 500ms for voice command processing
- **Uptime**: 99.9% availability
- **Memory Usage**: Efficient voice processing memory management

### Optimization
- **Audio Compression**: Adaptive audio compression
- **Caching**: Voice command pattern caching
- **Load Balancing**: Horizontal scaling support
- **CDN Integration**: Global voice service distribution

## Development Phases

### Phase 1: Core Voice Processing ✅
- [x] Basic speech-to-text implementation
- [x] Text-to-speech response system
- [x] Voice session management
- [x] Basic command processing

### Phase 2: Sports Integration 🔄
- [ ] Sports-specific voice commands
- [ ] Real-time data integration
- [ ] Voice analytics implementation
- [ ] User preference system

### Phase 3: Advanced Features 📋
- [ ] Multi-language support
- [ ] Voice personalization
- [ ] Advanced NLP for sports
- [ ] Voice-based predictions

### Phase 4: Production Readiness 📋
- [ ] Load testing and optimization
- [ ] Security hardening
- [ ] Monitoring and alerting
- [ ] Documentation and training

## Technology Stack

### Core Technologies
- **Runtime**: .NET 8.0
- **Framework**: ASP.NET Core Web API
- **Database**: PostgreSQL with voice schema
- **Caching**: Redis for session and command caching
- **Message Queue**: RabbitMQ for async processing

### Voice Processing
- **Speech Recognition**: Google Speech-to-Text API
- **Text-to-Speech**: Google Text-to-Speech API
- **NLP**: OpenAI GPT-4 API / Azure Language Understanding
- **Audio Processing**: WebRTC / WebSocket streaming

### Integration
- **Service Discovery**: Consul / Kubernetes services
- **API Gateway**: Kong / Azure API Management
- **Monitoring**: Prometheus + Grafana
- **Logging**: Serilog + ELK Stack

## Getting Started

### Prerequisites
- .NET 8.0 SDK
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose

### Quick Start
```bash
# Clone the repository
git clone <repository-url>
cd VoiceUIService

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Start services
docker-compose up -d

# Run the application
dotnet run
```

### Configuration
```json
{
  "VoiceService": {
    "SpeechRecognition": {
      "Provider": "Google",
      "ApiKey": "your-google-api-key",
      "Language": "en-US"
    },
    "TextToSpeech": {
      "Provider": "Google",
      "Voice": "en-US-Standard-A",
      "Speed": 1.0
    },
    "NLP": {
      "Provider": "OpenAI",
      "ApiKey": "your-openai-api-key",
      "Model": "gpt-4"
    }
  },
  "Integration": {
    "AuthService": "http://localhost:4000",
    "UserService": "http://localhost:4001",
    "ContentService": "http://localhost:4004",
    "NotificationService": "http://localhost:4002"
  }
}
```

## Integration Examples

### Starting a Voice Session
```javascript
const response = await fetch('http://localhost:4006/api/v1/voice/start-session', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + authToken,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    mode: 'continuous',
    language: 'en-US',
    sport: 'basketball'
  })
});

const session = await response.json();
```

### Processing Voice Commands
```javascript
// WebSocket connection for real-time voice processing
const ws = new WebSocket(`ws://localhost:4006/api/v1/voice/stream/${session.id}`);

ws.onmessage = (event) => {
  const result = JSON.parse(event.data);
  console.log('Voice command result:', result);
};
```

## Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Implement your changes
4. Add tests for new functionality
5. Submit a pull request

### Testing
```bash
# Run unit tests
dotnet test

# Run integration tests
dotnet test --filter Category=Integration

# Run voice processing tests
dotnet test --filter Category=Voice
```

## License
This project is licensed under the MIT License - see the LICENSE file for details.

## Support
For support and questions:
- **Documentation**: [VoiceUIService Docs](https://docs.leaguenite.com/voice)
- **Issues**: [GitHub Issues](https://github.com/leaguenite/voice-service/issues)
- **Discord**: [LeagueNite Community](https://discord.gg/leaguenite) 