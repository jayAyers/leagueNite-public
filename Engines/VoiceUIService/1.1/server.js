const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 5054; // Different port to avoid conflicts

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// In-memory session storage (for demo purposes)
const sessions = new Map();

// Health check endpoint
app.get('/health', (req, res) => {
  const healthData = {
    status: 'healthy',
    service: 'VoiceUIService 1.1 Express',
    version: '1.1.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    sessions: sessions.size
  };
  
  console.log('🔍 Health check requested');
  res.json(healthData);
});

// Voice session endpoints
app.post('/api/v1.1/voice/start-session', (req, res) => {
  try {
    const { sport = 'bowling', initialContext = {} } = req.body;
    const sessionId = generateSessionId();
    
    const session = {
      sessionId,
      status: 'active',
      sport,
      createdAt: new Date().toISOString(),
      context: initialContext
    };
    
    sessions.set(sessionId, session);
    
    console.log('🎤 Voice session started:', sessionId);
    res.json(session);
  } catch (error) {
    console.error('❌ Failed to start session:', error);
    res.status(500).json({ error: 'Failed to start session' });
  }
});

app.post('/api/v1.1/voice/process', (req, res) => {
  try {
    const { sessionId, command, attemptNumber = 1, timestamp } = req.body;
    
    if (!sessions.has(sessionId)) {
      return res.status(400).json({ error: 'Invalid session ID' });
    }
    
    // Simple command processing simulation
    const result = {
      success: true,
      command,
      confidence: 0.85,
      sport: 'bowling',
      action: 'test',
      parameters: {},
      attemptNumber,
      shouldRetry: false
    };
    
    console.log('🎤 Command processed:', command);
    res.json(result);
  } catch (error) {
    console.error('❌ Failed to process command:', error);
    res.status(500).json({ error: 'Failed to process command' });
  }
});

app.post('/api/v1.1/voice/execute-with-retries', (req, res) => {
  try {
    const { sessionId, command, attemptNumber = 1 } = req.body;
    
    if (!sessions.has(sessionId)) {
      return res.status(400).json({ error: 'Invalid session ID' });
    }
    
    // Simulate sophisticated prompting pattern
    const result = {
      success: true,
      command,
      attempt: attemptNumber,
      result: {
        action: 'test',
        message: 'Command executed successfully'
      }
    };
    
    console.log('🎤 Command executed with retries:', command);
    res.json(result);
  } catch (error) {
    console.error('❌ Failed to execute command:', error);
    res.status(500).json({ error: 'Failed to execute command' });
  }
});

app.post('/api/v1.1/voice/audio/beep', (req, res) => {
  try {
    const { pattern, volume = 0.8 } = req.body;
    
    console.log('🔔 Beep requested:', pattern);
    
    // In a real implementation, this would generate audio
    res.json({ 
      success: true, 
      pattern,
      volume,
      message: 'Beep pattern processed'
    });
  } catch (error) {
    console.error('❌ Failed to play beep:', error);
    res.status(500).json({ error: 'Failed to play beep' });
  }
});

app.post('/api/v1.1/voice/end-session', (req, res) => {
  try {
    const { sessionId } = req.body;
    
    if (sessions.has(sessionId)) {
      sessions.delete(sessionId);
      console.log('🎤 Voice session ended:', sessionId);
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Failed to end session:', error);
    res.status(500).json({ error: 'Failed to end session' });
  }
});

// Utility function to generate session ID
function generateSessionId() {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log('🎤 VoiceUIService 1.1 Express starting...');
  console.log('🔗 Health check: http://localhost:' + PORT + '/health');
  console.log('📚 API Base: http://localhost:' + PORT + '/api/v1.1/voice');
  console.log('🌐 Server running on port ' + PORT);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully');
  process.exit(0);
});
