import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Wifi, WifiOff, Eye, EyeOff, Moon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { useVoiceSettings } from '@/contexts/VoiceSettingsContext';
// import voiceService from '@/services/voiceService'; // Disabled for development

// Import the working voice functionality
declare global {
  interface Window {
    VoiceUIService: any;
    voiceService: any;
  }
}

interface VoiceUIProps {
  onCommand?: (command: string, confidence: number) => void;
  onScoreUpdate?: (playerId: string, gameIndex: number, score: number) => void;
  onPlayerSelect?: (playerName: string) => void; // playerName can be empty string to deselect
  availablePlayers?: string[]; // List of available player names for voice commands
  playerData?: { id: string; name: string }[]; // Full player data with IDs and names
  className?: string;
  showPrompt?: boolean; // New prop to control prompt visibility
  onPromptToggle?: (show: boolean) => void; // Callback for prompt toggle
  compact?: boolean; // New prop for compact mode
}

// Command type definitions with their clause structures
interface CommandClause {
  type: 'player' | 'game' | 'score' | 'custom';
  prompt: string;
  validator?: (input: string, context: any) => boolean;
  onSuccess?: (input: string, context: any) => void;
  alternatives?: {
    commands: string[];
    action: (input: string, context: any) => void;
    description: string;
  }[];
}

interface CommandType {
  name: string;
  clauses: CommandClause[];
}

// Define available command types
const COMMAND_TYPES: { [key: string]: CommandType } = {
  CHANGE_SCORE: {
    name: 'Change Score',
    clauses: [
      {
        type: 'player',
        prompt: 'Select a player',
        onSuccess: (player, context) => {
          context.selectedPlayer = player;
          context.onPlayerSelect?.(player);
        },
        alternatives: [
          {
            commands: ['next player', 'next', 'skip player'],
            action: (input, context) => {
              console.log('🔄 Moving to next player');
              // This would need to be implemented with player cycling logic
            },
            description: 'Move to next player'
          }
        ]
      },
      {
        type: 'game',
        prompt: 'Select a game (1-10)',
        onSuccess: (game, context) => {
          context.selectedGame = parseInt(game) - 1;
        },
        alternatives: [
          {
            commands: ['game 1', 'game 2', 'game 3', 'game 4', 'game 5', 'game 6', 'game 7', 'game 8', 'game 9', 'game 10'],
            action: (input, context) => {
              const gameNum = parseInt(input.replace('game ', ''));
              context.selectedGame = gameNum - 1;
              console.log(`🎯 Direct game selection: Game ${gameNum}`);
            },
            description: 'Direct game selection (e.g., "Game 1: 200")'
          },
          {
            commands: ['game 1:', 'game 2:', 'game 3:', 'game 4:', 'game 5:', 'game 6:', 'game 7:', 'game 8:', 'game 9:', 'game 10:'],
            action: (input, context) => {
              // Handle "Game 1: 200" format - extract both game and score
              const match = input.match(/game\s+(\d+):\s*(\d+)/);
              if (match) {
                const gameNum = parseInt(match[1]);
                const score = parseInt(match[2]);
                context.selectedGame = gameNum - 1;
                console.log(`🎯 Game ${gameNum}: ${score} - Processing score directly`);
                
                // Process the score immediately
                if (score >= 0 && score <= 300) {
                  context.onScoreUpdate?.(context.selectedPlayer, context.selectedGame, score);
                  console.log(`✅ Score ${score} entered for Game ${gameNum}`);
                }
              }
            },
            description: 'Direct game and score entry (e.g., "Game 1: 200")'
          },
          {
            commands: ['select player', 'choose player', 'pick player'],
            action: (input, context) => {
              console.log('🔄 Returning to player selection');
              // Reset to player selection
              context.selectedPlayer = null;
            },
            description: 'Return to player selection'
          }
        ]
      },
      {
        type: 'score',
        prompt: 'Enter score (0-300)',
        onSuccess: (score, context) => {
          const numScore = parseInt(score);
          console.log(`🎯 Updating score: Player=${context.selectedPlayer}, Game=${context.selectedGame}, Score=${numScore}`);
          context.onScoreUpdate?.(context.selectedPlayer, context.selectedGame, numScore);
          
          // After successful score entry, check if we should stay active for alternatives
          // Don't complete the command if there are alternatives available
          console.log(`🔄 Score entered successfully, staying active for alternatives`);
        },
        alternatives: [
          {
            commands: ['strike', 'spare', 'gutter', 'zero'],
            action: (input, context) => {
              let score = 0;
              if (input === 'strike') score = 300;
              else if (input === 'spare') score = 200;
              else if (input === 'gutter' || input === 'zero') score = 0;
              
              console.log(`🎯 Bowling term: ${input} = ${score}`);
              context.onScoreUpdate?.(context.selectedPlayer, context.selectedGame, score);
            },
            description: 'Bowling terms (strike, spare, gutter)'
          },
          {
            commands: ['game 1', 'game 2', 'game 3', 'game 4', 'game 5', 'game 6', 'game 7', 'game 8', 'game 9', 'game 10'],
            action: (input, context) => {
              const gameNum = parseInt(input.replace('game ', ''));
              context.selectedGame = gameNum - 1;
              console.log(`🎯 Switching to Game ${gameNum} for ${context.selectedPlayer}`);
              // Update the voice state through the service if available
              if (context.setVoiceState) {
                context.setVoiceState(prev => ({ ...prev, selectedGame: gameNum - 1, mode: 'entering_score' }));
              }
              // Also update the service context
              if (context.service) {
                context.service.commandContext.selectedGame = gameNum - 1;
              }
            },
            description: 'Switch to different game (e.g., "Game 2")'
          },
          {
            commands: ['next player', 'next', 'skip player'],
            action: (input, context) => {
              console.log('🔄 Moving to next player after score entry');
              // This would need to be implemented with player cycling logic
            },
            description: 'Move to next player'
          }
        ]
      }
    ]
  }
};

// Voice command state management
interface VoiceState {
  mode: 'idle' | 'selecting_player' | 'selecting_game' | 'entering_score' | 'complete';
  selectedPlayer: string | null;
  selectedGame: number | null;
  currentClause: number;
  maxClauses: number;
  activeCommand: CommandType | null;
  commandContext: any; // Stores data between clauses
}

const VoiceUI: React.FC<VoiceUIProps> = ({
  onCommand,
  onScoreUpdate,
  onPlayerSelect,
  availablePlayers = [],
  playerData = [],
  className = '',
  showPrompt = true, // Default to showing prompt
  onPromptToggle,
  compact = false
}) => {
  // TEMPORARY: Disable SignalR cross-device sync for pristine VoiceUI testing
  const SIGNALR_DISABLED = true;
  const { effectiveSettings: voiceSettings } = useVoiceSettings();
  const [isListening, setIsListening] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [currentCommand, setCurrentCommand] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [voiceUIService, setVoiceUIService] = useState<any>(null);
  const [isSleeping, setIsSleeping] = useState(false);
  
  // Helper function to get player ID from player name
  const getPlayerId = (playerName: string): string | null => {
    const player = playerData.find(p => {
      const playerNameLower = p.name.toLowerCase();
      const searchNameLower = playerName.toLowerCase();
      
      // Try exact match first
      if (playerNameLower === searchNameLower) return true;
      
      // Try partial match - check if search terms are contained in player name
      const searchTerms = searchNameLower.split(' ');
      return searchTerms.every(term => 
        term.length > 1 && playerNameLower.includes(term)
      );
    });
    
    return player?.id || null;
  };

  // Function to put VoiceUI to sleep after successful score entry
  const putToSleep = () => {
    console.log('😴 VoiceUI going to sleep after successful score entry');
    setIsSleeping(true);
    setCurrentCommand('');
    setIsListening(false);
    setIsProcessing(false);
    
    // Reset voice state
    if (voiceUIService) {
      voiceUIService.resetVoiceState();
    }
    
    // Wake up after 3 seconds
    setTimeout(() => {
      console.log('😴 VoiceUI waking up');
      setIsSleeping(false);
    }, 3000);
  };

  // Function to automatically cancel/close the dialog after successful score entry
  const autoCancel = () => {
    console.log('🚫 Auto-canceling dialog after successful score entry');
    // Simulate clicking the Cancel button
    resetVoiceState();
    setCurrentCommand('');
    setIsListening(false);
    setIsProcessing(false);
  };
  const [showVoiceStatus, setShowVoiceStatus] = useState(false);
  const [isMirroring, setIsMirroring] = useState(false); // view-only mirrored overlay
  
  // NEW: Persistence keys and idle controller
  const STORAGE_KEY = 'voiceUI.clauseState.v1';
  const IDLE_TIMEOUT_MS = voiceSettings.idleTimeoutMs || 60000; // configurable inactivity
  const lastActiveRef = useRef<number>(Date.now());
  const idleTimerRef = useRef<number | null>(null);
  const [hasSavedState, setHasSavedState] = useState(false);
  const [showResumeBanner, setShowResumeBanner] = useState(false);
  const voiceHubRef = useRef<any>(null);
  
  // Ensure SignalR script is available (dev-friendly via CDN)
  const ensureSignalR = async (): Promise<void> => {
    if ((window as any).signalR) return;
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@microsoft/signalr@8.0.7/dist/browser/signalr.min.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load SignalR script'));
      document.head.appendChild(script);
    });
  };
  
  // NEW: Voice state management for multi-clause system
  const [voiceState, setVoiceState] = useState<VoiceState>({
    mode: 'idle',
    selectedPlayer: null,
    selectedGame: null,
    currentClause: 0,
    maxClauses: 0, // Will be set based on active command
    activeCommand: null,
    commandContext: {}
  });

  // NEW: Interactive prompt state
  const [interimResult, setInterimResult] = useState<string>('');
  const [localShowPrompt, setLocalShowPrompt] = useState(showPrompt || voiceSettings.showPrompt);

  // Update local prompt state when prop or settings change
  useEffect(() => {
    setLocalShowPrompt(showPrompt || voiceSettings.showPrompt);
  }, [showPrompt, voiceSettings.showPrompt]);

  // NEW: Rehydrate saved clause state on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.voiceState) {
          setVoiceState((prev) => ({ ...prev, ...parsed.voiceState }));
          if (parsed.interimResult) setInterimResult(parsed.interimResult);
          setHasSavedState(true);
          setShowResumeBanner(true);
          console.log('🧠 Rehydrated voice state from storage');
        }
      }
    } catch (e) {
      console.warn('Failed to rehydrate voice state', e);
    }
  }, []);

  // NEW: Persist clause state on changes
  useEffect(() => {
    try {
      const payload = {
        version: 1,
        voiceState,
        interimResult,
        ts: Date.now()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setHasSavedState(voiceState.mode !== 'idle' && (voiceState.currentClause ?? 0) > 0);
      // Emit lightweight cross-device update if hub connected (disabled for testing)
      if (!SIGNALR_DISABLED && voiceSettings.crossDeviceSyncEnabled && voiceHubRef.current && voiceHubRef.current.invoke) {
        const stateEvent = {
          currentClause: voiceState.currentClause,
          selectedPlayer: voiceState.selectedPlayer,
          selectedGame: voiceState.selectedGame,
          mode: voiceState.mode,
          interim: interimResult
        };
        console.log('📡 Sending BroadcastClauseUpdate', stateEvent);
        voiceHubRef.current.invoke('BroadcastClauseUpdate', stateEvent).catch((e: any) => {
          console.warn('📡 BroadcastClauseUpdate failed', e);
        });
      }
    } catch (e) {
      console.warn('Failed to persist voice state', e);
    }
  }, [voiceState, interimResult]);

  // NEW: Idle/sleep controller - monitor activity
  const markActive = () => { lastActiveRef.current = Date.now(); };

  useEffect(() => {
    // activity sources: listening/processing changes and interim results
    markActive();
  }, [isListening, isProcessing]);

  useEffect(() => {
    if (interimResult) markActive();
  }, [interimResult]);

  useEffect(() => {
    // Start an interval to check for idle state
    const id = window.setInterval(() => {
      const idleMs = Date.now() - lastActiveRef.current;
      if (!isListening && voiceState.mode !== 'idle' && idleMs > IDLE_TIMEOUT_MS) {
        // Enter sleep: keep context persisted, show resume banner
        setShowResumeBanner(true);
      }
    }, 3000);
    idleTimerRef.current = id as unknown as number;
    return () => { if (idleTimerRef.current) window.clearInterval(idleTimerRef.current); };
  }, [isListening, voiceState.mode]);

  // Minimal SignalR voice hub wiring (cross-device)
  useEffect(() => {
    // Early exit if SignalR is temporarily disabled for testing
    if (SIGNALR_DISABLED) {
      console.log('🔇 VoiceHub: SignalR temporarily disabled for pristine VoiceUI testing');
      return;
    }
    
    // Early exit if cross-device sync is disabled
    if (!voiceSettings.crossDeviceSyncEnabled) {
      console.log('🔇 VoiceHub: Cross-device sync is disabled');
      return;
    }
    
    // Check if user is authenticated before trying to connect
    const authToken = localStorage.getItem('authToken');
    if (!authToken || authToken === '' || authToken === 'undefined' || authToken === 'null') {
      console.log('⚠️ VoiceHub: No valid auth token available, skipping SignalR connection');
      return;
    }
    
    // Validate token format (should be a JWT)
    const tokenParts = authToken.split('.');
    if (tokenParts.length !== 3) {
      console.log('⚠️ VoiceHub: Invalid token format (not a JWT), skipping SignalR connection');
      localStorage.removeItem('authToken'); // Clean up invalid token
      return;
    }
    
    // Check if token is expired
    try {
      const payload = JSON.parse(atob(tokenParts[1]));
      const exp = payload.exp;
      if (exp && exp * 1000 < Date.now()) {
        console.log('⚠️ VoiceHub: Auth token is expired, skipping SignalR connection');
        localStorage.removeItem('authToken'); // Clean up expired token
        return;
      }
    } catch (e) {
      console.log('⚠️ VoiceHub: Failed to parse token, skipping SignalR connection');
      return;
    }

    let connection: any;
    let cancelled = false;
    
    (async () => {
      try {
        await ensureSignalR();
        const signalR: any = (window as any).signalR;
        if (!signalR) {
          console.log('⚠️ VoiceHub: SignalR library not available');
          return;
        }
        
        const { getApiUrl } = await import('@/lib/apiConfig');
        const hubUrl = await getApiUrl('/hubs/voice');
        
        console.log('🔌 VoiceHub: Attempting to connect to', hubUrl, 'with token:', authToken.substring(0, 20) + '...');

        connection = new signalR.HubConnectionBuilder()
          .withUrl(hubUrl, {
            accessTokenFactory: () => authToken
          })
          .withAutomaticReconnect()
          .build();

        connection.on('VoiceClauseUpdated', (payload: any) => {
          console.log('📥 VoiceClauseUpdated received', payload);
          // Mirror the overlay without taking the mic; offer resume/take-control
          if (!isListening) {
            setIsMirroring(true);
            setShowResumeBanner(true);
            try {
              const merged = {
                version: 1,
                voiceState: {
                  ...voiceState,
                  currentClause: payload?.state?.currentClause || 0,
                  selectedPlayer: payload?.state?.selectedPlayer || null,
                  selectedGame: (payload?.state?.selectedGame ?? null),
                  mode: payload?.state?.mode || 'idle'
                },
                interimResult: payload?.state?.interim || ''
              };
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
              // Immediately reflect in-memory so UI shows the mirrored step
              setVoiceState(prev => ({
                ...prev,
                currentClause: merged.voiceState.currentClause,
                selectedPlayer: merged.voiceState.selectedPlayer,
                selectedGame: merged.voiceState.selectedGame,
                mode: merged.voiceState.mode,
              }));
            } catch {}
            // Optional auto-take-control based on setting
            if (voiceSettings.autoTakeControlOnSync) {
              console.log('🤝 Auto-take-control enabled; starting listening');
              setIsMirroring(false);
              setShowResumeBanner(false);
              toggleListening();
            }
          }
        });

        await connection.start();
        if (!cancelled) {
          voiceHubRef.current = connection;
          console.log('✅ VoiceHub connected', hubUrl);
        }
      } catch (e) {
        console.warn('⚠️ VoiceHub connection failed', e);
      }
    })();
    return () => {
      cancelled = true;
      if (connection && connection.stop) connection.stop();
    };
  }, [voiceSettings.crossDeviceSyncEnabled]);

  // Resume/discard handlers
  const handleResume = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.voiceState) {
          setVoiceState(prev => ({
            ...prev,
            ...parsed.voiceState,
          }));
          if (parsed?.interimResult) setInterimResult(parsed.interimResult);
        }
      }
    } catch {}
    setShowResumeBanner(false);
    // Auto-start listening and resume from the saved clause
    setTimeout(() => toggleListening(), 0);
  };
  const handleDiscard = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    setHasSavedState(false);
    setShowResumeBanner(false);
    // Reset view-only state; do not toggle device listening here
    setVoiceState(prev => ({ ...prev, mode: 'idle', selectedPlayer: null, selectedGame: null, currentClause: 0, maxClauses: 0, activeCommand: null, commandContext: {} }));
    setInterimResult('');
  };

  // Generate dynamic prompt based on current voice state
  const generatePrompt = () => {
    if (!localShowPrompt) return null;

    // Different prompts based on current state
    let prompt = '';
    let alternatives = '';
    
    switch (voiceState.mode) {
      case 'idle':
        prompt = "Say: Select {Player}";
        alternatives = "Or: Next Player";
        break;
      case 'selecting_player':
        prompt = "Say: Select {Player}";
        alternatives = "Or: Next Player";
        break;
      case 'selecting_game':
        prompt = `${voiceState.selectedPlayer} - Say: Game {Game Number}`;
        alternatives = "Or: Game 1: 200, Select Player";
        break;
      case 'entering_score':
        prompt = `${voiceState.selectedPlayer} - Game ${voiceState.selectedGame! + 1} - Say: Score {Score}`;
        alternatives = "Or: Strike, Spare, Gutter, Game 2, Next Player";
        break;
      default:
        prompt = "Say: Select {Player}. {Game Number}. {Score}";
    }
    
    // Fill in known values
    if (voiceState.selectedPlayer) {
      prompt = prompt.replace('{Player}', voiceState.selectedPlayer);
    }
    
    if (voiceState.selectedGame !== null) {
      prompt = prompt.replace('{Game Number}', `${voiceState.selectedGame + 1}`);
    }
    
    // Fill in score from interim results
    if (interimResult && voiceState.mode === 'entering_score') {
      const scoreMatch = interimResult.match(/\d+/);
      if (scoreMatch) {
        prompt = prompt.replace('{Score}', scoreMatch[0]);
      }
    }
    
    return { prompt, alternatives };
  };

  // Get prompt styling based on current clause
  const getPromptStyle = () => {
    const baseStyle = "text-sm font-mono border rounded-lg p-3 bg-gray-900 text-white";
    
    switch (voiceState.currentClause) {
      case 1:
        return `${baseStyle} border-blue-500`;
      case 2:
        return `${baseStyle} border-green-500`;
      case 3:
        return `${baseStyle} border-orange-500`;
      default:
        return `${baseStyle} border-gray-500`;
    }
  };

  // Toggle prompt visibility
  const togglePrompt = () => {
    const newState = !localShowPrompt;
    setLocalShowPrompt(newState);
    onPromptToggle?.(newState);
  };

  // Initialize voice service connection and working voice functionality
  useEffect(() => {
    initializeVoiceService();
    // Load the VoiceUIService script once on mount
    loadVoiceUIScript();
  }, []);
  
  // Update voice commands when available players change
  useEffect(() => {
    if (availablePlayers.length > 0 && voiceUIService) {
      console.log('🎤 Updating voice commands with players:', availablePlayers);
      updateVoiceCommands();
    } else if (availablePlayers.length > 0 && !voiceUIService) {
      console.log('🎤 VoiceUIService not yet ready, will update when initialized');
    } else {
      console.log('🎤 No players available yet');
    }
  }, [availablePlayers, voiceUIService]);

  const initializeVoiceService = async () => {
    // TODO: Re-enable when VoiceUIService backend is properly set up
    // Currently commented out to avoid connection errors during development
    /*
    try {
      // Test both VoiceUIService versions
      const results = await voiceService.testBothServices();
      
      if (results.dotnet || results.express) {
        // Start a voice session with the working service
        await voiceService.startSession('bowling');
        setIsConnected(true);
        const serviceType = voiceService.getServiceType();
        console.log(`🎤 VoiceUIService ${serviceType} connected successfully`);
        // Removed toast notification - green WiFi icon is sufficient
      } else {
        console.warn('⚠️ No VoiceUIService available, using local voice processing');
        setIsConnected(false);
      }
    } catch (error) {
      console.error('❌ Failed to connect to VoiceUIService:', error);
      setIsConnected(false);
    }
    */
    
    // For now, just use local voice processing
    console.log('🎤 Using local voice processing (backend connection disabled)');
    setIsConnected(false);
  };

  const loadVoiceUIScript = () => {
    // Check if script already loaded
    if (window.VoiceUIService) {
      console.log('✅ VoiceUIService already loaded');
      initializeVoiceUIService();
      return;
    }
    
    // Check if script tag already exists
    const existingScript = document.querySelector('script[src="/voice-ui.js"]');
    if (existingScript) {
      console.log('⏳ Script tag exists, waiting for load...');
      return;
    }
    
    // Load the working voice functionality from LOVABLE public folder
    const script = document.createElement('script');
    // Add timestamp to force refresh and bypass cache
    script.src = `/voice-ui.js?v=${Date.now()}`;
    script.onload = () => {
      console.log('✅ Voice UI script loaded');
      if (window.VoiceUIService) {
        initializeVoiceUIService();
      }
    };
    script.onerror = () => {
      console.error('❌ Failed to load voice-ui.js');
    };
    document.head.appendChild(script);
  };
  
  const initializeVoiceUIService = () => {
    console.log('🔧 initializeVoiceUIService called');
    console.log('🔧 window.VoiceUIService exists:', !!window.VoiceUIService);
    console.log('🔧 voiceUIService exists:', !!voiceUIService);
    
    if (window.VoiceUIService && !voiceUIService) {
      // Initially create with basic commands (will be updated when players are available)
      const basicCommands = [
        // Player selection commands
        'select', 'choose', 'pick',
        // Game selection commands
        'game 1', 'game 2', 'game 3', 'game 4', 'game 5', 'game 6',
        'first game', 'second game', 'third game',
        // Simple numbers for game selection (with and without periods)
        '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
        '1.', '2.', '3.', '4.', '5.', '6.', '7.', '8.', '9.', '10.',
        'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
        'one.', 'two.', 'three.', 'four.', 'five.', 'six.', 'seven.', 'eight.', 'nine.', 'ten.',
        // Score commands
        'score', 'strike', 'spare', 'gutter',
        // Score numbers (common bowling scores with and without periods)
        ...Array.from({length: 301}, (_, i) => i.toString()),
        ...Array.from({length: 301}, (_, i) => i.toString() + '.'),
        // Navigation
        'next game', 'previous game', 'first game', 'last game',
        // Queries
        'what\'s the score', 'show leaderboard', 'show totals',
        'add score', 'update score', 'change score',
        // Reset commands
        'reset', 'cancel', 'start over', 'stop', 'never mind'
      ];
      
      let voiceService;
      try {
        console.log('🔧 Creating VoiceUIService instance...');
        voiceService = new window.VoiceUIService({
        validCommands: basicCommands,
        onCommand: (command: string, confidence: number) => {
          console.log('🎯 Voice command received:', command, confidence);
          setCurrentCommand(`Command: "${command}"`);
          setShowVoiceStatus(true);
          
          // Check if we're in a clause-based command
          if (voiceService.currentCommand && voiceService.currentClauseIndex !== undefined) {
            processClauseCommand(command, confidence, voiceService);
          } else {
            // Process bowling-specific commands (legacy)
            processBowlingCommand(command, confidence);
          }
          
          // Auto-hide voice status after 3 seconds
          setTimeout(() => {
            setShowVoiceStatus(false);
            setCurrentCommand('');
          }, 3000);
        },
        onError: (error: string) => {
          console.error('❌ Voice error:', error);
          setCurrentCommand(`Error: ${error}`);
          
          // Reset voice state on error
          resetVoiceState();
          
          toast({
            title: "Voice Error",
            description: error,
            variant: "destructive",
          });
        },
        onStatusChange: (status: string) => {
          console.log('🎤 Voice status:', status);
          setIsListening(status === 'listening');
          setIsProcessing(status === 'starting');
          
          // Mark activity for idle controller
          markActive();
          
          // Only reset voice state when voice control stops if we're not in the middle of multi-clause input
          // Check if voiceService.isContinuingClause is true - if so, don't reset
          if ((status === 'stopped' || status === 'error') && !window.voiceService?.isContinuingClause) {
            resetVoiceState();
          }
        },
        onInterimResult: (result: string) => {
          setCurrentCommand(`Listening: "${result}"`);
          setInterimResult(result);
          setShowVoiceStatus(true);
          markActive();
        }
      });
      
      // Always define continueListening method and isContinuingClause flag
      voiceService.isContinuingClause = false;
      console.log("ABRACADABRA");
      
      // Log before assignment
      console.log('🔍 Before assignment - continueListening exists?', 'continueListening' in voiceService);
      console.log('🔍 voiceService object keys before:', Object.keys(voiceService));
      
      // New architecture: Execute next clause with fresh 3-attempt window
      voiceService.executeClause = async function(clauseIndex, commandType, context) {
        console.log(`🎤 Executing clause ${clauseIndex + 1}/${commandType.clauses.length}`);
        const self = this;
        const clause = commandType.clauses[clauseIndex];
        
        // Store clause info for validation
        self.currentClause = clause;
        self.currentClauseIndex = clauseIndex;
        self.currentCommand = commandType;
        self.commandContext = context;
        
        // Mark that we're continuing between clauses
        self.isContinuingClause = true;
        
        setTimeout(() => {
          try {
            // Start fresh recognition with 3 attempts for this clause
            self.handleCommandWithRetries(1);
            console.log(`✅ Started recognition for clause: ${clause.prompt}`);
          } catch (error) {
            console.error('❌ Error starting clause recognition:', error);
            self.isContinuingClause = false;
            self.isListening = false;
            self.onError('Failed to start clause recognition');
          }
        }, 200);
      }.bind(voiceService);
      
      // Legacy continueListening for compatibility
      voiceService.continueListening = voiceService.executeClause;
      
      // Log after assignment to verify it was attached
      console.log('🔍 After assignment - continueListening exists?', 'continueListening' in voiceService);
      console.log('🔍 Type of continueListening:', typeof voiceService.continueListening);
      console.log('🔍 voiceService object keys after:', Object.keys(voiceService));
      console.log('🔍 Can we call it?', voiceService.continueListening instanceof Function);
      
      // Test call the function to ensure it's callable (but don't actually execute)
      try {
        console.log('🔍 Function toString:', voiceService.continueListening.toString().substring(0, 50) + '...');
      } catch (e) {
        console.error('❌ Cannot access continueListening:', e);
      }
      
      // Check if critical methods exist, log for debugging
      console.log('🔍 Checking voice service methods:');
      console.log('  - playBeep:', typeof voiceService.playBeep);
      console.log('  - continueListening:', typeof voiceService.continueListening);
      console.log('  - playDoubleBeep:', typeof voiceService.playDoubleBeep);
      console.log('  - playTripleBeep:', typeof voiceService.playTripleBeep);
      
      // Store on window for immediate access
      window.voiceService = voiceService;
      
        setVoiceUIService(voiceService);
        console.log('✅ Working voice service initialized with basic commands');
      } catch (error) {
        console.error('❌ Failed to create VoiceUIService:', error);
        return;
      }
      
      // If players are already available, update commands immediately
      if (availablePlayers.length > 0) {
        updateVoiceCommandsForService(voiceService);
      }
    } else {
      console.log('🔧 VoiceUIService already exists or window.VoiceUIService not available');
    }
  };
  
  const updateVoiceCommands = () => {
    if (voiceUIService) {
      updateVoiceCommandsForService(voiceUIService);
    }
  };
  
  // Update commands based on current clause type
  const updateCommandsForClause = (service: any, clauseType: string) => {
    if (!service) return;
    
    let validCommands: string[] = [];
    
    switch (clauseType) {
      case 'player':
        // Player selection commands
        validCommands = availablePlayers.flatMap(player => [
          `select ${player.toLowerCase()}`,
          `choose ${player.toLowerCase()}`,
          `pick ${player.toLowerCase()}`
        ]);
        break;
        
      case 'game':
        // Game selection commands
        validCommands = [
          '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
          '1.', '2.', '3.', '4.', '5.', '6.', '7.', '8.', '9.', '10.',
          'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
          'one.', 'two.', 'three.', 'four.', 'five.', 'six.', 'seven.', 'eight.', 'nine.', 'ten.',
          'game 1', 'game 2', 'game 3', 'game 4', 'game 5', 'game 6', 'game 7', 'game 8', 'game 9', 'game 10'
        ];
        break;
        
      case 'score':
        // Score commands (all numbers 0-300 with/without periods, plus "score X" format)
        validCommands = [];
        for (let i = 0; i <= 300; i++) {
          validCommands.push(i.toString());
          validCommands.push(i.toString() + '.');
          validCommands.push(`score ${i}`);
          validCommands.push(`score ${i}.`);
        }
        validCommands.push('strike', 'spare', 'gutter', 'score strike', 'score spare', 'score gutter');
        break;
    }
    
    console.log(`🔄 Updating commands for clause type: ${clauseType}`);
    console.log(`🔄 Valid commands count: ${validCommands.length}`);
    service.setValidCommands(validCommands);
  };
  
  const updateVoiceCommandsForService = (service: any) => {
    if (!service || availablePlayers.length === 0) return;
    
    // Build dynamic valid commands based on available players
    const playerCommands = availablePlayers.flatMap(player => [
      `select ${player.toLowerCase()}`,
      `choose ${player.toLowerCase()}`,
      `pick ${player.toLowerCase()}`
    ]);
    
    // Game selection commands (including simple numbers with/without periods)
    const gameCommands = [
      'game 1', 'game 2', 'game 3', 'game 4', 'game 5', 'game 6', 'game 7', 'game 8', 'game 9', 'game 10',
      'first game', 'second game', 'third game', 'fourth game', 'fifth game', 'sixth game',
      // Simple numbers for game selection (with and without periods)
      '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
      '1.', '2.', '3.', '4.', '5.', '6.', '7.', '8.', '9.', '10.',
      'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
      'one.', 'two.', 'three.', 'four.', 'five.', 'six.', 'seven.', 'eight.', 'nine.', 'ten.'
    ];
    
    // Score commands - include all possible scores with and without periods
    const scoreCommands = [];
    // Add all numbers 0-300 with and without periods
    for (let i = 0; i <= 300; i++) {
      scoreCommands.push(i.toString());
      scoreCommands.push(i.toString() + '.');
    }
    // Add bowling terms
    scoreCommands.push('score', 'strike', 'spare', 'gutter');
    
    const validCommands = [
      // Dynamic player selection commands
      ...playerCommands,
      // Game selection commands
      ...gameCommands,
      // Score commands
      ...scoreCommands,
      // Navigation
      'next game', 'previous game', 'first game', 'last game',
      // Queries
      'what\'s the score', 'show leaderboard', 'show totals',
      'add score', 'update score', 'change score',
      // Reset commands
      'reset', 'cancel', 'start over'
    ];
    
    console.log('🎤 Updating voice commands with players:', availablePlayers);
    console.log('🎤 Player commands generated:', playerCommands);
    console.log('🎤 Total valid commands:', validCommands.length);
    
    // Update the valid commands in the service
    service.setValidCommands(validCommands);
  };

  // Reset voice state to idle and stop voice service
  const resetVoiceState = () => {
    console.log('🔄 resetVoiceState called - stack trace:', new Error().stack);
    
    // Stop the voice service if it's running
    if (voiceUIService && isListening) {
      voiceUIService.toggleVoiceControl();
    }
    
    setVoiceState({
      mode: 'idle',
      selectedPlayer: null,
      selectedGame: null,
      currentClause: 1,
      maxClauses: 3
    } as any);
    onPlayerSelect?.('');
    setCurrentCommand('Voice control reset');
    setInterimResult(''); // Clear interim results
    setShowResumeBanner(false);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  };

  // Play audio feedback for different clauses
  const playClauseFeedback = async (clause: number) => {
    if (voiceUIService && voiceUIService.playBeep) {
      console.log(`🔊 Playing ${clause === 3 ? 'triple' : 'double'} beep for clause ${clause}`);
      if (clause === 1 || clause === 2) {
        // Double beep for clauses 1 and 2
        await voiceUIService.playBeep('double');
        console.log('✅ Double beep completed');
      } else if (clause === 3) {
        // Triple beep for completion
        await voiceUIService.playBeep('triple');
        console.log('✅ Triple beep completed');
      }
    } else {
      console.warn('⚠️ VoiceUIService or playBeep not available');
    }
  };

  // NEW: Process commands using the clause-based architecture
  const processClauseCommand = (command: string, confidence: number, service: any) => {
    try {
      // Safely handle command normalization
      const normalizedCommand = (command || '').toString().toLowerCase().trim().replace(/[.,!?;:]$/g, '');
      const clause = service.currentClause;
      const clauseIndex = service.currentClauseIndex;
      const commandType = service.currentCommand;
      const context = service.commandContext || {};
      
      if (!clause || clauseIndex === undefined || !commandType) {
        console.error('❌ Invalid clause state in processClauseCommand');
        return;
      }
    
    console.log(`📋 Processing clause ${clauseIndex + 1}: "${normalizedCommand}"`);
    console.log(`📋 Clause type: ${clause.type}, Prompt: ${clause.prompt}`);
    
    // Check for alternative commands first
    if (clause.alternatives) {
      for (const alternative of clause.alternatives) {
        for (const altCommand of alternative.commands) {
          // More flexible matching - check if command contains the alternative or matches exactly
          const altCommandLower = altCommand.toLowerCase();
          if (normalizedCommand.includes(altCommandLower) || 
              normalizedCommand === altCommandLower ||
              (altCommandLower.includes(':') && normalizedCommand.startsWith(altCommandLower.split(':')[0]))) {
            console.log(`🔄 Alternative command matched: "${altCommand}" for input "${normalizedCommand}"`);
            const fullContext = { 
              ...context, 
              ...service.commandContext, 
              onPlayerSelect, 
              onScoreUpdate,
              setVoiceState,
              service
            };
            alternative.action(normalizedCommand, fullContext);
            return; // Exit early if alternative command is matched
          }
        }
      }
    }
    
    // Validate the command based on clause type
    let isValid = false;
    let processedValue = normalizedCommand;
    
    switch (clause.type) {
      case 'player':
        // Check if it's a valid player selection
        const playerName = normalizedCommand.replace(/^(select|choose|pick)\s+/, '');
        console.log(`🎯 Looking for player: "${playerName}"`);
        console.log(`🎯 Available players:`, availablePlayers);
        console.log(`🎯 Available players (lowercase):`, availablePlayers.map(p => p.toLowerCase()));
        
        const matchingPlayer = availablePlayers.find(player => 
          player.toLowerCase() === playerName
        );
        
        if (matchingPlayer) {
          console.log(`✅ Found matching player: "${matchingPlayer}"`);
          isValid = true;
          processedValue = matchingPlayer;
          // Update React state immediately for player selection
          setVoiceState(prev => ({
            ...prev,
            mode: 'selecting_player',
            selectedPlayer: matchingPlayer
          }));
        } else {
          console.log(`❌ No matching player found for: "${playerName}"`);
        }
        break;
        
      case 'game':
        // Check if it's a valid game number
        const gameMatch = normalizedCommand.match(/^(?:game\s+)?(\d+|one|two|three|four|five|six|seven|eight|nine|ten)$/);
        if (gameMatch) {
          const gameNum = parseGameNumber(gameMatch[1]);
          if (gameNum >= 1 && gameNum <= 10) {
            isValid = true;
            processedValue = gameNum.toString();
          }
        }
        break;
        
      case 'score':
        // Check if it's a valid score - handle numbers, strike, spare, gutter
        let score = 0;
        
        // Handle "score 200" format
        if (normalizedCommand.match(/^score\s+(\d+)$/)) {
          const scoreMatch = normalizedCommand.match(/^score\s+(\d+)$/);
          score = parseInt(scoreMatch![1]);
          if (score >= 0 && score <= 300) {
            isValid = true;
            processedValue = score.toString();
          }
        } 
        // Handle bare numbers like "200"
        else if (/^\d+$/.test(normalizedCommand)) {
          score = parseInt(normalizedCommand);
          if (score >= 0 && score <= 300) {
            isValid = true;
            processedValue = score.toString();
          }
        }
        // Handle bowling terms
        else if (normalizedCommand === 'strike') {
          isValid = true;
          processedValue = '10'; // Strike is 10 pins
        } else if (normalizedCommand === 'spare') {
          isValid = true;
          processedValue = '10'; // Spare is 10 pins total
        } else if (normalizedCommand === 'gutter') {
          isValid = true;
          processedValue = '0'; // Gutter is 0 pins
        }
        
        if (isValid) {
          // Update React state immediately for score input
          setVoiceState(prev => ({
            ...prev,
            mode: 'entering_score'
          }));
        }
        break;
    }
    
    if (isValid) {
      console.log(`✅ Clause ${clauseIndex + 1} validated: ${processedValue}`);
      
      // Update context with the processed value
      if (clause.type === 'player') {
        context.selectedPlayer = processedValue;
        service.commandContext.selectedPlayer = processedValue;
      } else if (clause.type === 'game') {
        context.selectedGame = parseInt(processedValue) - 1; // Convert to 0-based index
        service.commandContext.selectedGame = parseInt(processedValue) - 1;
      }
      
      // Execute the clause's success handler with updated context
      if (clause.onSuccess) {
        const fullContext = { 
          ...context, 
          ...service.commandContext, 
          onPlayerSelect, 
          onScoreUpdate,
          setVoiceState,
          service
        };
        console.log('🔧 Calling onSuccess with context:', fullContext);
        clause.onSuccess(processedValue, fullContext);
      }
      
      // Check if there are more clauses
      if (clauseIndex < commandType.clauses.length - 1) {
        // Update React state for UI to reflect the next clause
        const nextClauseIndex = clauseIndex + 1;
        const nextClause = commandType.clauses[nextClauseIndex];
        
        // Update voice state based on clause type
        let newMode: 'idle' | 'selecting_player' | 'selecting_game' | 'entering_score' | 'complete' = 'idle';
        if (nextClause.type === 'game') {
          newMode = 'selecting_game';
        } else if (nextClause.type === 'score') {
          newMode = 'entering_score';
        }
        
        setVoiceState(prev => ({
          ...prev,
          mode: newMode,
          currentClause: nextClauseIndex + 1,
          selectedPlayer: context.selectedPlayer || prev.selectedPlayer,
          selectedGame: context.selectedGame ?? prev.selectedGame
        }));
        
        // Update valid commands for the next clause
        updateCommandsForClause(service, nextClause.type);
        
        // Play feedback and continue to next clause
        playClauseFeedback(nextClauseIndex + 1).then(() => {
          console.log('🎤 Moving to next clause...');
          console.log('🔧 Context being passed:', service.commandContext);
          service.executeClause(nextClauseIndex, commandType, service.commandContext);
        });
      } else {
        // Check if current clause has alternatives before completing
        const currentClause = commandType.clauses[clauseIndex];
        if (currentClause && currentClause.alternatives && currentClause.alternatives.length > 0) {
          console.log('🔄 Command has alternatives available, staying active');
          // Keep the command active for alternative commands
          setVoiceState(prev => ({
            ...prev,
            mode: 'entering_score', // Stay in score entry mode
            currentClause: clauseIndex + 1, // Stay at current clause
            selectedPlayer: context.selectedPlayer || prev.selectedPlayer,
            selectedGame: context.selectedGame ?? prev.selectedGame
          }));
        } else {
          // Command complete!
          console.log('🎉 Command sequence complete!');
          playClauseFeedback(3).then(() => {
            // Reset for next command
            service.currentCommand = null;
            service.currentClause = null;
            service.currentClauseIndex = null;
            service.commandContext = {};
            service.isContinuingClause = false;
          });
        }
      }
    } else {
      console.log(`❌ Invalid input for clause ${clauseIndex + 1}: "${normalizedCommand}"`);
      // The retry logic in handleCommandWithRetries will handle this
    }
    
    } catch (error) {
      console.error('❌ Error in processClauseCommand:', error);
      console.error('❌ Command received:', command);
      console.error('❌ Service state:', service);
      // Fallback to legacy processing if clause processing fails
      processBowlingCommand(command, confidence);
    }
  };
  
  // Helper function to parse game numbers
  const parseGameNumber = (input: string): number => {
    const numbers: { [key: string]: number } = {
      'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
      'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10
    };
    return numbers[input] || parseInt(input);
  };

  // Process bowling-specific voice commands with 3-clause system (LEGACY)
  const processBowlingCommand = (command: string, confidence: number) => {
    // Remove punctuation and normalize
    const normalizedCommand = command.toLowerCase().trim().replace(/[.,!?;:]$/g, '');
    
    console.log(`🎳 Processing bowling command: "${normalizedCommand}"`);
    console.log(`🎳 Current voice state:`, JSON.stringify(voiceState, null, 2));
    console.log(`🎳 Available players:`, availablePlayers);
    
    // Clear interim results when processing a command
    setInterimResult('');
    
    // Simple word bank for pronunciation variations
    const wordBank: { [key: string]: string } = {
      'sara': 'sarah',
      'alex': 'alex chen',
      'mike': 'mike rodriguez',
      'emily': 'emily davis',
      'david': 'david wilson'
    };
    
    // Reset commands
    if (normalizedCommand.includes('reset') || normalizedCommand.includes('cancel') || normalizedCommand.includes('start over') || 
        normalizedCommand.includes('stop') || normalizedCommand.includes('never mind')) {
      console.log('🔄 Resetting voice state');
      resetVoiceState();
      setCurrentCommand('Voice control reset');
      return;
    }
    
    // CLAUSE 1: Player Selection
    if (voiceState.mode === 'idle' || voiceState.mode === 'selecting_player') {
      const playerMatch = normalizedCommand.match(/(?:select|choose|pick)\s+(.+?)(?:\s+game|\s*$)/i) || 
                          normalizedCommand.match(/(?:select|choose|pick)\s+(.+)$/i);
      if (playerMatch) {
        // Remove punctuation and trim
        let playerName = playerMatch[1].toLowerCase().replace(/[.,!?;:]$/g, '').trim();
        console.log(`🎯 Clause 1: Attempting to select player: "${playerName}"`);
        
        // Check word bank first
        if (wordBank[playerName]) {
          playerName = wordBank[playerName].toLowerCase();
          console.log(`🎯 Word bank correction: "${playerMatch[1]}" → "${playerName}"`);
        }
        
        // Check if the player exists in available players (with flexible matching)
        console.log(`🔍 Available players for matching:`, availablePlayers);
        const matchingPlayer = availablePlayers.find(player => {
          const playerLower = player.toLowerCase();
          const searchLower = playerName.toLowerCase();
          
          console.log(`🔍 Comparing "${playerLower}" with "${searchLower}"`);
          
          // Try exact match first
          if (playerLower === searchLower) {
            console.log(`✅ Exact match found: ${player}`);
            return true;
          }
          
          // Try partial match - check if search terms are contained in player name
          const searchTerms = searchLower.split(' ');
          const isPartialMatch = searchTerms.every(term => 
            term.length > 1 && playerLower.includes(term)
          );
          
          if (isPartialMatch) {
            console.log(`✅ Partial match found: ${player} (terms: ${searchTerms.join(', ')})`);
          }
          
          return isPartialMatch;
        });
        
        if (matchingPlayer) {
          console.log(`✅ Clause 1: Player found: ${matchingPlayer}`);
          console.log('📝 Updating voice state to selecting_game mode');
          setVoiceState(prev => {
            const newState = {
              ...prev,
              mode: 'selecting_game' as const,
              selectedPlayer: matchingPlayer,
              currentClause: 2
            };
            console.log('📝 New voice state will be:', newState);
            return newState;
          });
          onPlayerSelect?.(matchingPlayer);
          setCurrentCommand(`Selected: ${matchingPlayer} - Now select a game`);
          
          // Play beep and then continue listening
          playClauseFeedback(1).then(() => {
            console.log('🎤 Beep complete, continuing to listen for game selection...');
            // Use window.voiceService which should have continueListening
            if (window.voiceService && window.voiceService.continueListening) {
              window.voiceService.continueListening();
            } else if (voiceUIService && voiceUIService.continueListening) {
              voiceUIService.continueListening();
            } else {
              console.error('⚠️ continueListening method not available on voiceUIService or window.voiceService');
            }
          }).catch(err => {
            console.error('❌ Error playing clause feedback:', err);
          });
          
          return;
        } else {
          console.log(`❌ Clause 1: Player not found: "${playerName}"`);
          setCurrentCommand(`Player not found: ${playerName}`);
          return;
        }
      }
    }
    
    // CLAUSE 2: Game Selection
    if (voiceState.mode === 'selecting_game' && voiceState.selectedPlayer) {
      const gameMatch = normalizedCommand.match(/game\s+(\d+)/);
      if (gameMatch) {
        const gameNumber = parseInt(gameMatch[1]);
        console.log(`🎯 Clause 2: Selecting game ${gameNumber} for ${voiceState.selectedPlayer}`);
        
        if (gameNumber >= 1 && gameNumber <= 10) { // Assuming max 10 games
          setVoiceState(prev => ({
            ...prev,
            mode: 'entering_score',
            selectedGame: gameNumber - 1, // Convert to 0-based index
            currentClause: 3
          }));
          setCurrentCommand(`${voiceState.selectedPlayer} - Game ${gameNumber} - Now enter score`);
          
          // Play beep and then continue listening
          playClauseFeedback(2).then(() => {
            console.log('🎤 Beep complete, continuing to listen for score input...');
            // Use window.voiceService which should have continueListening
            if (window.voiceService && window.voiceService.continueListening) {
              window.voiceService.continueListening();
            } else if (voiceUIService && voiceUIService.continueListening) {
              voiceUIService.continueListening();
            } else {
              console.error('⚠️ continueListening method not available on voiceUIService or window.voiceService');
            }
          }).catch(err => {
            console.error('❌ Error playing clause feedback:', err);
          });
          
          return;
        } else {
          setCurrentCommand(`Invalid game number: ${gameNumber}`);
          return;
        }
      }
    }
    
    // CLAUSE 3: Score Input
    if (voiceState.mode === 'entering_score' && voiceState.selectedPlayer && voiceState.selectedGame !== null) {
      // Score number
      const scoreMatch = normalizedCommand.match(/score\s+(\d+)/);
      if (scoreMatch) {
        const score = parseInt(scoreMatch[1]);
        console.log(`🎯 Clause 3: Setting score ${score} for ${voiceState.selectedPlayer} game ${voiceState.selectedGame + 1}`);
        
        if (score >= 0 && score <= 300) {
          const playerId = getPlayerId(voiceState.selectedPlayer);
          if (playerId) {
            console.log(`🎯 Updating score: Player=${voiceState.selectedPlayer} (ID: ${playerId}), Game=${voiceState.selectedGame}, Score=${score}`);
            onScoreUpdate?.(playerId, voiceState.selectedGame, score);
            setCurrentCommand(`${voiceState.selectedPlayer} - Game ${voiceState.selectedGame + 1} - Score: ${score}`);
            
            // Play completion beep
            playClauseFeedback(3).then(() => {
              console.log('✅ Score updated successfully!');
            });
          } else {
            console.error(`❌ Could not find player ID for: ${voiceState.selectedPlayer}`);
          }
          return;
        } else {
          setCurrentCommand(`Invalid score: ${score} (must be 0-300)`);
          return;
        }
      }
      
      // Bowling terms
      if (normalizedCommand.includes('strike')) {
        console.log(`🎯 Clause 3: Strike for ${voiceState.selectedPlayer} game ${voiceState.selectedGame + 1}`);
        const playerId = getPlayerId(voiceState.selectedPlayer);
        if (playerId) {
          onScoreUpdate?.(playerId, voiceState.selectedGame, 300);
          setCurrentCommand(`${voiceState.selectedPlayer} - Game ${voiceState.selectedGame + 1} - Strike!`);
          
          // Play completion beep
          playClauseFeedback(3).then(() => {
            console.log('✅ Strike updated successfully!');
          });
        } else {
          console.error(`❌ Could not find player ID for: ${voiceState.selectedPlayer}`);
        }
        return;
      }
      
      if (normalizedCommand.includes('spare')) {
        console.log(`🎯 Clause 3: Spare for ${voiceState.selectedPlayer} game ${voiceState.selectedGame + 1}`);
        const playerId = getPlayerId(voiceState.selectedPlayer);
        if (playerId) {
          onScoreUpdate?.(playerId, voiceState.selectedGame, 200);
          setCurrentCommand(`${voiceState.selectedPlayer} - Game ${voiceState.selectedGame + 1} - Spare!`);
          
          // Play completion beep
          playClauseFeedback(3).then(() => {
            console.log('✅ Spare updated successfully!');
          });
        } else {
          console.error(`❌ Could not find player ID for: ${voiceState.selectedPlayer}`);
        }
        return;
      }
      
      if (normalizedCommand.includes('gutter')) {
        console.log(`🎯 Clause 3: Gutter for ${voiceState.selectedPlayer} game ${voiceState.selectedGame + 1}`);
        const playerId = getPlayerId(voiceState.selectedPlayer);
        if (playerId) {
          onScoreUpdate?.(playerId, voiceState.selectedGame, 0);
          setCurrentCommand(`${voiceState.selectedPlayer} - Game ${voiceState.selectedGame + 1} - Gutter ball!`);
          
          // Play completion beep
          playClauseFeedback(3).then(() => {
            console.log('✅ Gutter ball updated successfully!');
          });
        } else {
          console.error(`❌ Could not find player ID for: ${voiceState.selectedPlayer}`);
        }
        return;
      }
    }
    
    // Navigation commands (always available)
    if (normalizedCommand.includes('next game')) {
      console.log('🎯 Next game...');
      setCurrentCommand('Next game');
      return;
    }
    
    if (normalizedCommand.includes('previous game')) {
      console.log('🎯 Previous game...');
      setCurrentCommand('Previous game');
      return;
    }
    
    // Query commands (always available)
    if (normalizedCommand.includes('what\'s the score') || normalizedCommand.includes('show totals')) {
      console.log('🎯 Showing score totals...');
      setCurrentCommand('Showing totals...');
      return;
    }
    
    // Unknown command
    console.log(`❌ Unknown command: "${normalizedCommand}"`);
    setCurrentCommand(`Unknown command: ${normalizedCommand}`);
  };

  const toggleListening = () => {
    if (voiceUIService) {
      if (isListening) {
        // Stop voice control
        voiceUIService.toggleVoiceControl();
      } else {
        // Start voice control with clause-based architecture (resume-aware)
        console.log('🚀 Starting voice control with clause-based architecture');
        
        // Initialize the CHANGE_SCORE command
        const commandType = COMMAND_TYPES.CHANGE_SCORE;
        const context: any = {};
        
        // Default initialization
        let clauseIndexToStart = 0;
        // Resume-aware: if we have saved state with clause and selections, resume there
        if (voiceState && voiceState.currentClause && voiceState.currentClause > 0) {
          clauseIndexToStart = Math.max(0, Math.min((commandType.clauses.length - 1), voiceState.currentClause - 1));
          if (voiceState.selectedPlayer) context.selectedPlayer = voiceState.selectedPlayer;
          if (voiceState.selectedGame !== null && voiceState.selectedGame !== undefined) context.selectedGame = voiceState.selectedGame;
          console.log('⏪ Resuming at clause index', clauseIndexToStart, 'with context', context);
        }
        
        // Set up the command in the service
        voiceUIService.currentCommand = commandType;
        voiceUIService.currentClauseIndex = clauseIndexToStart;
        voiceUIService.currentClause = commandType.clauses[clauseIndexToStart];
        voiceUIService.commandContext = context;
        
        // Update voice state to reflect the active/resumed command
        setVoiceState(prev => ({
          ...prev,
          activeCommand: commandType,
          maxClauses: commandType.clauses.length,
          currentClause: (prev.currentClause && prev.currentClause > 0) ? prev.currentClause : 1,
          mode: (clauseIndexToStart === 0 ? 'selecting_player' : clauseIndexToStart === 1 ? 'selecting_game' : 'entering_score')
        }));
        
        // Update valid commands for the current clause when resuming
        const currentClause = commandType.clauses[clauseIndexToStart];
        if (currentClause) {
          updateCommandsForClause(voiceUIService, currentClause.type);
        }
        
        console.log('📋 Initialized command:', commandType.name);
        console.log('📋 Total clauses:', commandType.clauses.length);
        console.log('📋 Starting with clause', clauseIndexToStart + 1, ':', commandType.clauses[clauseIndexToStart].prompt);
        
        // Start voice control (this will give 3 attempts for the target clause)
        voiceUIService.toggleVoiceControl();
        setShowResumeBanner(false);
      }
    } else {
      console.log('⚠️ VoiceUIService not initialized yet, attempting to initialize...');
      console.log('🎤 Available players:', availablePlayers);
      console.log('🎤 VoiceUIService state:', voiceUIService);
      console.log('🎤 window.VoiceUIService exists:', !!window.VoiceUIService);
      
      // Try to initialize if script is loaded but service not created
      if (window.VoiceUIService) {
        console.log('🎤 Attempting to initialize voice service...');
        initializeVoiceUIService();
        
        // Wait a moment for initialization, then try again
        setTimeout(() => {
          if (voiceUIService) {
            console.log('✅ VoiceUIService initialized, retrying voice control...');
            toggleListening();
          } else {
            console.log('⚠️ VoiceUIService still not initialized after timeout');
          }
        }, 1000);
      } else {
        console.log('🎤 Loading voice UI script...');
        loadVoiceUIScript();
        
        // Wait for script to load, then initialize
        setTimeout(() => {
          if (window.VoiceUIService) {
            console.log('🎤 Script loaded, initializing voice service...');
            initializeVoiceUIService();
            
            // Wait for service to be ready, then retry
            setTimeout(() => {
              if (voiceUIService) {
                console.log('✅ VoiceUIService initialized, retrying voice control...');
                toggleListening();
              }
            }, 1000);
          }
        }, 2000);
      }
    }
  };

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {/* Compact Voice Button */}
        <Button
          onClick={isSleeping ? undefined : toggleListening}
          disabled={!isConnected}
          className={`h-10 w-10 rounded-full p-0 transition-all duration-200 ${
            isListening 
              ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
              : isSleeping
              ? 'bg-gray-500 hover:bg-gray-600 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
          title={isSleeping ? 'Voice UI Sleeping' : isListening ? 'Stop Listening' : 'Start Listening'}
        >
          {isSleeping ? <Moon className="h-4 w-4" /> : isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </Button>
        
        {/* Connection Status */}
        {isConnected ? (
          <Wifi className="h-4 w-4 text-green-500" title="VoiceUIService Connected" />
        ) : (
          <WifiOff className="h-4 w-4 text-gray-400" title="VoiceUIService Not Connected" />
        )}
      </div>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 ${className}`}>
      {/* Voice Service Connection Status */}
      <div className="absolute -top-2 -right-2">
        {isConnected ? (
          <div title="VoiceUIService 1.1 Connected">
            <Wifi className="h-4 w-4 text-green-500" />
          </div>
        ) : (
          <div title="VoiceUIService 1.1 Not Connected">
            <WifiOff className="h-4 w-4 text-gray-400" />
          </div>
        )}
      </div>

      {/* Resume Banner */}
      {showResumeBanner && hasSavedState && (
        <div className="absolute -top-14 right-0 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 shadow-xl flex items-center gap-2">
          <span className="text-xs text-slate-200">Resume previous voice command?</span>
          <button onClick={handleResume} className="text-xs bg-blue-600 hover:bg-blue-700 text-white rounded px-2 py-1">Resume</button>
          <button onClick={handleDiscard} className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 rounded px-2 py-1">Discard</button>
        </div>
      )}

      {/* Main Voice Button */}
      <Button
        onClick={isSleeping ? undefined : toggleListening}
        size="lg"
        variant="outline"
        disabled={isSleeping}
        className={`
          h-14 w-14 rounded-full shadow-lg transition-all duration-300
          border-2 hover:scale-105
          ${isSleeping 
            ? 'bg-gray-500 text-gray-300 border-gray-500 cursor-not-allowed opacity-50' 
            : isListening 
              ? 'bg-primary text-primary-foreground border-primary shadow-primary/50' 
              : 'bg-background text-primary border-primary hover:bg-primary hover:text-primary-foreground'
          }
          ${isProcessing ? 'animate-pulse' : ''}
        `}
        title={isSleeping ? 'VoiceUI is sleeping...' : (isListening ? 'Stop listening' : 'Start listening')}
      >
        {isSleeping ? <Moon className="h-5 w-5" /> : (isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />)}
      </Button>

      {/* Interactive Prompt - Subtitle style */}
      {localShowPrompt && (isListening || isMirroring) && !isSleeping && (
        <div className="fixed bottom-8 left-8 right-8 z-40">
          <div className="bg-black/80 backdrop-blur-sm rounded-lg p-4 border border-gray-600 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  voiceState.currentClause === 1 ? 'bg-blue-400' : 
                  voiceState.currentClause === 2 ? 'bg-green-400' : 
                  voiceState.currentClause === 3 ? 'bg-orange-400' : 'bg-gray-400'
                }`}></div>
                <span className="text-sm text-gray-300 font-medium">
                  Step {voiceState.currentClause}/3
                </span>
              </div>
              <div className="flex items-center space-x-2">
                {!isMirroring && (
                <button
                  onClick={resetVoiceState}
                  className="px-3 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
                  title="Cancel voice command"
                >
                  Cancel
                </button>) }
                {isMirroring && (
                  <button
                    onClick={() => { setIsMirroring(false); setShowResumeBanner(false); toggleListening(); }}
                    className="px-3 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                    title="Take control and start listening"
                  >
                    Take Control
                  </button>
                )}
                <button
                  onClick={togglePrompt}
                  className="p-1 rounded-full hover:bg-white/10 transition-colors"
                  title="Hide Voice Command Helper"
                >
                  <EyeOff className="h-4 w-4 text-gray-400" />
                </button>
              </div>
            </div>
            
            <div className="text-xl font-medium text-white leading-relaxed mb-1">
              {(() => {
                const promptData = generatePrompt();
                if (typeof promptData === 'string') {
                  return promptData;
                }
                return (
                  <>
                    <div>{promptData.prompt}</div>
                    {promptData.alternatives && (
                      <div className="text-sm text-gray-300 mt-2 italic">
                        {promptData.alternatives}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
            
            {interimResult && (
              <div className="text-sm text-blue-300 italic">
                Hearing: "{interimResult}"
              </div>
            )}
            
            <div className="text-xs text-gray-400 mt-2">
              {voiceState.mode === 'idle' && "Start by saying a player name"}
              {voiceState.mode === 'selecting_player' && "Select a player to continue"}
              {voiceState.mode === 'selecting_game' && "Choose a game number (1-10)"}
              {voiceState.mode === 'entering_score' && "Enter a score (0-300) or say 'strike', 'spare', 'gutter'"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceUI;
