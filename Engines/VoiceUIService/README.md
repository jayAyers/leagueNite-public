# VoiceUIService

Advanced voice interaction system with sophisticated prompting pattern for sports applications.

## 📁 **Directory Structure**

```
VoiceUIService/
├── 1.0/          # Version 1.0 (preserved for patent purposes)
├── 1.1/          # Current version with sophisticated prompting pattern
└── README.md     # This file
```

## 🎯 **Current Version: 1.1**

The **VoiceUIService 1.1** implements the sophisticated prompting pattern with:

- **Sophisticated Prompting Pattern**: Press Button → Single Beep → Wait 3s → Speak → Double Beep → Process → Success (Triple Beep) / Retry (Wrong Answer Beep) / Exit (Exit Beep)
- **Audio Feedback System**: 5 distinct beep patterns for user guidance
- **Sport-Specific Commands**: Bowling and basketball command processing
- **Session Management**: Context preservation and retry logic
- **Confidence Scoring**: 0.0-1.0 confidence levels with fallback mechanisms

## 🚀 **Quick Start**

```bash
# Navigate to version 1.1
cd VoiceUIService/1.1

# Run the service
dotnet run

# Service will be available at http://localhost:4007
# Swagger documentation at http://localhost:4007/swagger
```

## 📚 **Documentation**

- **1.1/README.md** - Complete implementation guide
- **1.1/COMMAND_REFERENCE.md** - All supported voice commands
- **1.1/INTEGRATION_GUIDE.md** - Frontend integration examples
- **1.1/DEVELOPMENT_SUMMARY.md** - Technical implementation details

## 🎤 **API Endpoints**

- `POST /api/v1.1/voice/start-session` - Initialize voice session
- `POST /api/v1.1/voice/process` - Process voice command
- `POST /api/v1.1/voice/execute-with-retries` - Execute with retry logic
- `GET /health` - Health check
- `GET /swagger` - API documentation

## 🏆 **Features**

- ✅ **Sophisticated Prompting Pattern** (exact implementation from basketball-scorer-v4)
- ✅ **Audio Feedback System** (5 beep patterns)
- ✅ **3-Attempt Retry Logic** with proper audio feedback
- ✅ **Bowling Commands** (player selection, score entry, game navigation)
- ✅ **Basketball Commands** (player selection, scoring, game control)
- ✅ **Confidence-Based Processing** with fallback mechanisms
- ✅ **Session Management** and context preservation
- ✅ **Comprehensive API** with Swagger documentation

---

*VoiceUIService - Where voice meets sophistication* 🎯
