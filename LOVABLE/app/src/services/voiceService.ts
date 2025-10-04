// VoiceUIService 1.1 Integration Service
// Clean implementation ready for VoiceUIService 1.1 integration

interface VoiceSession {
  sessionId: string;
  status: string;
  sport: string;
  createdAt: string;
}

interface CommandResult {
  success: boolean;
  command: string;
  confidence: number;
  sport: string;
  action?: string;
  parameters: Record<string, any>;
  attemptNumber: number;
  shouldRetry: boolean;
}

interface ExecutionResult {
  success: boolean;
  command: string;
  attempt: number;
  error?: string;
  result?: Record<string, any>;
}

class VoiceUIService {
  private baseUrl = 'http://localhost:5052'; // .NET version
  private expressUrl = 'http://localhost:5054'; // Express version
  private sessionId: string | null = null;
  private isConnected = false;
  private serviceType: 'dotnet' | 'express' | 'none' = 'none';

  constructor() {
    console.log('🎤 VoiceUIService 1.1 Integration initialized');
  }

  // Test both service versions
  async testBothServices(): Promise<{ dotnet: boolean; express: boolean }> {
    console.log('🔍 Testing both VoiceUIService versions...');
    
    const results = {
      dotnet: await this.testService(this.baseUrl, 'dotnet'),
      express: await this.testService(this.expressUrl, 'express')
    };
    
    console.log('📊 Service test results:', results);
    
    // Choose the working service
    if (results.dotnet) {
      this.serviceType = 'dotnet';
      console.log('✅ Using .NET VoiceUIService');
    } else if (results.express) {
      this.serviceType = 'express';
      this.baseUrl = this.expressUrl; // Switch to Express URL
      console.log('✅ Using Express VoiceUIService');
    } else {
      this.serviceType = 'none';
      console.log('❌ No VoiceUIService available');
    }
    
    return results;
  }

  // Test individual service
  private async testService(url: string, type: string): Promise<boolean> {
    try {
      console.log(`🔍 Testing ${type} service at: ${url}`);
      const response = await fetch(`${url}/health`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(3000)
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ ${type} service health check successful:`, data);
        return true;
      } else {
        console.error(`❌ ${type} service health check failed with status:`, response.status);
        return false;
      }
    } catch (error) {
      console.error(`❌ ${type} service health check failed:`, error);
      return false;
    }
  }

  // Health check - verify service is available
  async healthCheck(): Promise<boolean> {
    if (this.serviceType === 'none') {
      // Test both services if we haven't determined which one works
      const results = await this.testBothServices();
      return results.dotnet || results.express;
    }
    
    try {
      console.log('🔍 Testing VoiceUIService health at:', this.baseUrl);
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        // Add timeout
        signal: AbortSignal.timeout(5000)
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ VoiceUIService health check successful:', data);
        return true;
      } else {
        console.error('❌ VoiceUIService health check failed with status:', response.status);
        return false;
      }
    } catch (error) {
      console.error('❌ VoiceUIService health check failed:', error);
      console.error('🔍 Error details:', {
        message: error.message,
        type: error.constructor.name,
        url: `${this.baseUrl}/health`
      });
      return false;
    }
  }

  // Start a voice session
  async startSession(sport: string = 'bowling'): Promise<VoiceSession> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1.1/voice/start-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sport: sport,
          initialContext: {
            application: 'LOVABLE',
            timestamp: Date.now()
          }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const session: VoiceSession = await response.json();
      this.sessionId = session.sessionId;
      this.isConnected = true;

      console.log('🎤 Voice session started:', session);
      return session;
    } catch (error) {
      console.error('❌ Failed to start voice session:', error);
      throw error;
    }
  }

  // Process a voice command
  async processCommand(command: string): Promise<CommandResult> {
    if (!this.sessionId) {
      throw new Error('No active voice session');
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/v1.1/voice/process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: this.sessionId,
          command: command,
          attemptNumber: 1,
          timestamp: Date.now()
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: CommandResult = await response.json();
      console.log('🎤 Command processed:', result);
      return result;
    } catch (error) {
      console.error('❌ Failed to process command:', error);
      throw error;
    }
  }

  // Execute command with retry logic (sophisticated prompting pattern)
  async executeWithRetries(command: string, maxAttempts: number = 3): Promise<ExecutionResult> {
    if (!this.sessionId) {
      throw new Error('No active voice session');
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/v1.1/voice/execute-with-retries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: this.sessionId,
          command: command,
          attemptNumber: 1
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: ExecutionResult = await response.json();
      console.log('🎤 Command executed with retries:', result);
      return result;
    } catch (error) {
      console.error('❌ Failed to execute command with retries:', error);
      throw error;
    }
  }

  // Play beep pattern
  async playBeep(pattern: 'single' | 'double' | 'triple' | 'wrongAnswer' | 'exit'): Promise<void> {
    try {
      const beepPatterns = {
        single: { frequency: 800, duration: 0.3, count: 1 },
        double: { frequency: 800, duration: 0.1, count: 2 },
        triple: { frequency: 800, duration: 0.1, count: 3 },
        wrongAnswer: { frequency: 400, duration: 0.8, count: 1 },
        exit: { frequency: 400, duration: 1.2, count: 1 }
      };

      const response = await fetch(`${this.baseUrl}/api/v1.1/voice/audio/beep`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pattern: beepPatterns[pattern],
          volume: 0.8
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('🔔 Beep played:', pattern);
    } catch (error) {
      console.error('❌ Failed to play beep:', error);
      // Fallback to local beep if service unavailable
      this.playLocalBeep(pattern);
    }
  }

  // Fallback local beep implementation
  private playLocalBeep(pattern: string): void {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      const patterns = {
        single: { frequency: 800, duration: 300 },
        double: { frequency: 800, duration: 100 },
        triple: { frequency: 800, duration: 100 },
        wrongAnswer: { frequency: 400, duration: 800 },
        exit: { frequency: 400, duration: 1200 }
      };

      const config = patterns[pattern as keyof typeof patterns];
      oscillator.frequency.setValueAtTime(config.frequency, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + config.duration / 1000);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + config.duration / 1000);

      console.log('🔔 Local beep played:', pattern);
    } catch (error) {
      console.error('❌ Failed to play local beep:', error);
    }
  }

  // End the voice session
  async endSession(): Promise<void> {
    if (!this.sessionId) {
      return;
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/v1.1/voice/end-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: this.sessionId
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('🎤 Voice session ended');
      this.sessionId = null;
      this.isConnected = false;
    } catch (error) {
      console.error('❌ Failed to end voice session:', error);
    }
  }

  // Get connection status
  getConnectionStatus(): boolean {
    return this.isConnected && this.sessionId !== null;
  }

  // Get current session ID
  getCurrentSessionId(): string | null {
    return this.sessionId;
  }

  // Get service type
  getServiceType(): string {
    return this.serviceType;
  }
}

// Create singleton instance
const voiceService = new VoiceUIService();

export default voiceService;
export type { VoiceSession, CommandResult, ExecutionResult };
