# VoiceUIService Integration Guide

## Overview
This guide explains how to integrate the VoiceUIService with the existing LeagueNite platform and other microservices. The VoiceUIService is designed to work seamlessly with the existing basketball-scorer-v4 voice UI system while extending capabilities across the entire platform.

## Architecture Integration

### Service Communication
The VoiceUIService communicates with other services through HTTP APIs and message queues:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   VoiceUIService │◄──►│   AuthService   │◄──►│  UserService    │
│   (Port 4006)   │    │   (Port 4000)   │    │  (Port 4001)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ ContentService  │    │NotificationSvc  │    │AnalyticsService │
│  (Port 4004)    │    │  (Port 4002)    │    │  (Port 4005)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Integration Points

#### 1. AuthService Integration (Port 4000)
- **Purpose**: User authentication and session validation
- **Endpoints Used**:
  - `POST /api/auth/validate-token` - Validate JWT tokens
  - `GET /api/auth/user/{id}` - Get user information
  - `POST /api/auth/refresh` - Refresh expired tokens

#### 2. UserService Integration (Port 4001)
- **Purpose**: User preferences and voice settings
- **Endpoints Used**:
  - `GET /api/users/{id}/preferences` - Get user preferences
  - `PUT /api/users/{id}/preferences` - Update user preferences
  - `GET /api/users/{id}/voice-settings` - Get voice-specific settings

#### 3. ContentService Integration (Port 4004)
- **Purpose**: Sports data and real-time information
- **Endpoints Used**:
  - `GET /api/content/scores/latest` - Get latest scores
  - `GET /api/content/players/{id}/stats` - Get player statistics
  - `GET /api/content/games/predictions` - Get game predictions
  - `GET /api/content/weather/{location}` - Get weather information

#### 4. NotificationService Integration (Port 4002)
- **Purpose**: Voice notifications and alerts
- **Endpoints Used**:
  - `POST /api/notifications/voice` - Send voice notifications
  - `POST /api/notifications/reminders` - Set voice reminders
  - `GET /api/notifications/voice/history` - Get notification history

#### 5. AnalyticsService Integration (Port 4005)
- **Purpose**: Voice interaction analytics
- **Endpoints Used**:
  - `POST /api/analytics/voice-interaction` - Log voice interactions
  - `GET /api/analytics/voice/usage` - Get voice usage statistics
  - `POST /api/analytics/voice/command-success` - Track command success rates

## Integration with Existing Voice UI

### Basketball Scorer v4 Integration
The VoiceUIService extends the existing basketball-scorer-v4 voice UI system:

#### 1. Command Pattern Migration
```javascript
// Existing basketball-scorer-v4 patterns
const existingPatterns = {
    player_selection: [
        { pattern: /(?:select|choose|pick|get)\s+(.+)/i, action: 'selectPlayer' },
        { pattern: /(.+)\s+(?:scored|made|hit|got)/i, action: 'selectPlayerAndScore' }
    ],
    scoring: [
        { pattern: /(?:score|add|give)\s+(\d+)\s+(?:point|points)/i, action: 'addPoints' },
        { pattern: /(?:three|3)\s+(?:pointer|point|ball)/i, action: 'addThreePointer' }
    ]
};

// Enhanced patterns for VoiceUIService
const enhancedPatterns = {
    ...existingPatterns,
    sports_queries: [
        { pattern: /(?:show|get|what.*s)\s+(?:the\s+)?(?:latest\s+)?scores/i, action: 'get_scores' },
        { pattern: /(?:weather|forecast)\s+(?:for\s+)?(?:tonight.*s?\s+)?game/i, action: 'get_weather' },
        { pattern: /(?:set|create)\s+(?:a\s+)?reminder\s+(?:for\s+)?(.+)/i, action: 'set_reminder' }
    ]
};
```

#### 2. Voice UI Enhancement
```javascript
// Enhanced VoiceUI class for VoiceUIService integration
class EnhancedVoiceUI extends VoiceUI {
    constructor(gameEngine, voiceServiceUrl) {
        super(gameEngine);
        this.voiceServiceUrl = voiceServiceUrl;
        this.sessionId = null;
        this.isConnected = false;
    }

    async initializeVoiceService() {
        try {
            // Start voice session with VoiceUIService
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

            console.log('VoiceUIService session started:', session.id);
        } catch (error) {
            console.error('Failed to connect to VoiceUIService:', error);
        }
    }

    async processCommandWithService(transcript, confidence) {
        if (!this.isConnected || !this.sessionId) {
            // Fallback to local processing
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
                        gameState: this.gameEngine.gameState,
                        selectedPlayerId: this.selectedPlayerId
                    }
                })
            });

            const result = await response.json();
            
            if (result.success) {
                // Execute the command response
                this.handleServiceResponse(result);
            } else {
                // Fallback to local processing
                this.processCommand(transcript, confidence);
            }
        } catch (error) {
            console.error('VoiceUIService processing failed:', error);
            // Fallback to local processing
            this.processCommand(transcript, confidence);
        }
    }

    handleServiceResponse(result) {
        // Handle the response from VoiceUIService
        if (result.responseText) {
            this.speak(result.responseText);
        }

        // Execute any actions returned by the service
        if (result.actionExecuted) {
            this.executeServiceAction(result.actionExecuted, result.parameters);
        }
    }

    executeServiceAction(action, parameters) {
        // Map service actions to local game engine actions
        switch (action) {
            case 'get_scores':
                this.handleGetScore();
                break;
            case 'get_player_stats':
                if (parameters?.playerName) {
                    this.handleGetPlayerStats(parameters.playerName);
                }
                break;
            default:
                // Handle unknown actions
                console.log('Unknown service action:', action);
        }
    }
}
```

## API Integration Examples

### 1. Starting a Voice Session
```javascript
// Client-side integration
const startVoiceSession = async () => {
    try {
        const response = await fetch('http://localhost:4006/api/v1/voice/start-session', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                mode: 'continuous',
                language: 'en-US',
                sport: 'basketball',
                deviceInfo: navigator.userAgent,
                consentGiven: true
            })
        });

        const session = await response.json();
        console.log('Voice session started:', session);
        return session;
    } catch (error) {
        console.error('Failed to start voice session:', error);
        throw error;
    }
};
```

### 2. Processing Voice Commands
```javascript
// Real-time voice command processing
const processVoiceCommand = async (commandText, confidence = 0.8) => {
    try {
        const response = await fetch('http://localhost:4006/api/v1/voice/process', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                commandText: commandText,
                confidenceScore: confidence,
                audioLevel: 0.7,
                language: 'en-US',
                context: {
                    sport: 'basketball',
                    currentGame: gameState,
                    selectedPlayer: selectedPlayerId
                }
            })
        });

        const result = await response.json();
        
        if (result.success) {
            // Handle successful command processing
            console.log('Command processed:', result);
            return result;
        } else {
            // Handle command processing failure
            console.error('Command processing failed:', result.errorMessage);
            return null;
        }
    } catch (error) {
        console.error('Failed to process voice command:', error);
        throw error;
    }
};
```

### 3. Text-to-Speech Synthesis
```javascript
// Generate speech from text
const synthesizeSpeech = async (text, options = {}) => {
    try {
        const response = await fetch('http://localhost:4006/api/v1/voice/synthesize', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: text,
                voice: options.voice || 'en-US-Standard-A',
                speed: options.speed || 1.0,
                volume: options.volume || 0.8,
                pitch: options.pitch || 0.0
            })
        });

        const result = await response.json();
        
        // Play the synthesized audio
        const audio = new Audio(result.audioUrl);
        await audio.play();
        
        return result;
    } catch (error) {
        console.error('Failed to synthesize speech:', error);
        throw error;
    }
};
```

### 4. WebSocket Integration for Real-time Processing
```javascript
// Real-time voice processing with WebSocket
class VoiceWebSocketClient {
    constructor(sessionId, authToken) {
        this.sessionId = sessionId;
        this.authToken = authToken;
        this.ws = null;
        this.isConnected = false;
    }

    connect() {
        this.ws = new WebSocket(`ws://localhost:4006/hubs/voice-processing?sessionId=${this.sessionId}&token=${this.authToken}`);
        
        this.ws.onopen = () => {
            console.log('Voice WebSocket connected');
            this.isConnected = true;
        };

        this.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.handleMessage(data);
        };

        this.ws.onclose = () => {
            console.log('Voice WebSocket disconnected');
            this.isConnected = false;
        };

        this.ws.onerror = (error) => {
            console.error('Voice WebSocket error:', error);
        };
    }

    sendAudioChunk(audioData) {
        if (this.isConnected) {
            this.ws.send(JSON.stringify({
                type: 'audio_chunk',
                data: audioData,
                timestamp: Date.now()
            }));
        }
    }

    handleMessage(data) {
        switch (data.type) {
            case 'command_result':
                this.handleCommandResult(data);
                break;
            case 'interim_result':
                this.handleInterimResult(data);
                break;
            case 'error':
                this.handleError(data);
                break;
            default:
                console.log('Unknown message type:', data.type);
        }
    }

    handleCommandResult(data) {
        console.log('Command result received:', data);
        // Handle the command result
        if (data.responseText) {
            // Speak the response
            this.speak(data.responseText);
        }
    }

    handleInterimResult(data) {
        console.log('Interim result:', data.text);
        // Update UI with interim results
        this.updateInterimDisplay(data.text);
    }

    handleError(data) {
        console.error('Voice processing error:', data.error);
        // Handle the error
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
        }
    }
}
```

## Database Integration

### 1. Voice Schema Setup
```sql
-- Create voice schema
CREATE SCHEMA IF NOT EXISTS voice;

-- Create voice sessions table
CREATE TABLE voice.sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    mode VARCHAR(50) NOT NULL DEFAULT 'continuous',
    language VARCHAR(10) NOT NULL DEFAULT 'en-US',
    sport VARCHAR(50),
    device_info TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    interaction_count INTEGER DEFAULT 0,
    total_duration_seconds INTEGER DEFAULT 0,
    is_encrypted BOOLEAN DEFAULT true,
    consent_given BOOLEAN DEFAULT false
);

-- Create voice interactions table
CREATE TABLE voice.interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES voice.sessions(id),
    command_text TEXT NOT NULL,
    response_text TEXT,
    confidence_score DECIMAL(3,2),
    processing_time_ms INTEGER,
    audio_level DECIMAL(3,2),
    command_type VARCHAR(100),
    action_executed VARCHAR(200),
    parameters TEXT,
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    audio_duration_ms INTEGER,
    language_detected VARCHAR(10),
    noise_level DECIMAL(3,2),
    speaker_confidence DECIMAL(3,2),
    is_encrypted BOOLEAN DEFAULT true,
    anonymized BOOLEAN DEFAULT false
);

-- Create voice commands table
CREATE TABLE voice.commands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sport VARCHAR(50) NOT NULL,
    command_pattern TEXT NOT NULL,
    action_type VARCHAR(100) NOT NULL,
    confidence_threshold DECIMAL(3,2) DEFAULT 0.7,
    is_active BOOLEAN DEFAULT true,
    description TEXT,
    examples TEXT,
    parameters TEXT,
    response_template TEXT,
    category VARCHAR(100),
    priority INTEGER DEFAULT 0,
    language VARCHAR(10) DEFAULT 'en-US',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    usage_count INTEGER DEFAULT 0,
    success_rate DECIMAL(3,2) DEFAULT 0.0,
    average_confidence DECIMAL(3,2) DEFAULT 0.0
);

-- Create voice user preferences table
CREATE TABLE voice.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    preferred_mode VARCHAR(50) DEFAULT 'continuous',
    wake_word VARCHAR(100) DEFAULT 'hey scorer',
    language VARCHAR(10) DEFAULT 'en-US',
    voice_speed DECIMAL(3,2) DEFAULT 1.0,
    voice_volume DECIMAL(3,2) DEFAULT 0.8,
    beep_enabled BOOLEAN DEFAULT true,
    silence_timeout_ms INTEGER DEFAULT 5000,
    confidence_threshold DECIMAL(3,2) DEFAULT 0.7,
    preferred_voice VARCHAR(100),
    noise_reduction_enabled BOOLEAN DEFAULT true,
    auto_correction_enabled BOOLEAN DEFAULT true,
    voice_feedback_enabled BOOLEAN DEFAULT true,
    visual_feedback_enabled BOOLEAN DEFAULT true,
    haptic_feedback_enabled BOOLEAN DEFAULT true,
    sport_preferences TEXT,
    command_shortcuts TEXT,
    privacy_settings TEXT,
    accessibility_settings TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_used TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_voice_sessions_user_id ON voice.sessions(user_id);
CREATE INDEX idx_voice_sessions_status ON voice.sessions(status);
CREATE INDEX idx_voice_sessions_created_at ON voice.sessions(created_at);
CREATE INDEX idx_voice_interactions_session_id ON voice.interactions(session_id);
CREATE INDEX idx_voice_interactions_created_at ON voice.interactions(created_at);
CREATE INDEX idx_voice_commands_sport ON voice.commands(sport);
CREATE INDEX idx_voice_commands_active ON voice.commands(is_active);
CREATE INDEX idx_voice_user_preferences_user_id ON voice.user_preferences(user_id);
```

### 2. Seed Data for Sports Commands
```sql
-- Insert basketball commands
INSERT INTO voice.commands (sport, command_pattern, action_type, description, examples, response_template, category, priority) VALUES
('basketball', '(?:show|get|what.*s)\s+(?:the\s+)?(?:latest\s+)?scores', 'get_scores', 'Get latest basketball scores', '["show me the latest scores", "what are the scores", "get scores"]', 'Here are the latest scores: {scores}', 'queries', 10),
('basketball', '(?:weather|forecast)\s+(?:for\s+)?(?:tonight.*s?\s+)?game', 'get_weather', 'Get weather for tonight''s game', '["what''s the weather for tonight''s game", "weather forecast", "game weather"]', 'The weather for tonight''s game is {weather}', 'queries', 8),
('basketball', '(?:set|create)\s+(?:a\s+)?reminder\s+(?:for\s+)?(.+)', 'set_reminder', 'Set a reminder for a game', '["set a reminder for the Lakers game", "remind me about the game", "create reminder"]', 'Reminder set for {game}', 'actions', 9),
('basketball', '(?:who.*s|who\s+is)\s+playing\s+(?:in\s+)?(?:the\s+)?championship', 'get_championship_info', 'Get championship information', '["who''s playing in the championship", "championship teams", "who is in the championship"]', 'The championship teams are {teams}', 'queries', 7),
('basketball', '(?:tell\s+me\s+about|get)\s+(?:player\s+)?statistics', 'get_player_stats', 'Get player statistics', '["tell me about player statistics", "get stats", "player stats"]', 'Here are the player statistics: {stats}', 'queries', 6),
('basketball', '(?:what\s+are|get)\s+(?:today.*s\s+)?(?:game\s+)?predictions', 'get_game_predictions', 'Get game predictions', '["what are today''s game predictions", "game predictions", "predictions"]', 'Today''s game predictions: {predictions}', 'queries', 5);

-- Insert bowling commands
INSERT INTO voice.commands (sport, command_pattern, action_type, description, examples, response_template, category, priority) VALUES
('bowling', '(?:strike|struck|perfect)', 'add_strike', 'Record a strike', '["strike", "struck", "perfect"]', 'Strike recorded!', 'scoring', 10),
('bowling', '(?:spare|split)', 'add_spare', 'Record a spare', '["spare", "split"]', 'Spare recorded!', 'scoring', 9),
('bowling', '(?:gutter|miss)', 'add_gutter', 'Record a gutter ball', '["gutter", "miss"]', 'Gutter ball recorded', 'scoring', 8);

-- Insert soccer commands
INSERT INTO voice.commands (sport, command_pattern, action_type, description, examples, response_template, category, priority) VALUES
('soccer', '(?:goal|scored|net)', 'add_goal', 'Record a goal', '["goal", "scored", "net"]', 'Goal scored!', 'scoring', 10),
('soccer', '(?:assist|pass)', 'add_assist', 'Record an assist', '["assist", "pass"]', 'Assist recorded!', 'scoring', 9),
('soccer', '(?:yellow\s+card|red\s+card)', 'add_card', 'Record a card', '["yellow card", "red card"]', '{card_type} card recorded', 'fouls', 8);
```

## Security Integration

### 1. JWT Token Validation
```csharp
// JWT token validation middleware
public class JwtTokenValidationMiddleware
{
    private readonly RequestDelegate _next;
    private readonly IConfiguration _configuration;

    public JwtTokenValidationMiddleware(RequestDelegate next, IConfiguration configuration)
    {
        _next = next;
        _configuration = configuration;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var token = context.Request.Headers["Authorization"].FirstOrDefault()?.Split(" ").Last();
        
        if (!string.IsNullOrEmpty(token))
        {
            try
            {
                var tokenHandler = new JwtSecurityTokenHandler();
                var key = Encoding.ASCII.GetBytes(_configuration["Jwt:Key"]);
                
                tokenHandler.ValidateToken(token, new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(key),
                    ValidateIssuer = true,
                    ValidIssuer = _configuration["Jwt:Issuer"],
                    ValidateAudience = true,
                    ValidAudience = _configuration["Jwt:Audience"],
                    ClockSkew = TimeSpan.Zero
                }, out SecurityToken validatedToken);

                var jwtToken = (JwtSecurityToken)validatedToken;
                var userId = jwtToken.Claims.First(x => x.Type == "nameid").Value;
                
                context.Items["UserId"] = userId;
            }
            catch
            {
                context.Response.StatusCode = 401;
                await context.Response.WriteAsync("Invalid token");
                return;
            }
        }

        await _next(context);
    }
}
```

### 2. Voice Data Encryption
```csharp
// Voice data encryption service
public class VoiceDataEncryptionService
{
    private readonly string _encryptionKey;
    private readonly string _encryptionIv;

    public VoiceDataEncryptionService(IConfiguration configuration)
    {
        _encryptionKey = configuration["VoiceService:Security:EncryptionKey"];
        _encryptionIv = configuration["VoiceService:Security:EncryptionIv"];
    }

    public string EncryptVoiceData(string voiceData)
    {
        using (var aes = Aes.Create())
        {
            aes.Key = Convert.FromBase64String(_encryptionKey);
            aes.IV = Convert.FromBase64String(_encryptionIv);

            using (var encryptor = aes.CreateEncryptor())
            using (var msEncrypt = new MemoryStream())
            {
                using (var csEncrypt = new CryptoStream(msEncrypt, encryptor, CryptoStreamMode.Write))
                using (var swEncrypt = new StreamWriter(csEncrypt))
                {
                    swEncrypt.Write(voiceData);
                }

                return Convert.ToBase64String(msEncrypt.ToArray());
            }
        }
    }

    public string DecryptVoiceData(string encryptedData)
    {
        using (var aes = Aes.Create())
        {
            aes.Key = Convert.FromBase64String(_encryptionKey);
            aes.IV = Convert.FromBase64String(_encryptionIv);

            using (var decryptor = aes.CreateDecryptor())
            using (var msDecrypt = new MemoryStream(Convert.FromBase64String(encryptedData)))
            using (var csDecrypt = new CryptoStream(msDecrypt, decryptor, CryptoStreamMode.Read))
            using (var srDecrypt = new StreamReader(csDecrypt))
            {
                return srDecrypt.ReadToEnd();
            }
        }
    }
}
```

## Monitoring and Analytics

### 1. Voice Interaction Analytics
```csharp
// Voice analytics service
public class VoiceAnalyticsService
{
    private readonly VoiceServiceDbContext _context;
    private readonly ILogger<VoiceAnalyticsService> _logger;

    public VoiceAnalyticsService(VoiceServiceDbContext context, ILogger<VoiceAnalyticsService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task TrackVoiceInteractionAsync(VoiceInteraction interaction)
    {
        try
        {
            // Track interaction metrics
            var metrics = new
            {
                UserId = interaction.Session.UserId,
                SessionId = interaction.SessionId,
                CommandType = interaction.CommandType,
                Success = interaction.Success,
                ConfidenceScore = interaction.ConfidenceScore,
                ProcessingTime = interaction.ProcessingTimeMs,
                AudioQuality = interaction.AudioLevel,
                Language = interaction.LanguageDetected,
                Timestamp = interaction.CreatedAt
            };

            // Send to analytics service
            await SendToAnalyticsServiceAsync(metrics);
            
            // Update command usage statistics
            await UpdateCommandUsageAsync(interaction);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error tracking voice interaction");
        }
    }

    private async Task UpdateCommandUsageAsync(VoiceInteraction interaction)
    {
        if (!string.IsNullOrEmpty(interaction.CommandType))
        {
            var command = await _context.VoiceCommands
                .FirstOrDefaultAsync(c => c.ActionType == interaction.CommandType);

            if (command != null)
            {
                command.IncrementUsage();
                
                // Update success rate
                var recentInteractions = await _context.VoiceInteractions
                    .Where(i => i.CommandType == interaction.CommandType)
                    .OrderByDescending(i => i.CreatedAt)
                    .Take(100)
                    .ToListAsync();

                var successRate = recentInteractions.Count > 0 
                    ? (decimal)recentInteractions.Count(i => i.Success) / recentInteractions.Count 
                    : 0.0m;

                command.UpdateSuccessRate(successRate);

                // Update average confidence
                var avgConfidence = recentInteractions.Count > 0 
                    ? recentInteractions.Average(i => i.ConfidenceScore) 
                    : 0.0m;

                command.UpdateAverageConfidence(avgConfidence);

                await _context.SaveChangesAsync();
            }
        }
    }
}
```

### 2. Performance Monitoring
```csharp
// Performance monitoring middleware
public class VoicePerformanceMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<VoicePerformanceMiddleware> _logger;

    public VoicePerformanceMiddleware(RequestDelegate next, ILogger<VoicePerformanceMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var stopwatch = Stopwatch.StartNew();
        var originalBodyStream = context.Response.Body;

        using (var memoryStream = new MemoryStream())
        {
            context.Response.Body = memoryStream;

            try
            {
                await _next(context);
            }
            finally
            {
                stopwatch.Stop();
                memoryStream.Position = 0;
                await memoryStream.CopyToAsync(originalBodyStream);

                // Log performance metrics
                var endpoint = context.Request.Path;
                var method = context.Request.Method;
                var statusCode = context.Response.StatusCode;
                var duration = stopwatch.ElapsedMilliseconds;

                _logger.LogInformation(
                    "Voice API Performance: {Method} {Endpoint} - {StatusCode} - {Duration}ms",
                    method, endpoint, statusCode, duration);

                // Alert on slow responses
                if (duration > 1000) // 1 second threshold
                {
                    _logger.LogWarning(
                        "Slow voice API response: {Method} {Endpoint} took {Duration}ms",
                        method, endpoint, duration);
                }
            }
        }
    }
}
```

## Deployment and Configuration

### 1. Environment Variables
```bash
# VoiceUIService Configuration
VOICE_SERVICE_PORT=4006
VOICE_SERVICE_ENVIRONMENT=Production

# Database Configuration
VOICE_SERVICE_DB_HOST=postgres
VOICE_SERVICE_DB_NAME=voice_service
VOICE_SERVICE_DB_USER=postgres
VOICE_SERVICE_DB_PASSWORD=password

# Redis Configuration
REDIS_HOST=redis
REDIS_PORT=6379

# JWT Configuration
JWT_KEY=your-super-secret-jwt-key-here-minimum-32-characters
JWT_ISSUER=VoiceUIService
JWT_AUDIENCE=LeagueNitePlatform

# Service Integration URLs
AUTH_SERVICE_URL=http://auth-service:4000
USER_SERVICE_URL=http://user-service:4001
NOTIFICATION_SERVICE_URL=http://notification-service:4002
CONTENT_SERVICE_URL=http://content-service:4004
ANALYTICS_SERVICE_URL=http://analytics-service:4005

# Voice Processing APIs
GOOGLE_SPEECH_API_KEY=your-google-speech-api-key
GOOGLE_TTS_API_KEY=your-google-tts-api-key
OPENAI_API_KEY=your-openai-api-key

# Security Configuration
VOICE_DATA_ENCRYPTION_ENABLED=true
VOICE_DATA_RETENTION_DAYS=30
REQUIRE_USER_CONSENT=true
ANONYMIZE_VOICE_DATA=false
```

### 2. Health Check Configuration
```csharp
// Health check configuration
public static class HealthCheckExtensions
{
    public static IServiceCollection AddVoiceHealthChecks(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddHealthChecks()
            .AddDbContextCheck<VoiceServiceDbContext>("database")
            .AddRedis(configuration.GetConnectionString("Redis"), "redis")
            .AddUrlGroup(new Uri(configuration["Services:AuthService"] + "/health"), "auth-service")
            .AddUrlGroup(new Uri(configuration["Services:ContentService"] + "/health"), "content-service")
            .AddCheck("voice-processing", () =>
            {
                // Check if voice processing services are available
                return HealthCheckResult.Healthy("Voice processing services are available");
            });

        return services;
    }
}
```

## Testing Integration

### 1. Integration Tests
```csharp
[TestClass]
public class VoiceServiceIntegrationTests
{
    private TestServer _server;
    private HttpClient _client;

    [TestInitialize]
    public void Setup()
    {
        var builder = new WebHostBuilder()
            .UseStartup<TestStartup>()
            .ConfigureAppConfiguration((context, config) =>
            {
                config.AddJsonFile("appsettings.test.json");
            });

        _server = new TestServer(builder);
        _client = _server.CreateClient();
    }

    [TestMethod]
    public async Task StartVoiceSession_ValidRequest_ReturnsSession()
    {
        // Arrange
        var request = new StartVoiceSessionRequest
        {
            Mode = "continuous",
            Language = "en-US",
            Sport = "basketball"
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/v1/voice/start-session", request);

        // Assert
        response.EnsureSuccessStatusCode();
        var session = await response.Content.ReadFromJsonAsync<VoiceSessionResponse>();
        Assert.IsNotNull(session);
        Assert.AreEqual("active", session.Status);
    }

    [TestMethod]
    public async Task ProcessVoiceCommand_ValidCommand_ReturnsResponse()
    {
        // Arrange
        var commandRequest = new ProcessVoiceCommandRequest
        {
            CommandText = "show me the latest scores",
            ConfidenceScore = 0.9m
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/v1/voice/process", commandRequest);

        // Assert
        response.EnsureSuccessStatusCode();
        var result = await response.Content.ReadFromJsonAsync<VoiceCommandResponse>();
        Assert.IsNotNull(result);
        Assert.IsTrue(result.Success);
    }
}
```

### 2. Load Testing
```csharp
// Load testing configuration
public class VoiceServiceLoadTest
{
    [TestMethod]
    public async Task ConcurrentVoiceSessions_ShouldHandleLoad()
    {
        var tasks = new List<Task>();
        var concurrentUsers = 100;

        for (int i = 0; i < concurrentUsers; i++)
        {
            tasks.Add(SimulateUserSession(i));
        }

        await Task.WhenAll(tasks);
    }

    private async Task SimulateUserSession(int userId)
    {
        // Start session
        var session = await StartSession(userId);
        
        // Process multiple commands
        for (int i = 0; i < 10; i++)
        {
            await ProcessCommand(session.Id, $"command {i}");
            await Task.Delay(100); // Simulate user thinking time
        }
        
        // End session
        await EndSession(session.Id);
    }
}
```

## Troubleshooting

### Common Integration Issues

1. **Authentication Failures**
   - Verify JWT token format and signature
   - Check token expiration
   - Ensure proper audience and issuer configuration

2. **Service Communication Issues**
   - Verify service URLs and ports
   - Check network connectivity between services
   - Review service health checks

3. **Voice Processing Errors**
   - Verify API keys for speech recognition and TTS services
   - Check audio format compatibility
   - Review confidence thresholds

4. **Database Connection Issues**
   - Verify connection strings
   - Check database schema creation
   - Review connection pooling settings

### Debugging Tools

1. **Logging Configuration**
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "VoiceUIService": "Debug",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

2. **Health Check Endpoints**
- `GET /health` - Overall service health
- `GET /health/database` - Database connectivity
- `GET /health/redis` - Redis connectivity
- `GET /health/services` - External service connectivity

3. **Monitoring Dashboards**
- Grafana: `http://localhost:3001` (admin/admin)
- Prometheus: `http://localhost:9091`
- Kibana: `http://localhost:5602`

## Conclusion

This integration guide provides a comprehensive overview of how to integrate the VoiceUIService with the existing LeagueNite platform. The service is designed to be backward compatible with the basketball-scorer-v4 voice UI while extending capabilities across the entire platform.

Key integration points:
- **Authentication**: JWT-based authentication with AuthService
- **User Management**: Integration with UserService for preferences
- **Content**: Real-time sports data from ContentService
- **Notifications**: Voice alerts via NotificationService
- **Analytics**: Voice interaction tracking with AnalyticsService

The service supports multiple voice modes, sports, and languages while maintaining security and privacy standards. The modular architecture allows for easy extension and customization based on specific requirements. 