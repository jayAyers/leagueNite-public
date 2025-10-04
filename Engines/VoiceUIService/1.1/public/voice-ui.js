/**
 * VoiceUIService 1.1 - Working Voice Functionality
 * Extracted from basketball-scorer-v5 voice-demo.html
 * Provides speech recognition, audio feedback, and command processing
 */

class VoiceUIService {
    constructor(options = {}) {
        this.isListening = false;
        this.recognition = null;
        this.audioContext = null;
        
        // Configuration
        this.validCommands = options.validCommands || [
            // Player Selection
            'select jordan', 'choose curry', 'pick pippen', 'jordan scored',
            // Scoring
            'add 2 points', 'three pointer', 'free throw', 'layup', 'dunk',
            // Misses & Fouls
            'missed', 'missed three', 'foul', 'technical foul',
            // Stats
            'assist', 'rebound', 'steal', 'block',
            // Game Control
            'start game', 'pause game', 'end quarter', 'undo',
            // Queries
            'what\'s the score', 'who\'s leading', 'show leaderboard'
        ];
        
        this.maxAttempts = options.maxAttempts || 3;
        this.beepVolume = options.beepVolume || 0.3;
        this.speechVolume = options.speechVolume || 0.4;
        
        // Callbacks
        this.onCommand = options.onCommand || (() => {});
        this.onError = options.onError || (() => {});
        this.onStatusChange = options.onStatusChange || (() => {});
        this.onInterimResult = options.onInterimResult || (() => {});
        
        // Initialize
        this.initializeSpeechRecognition();
    }
    
    // Initialize speech recognition
    initializeSpeechRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.error('❌ Speech recognition not supported in this browser');
            this.onError('Speech recognition not supported');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
        this.recognition.maxAlternatives = 1;
        
        // Set up event handlers
        this.recognition.onstart = () => {
            console.log('🎤 Speech recognition started');
            this.isListening = true;
            this.onStatusChange('listening');
        };
        
        this.recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            // Update interim results
            if (interimTranscript) {
                this.onInterimResult(interimTranscript);
            }

            // Process final result
            if (finalTranscript) {
                const speech = finalTranscript.trim();
                console.log(`🎤 Speech detected: "${speech}"`);
                this.processCommand(speech);
            }
        };
        
        this.recognition.onerror = (event) => {
            console.error('❌ Speech recognition error:', event.error);
            this.onError(`Speech recognition error: ${event.error}`);
            this.isListening = false;
            this.onStatusChange('error');
        };
        
        this.recognition.onend = () => {
            console.log('🎤 Speech recognition ended');
            this.isListening = false;
            this.onStatusChange('stopped');
        };
    }
    
    // Validate a command
    validateCommand(command) {
        const normalizedCommand = command.toLowerCase().trim();
        return this.validCommands.some(validCmd => 
            normalizedCommand.includes(validCmd) || validCmd.includes(normalizedCommand)
        );
    }
    
    // Process a command with retry logic
    async processCommand(speech, attempt = 1) {
        const isValid = this.validateCommand(speech);
        
        if (isValid) {
            // Valid command - success!
            console.log('✅ Valid command detected!');
            
            // Execute the command
            this.onCommand(speech, 0.9); // High confidence for valid commands
            
            // Play 3-beep confirmation
            await this.playConfirmationBeep();
            
        } else {
            // Invalid command - handle retry logic
            console.log(`❌ Invalid command: "${speech}"`);
            
            if (attempt < this.maxAttempts) {
                // Still have retries left
                console.log(`🔄 Retrying... (${this.maxAttempts - attempt} attempts remaining)`);
                
                await this.playWrongAnswerBeep();
                
                // Restart recognition for next attempt
                setTimeout(() => {
                    if (this.isListening) {
                        this.recognition.start();
                    }
                }, 500);
                
            } else {
                // No more retries - end the sequence
                console.log('❌ Maximum attempts reached - ending sequence');
                
                await this.playWrongAnswerBeep();
                this.onError('Command not recognized after maximum attempts');
            }
        }
    }
    
    // Start voice control
    async startVoiceControl() {
        if (!this.recognition) {
            this.onError('Speech recognition not initialized');
            return;
        }
        
        console.log('🎤 Starting voice control...');
        this.onStatusChange('starting');
        
        try {
            // Step 1: "Listening..." → Beep
            await this.speak('Listening...', { volume: this.speechVolume });
            
            await this.playBeep();
            
            // Step 2: Start speech recognition
            this.recognition.start();
            
        } catch (error) {
            console.error('❌ Error starting voice control:', error);
            this.onError('Failed to start voice control');
        }
    }
    
    // Stop voice control
    stopVoiceControl() {
        if (this.recognition) {
            this.recognition.stop();
        }
        this.isListening = false;
        this.onStatusChange('stopped');
        console.log('🛑 Voice control stopped');
    }
    
    // Toggle voice control
    async toggleVoiceControl() {
        if (this.isListening) {
            this.stopVoiceControl();
        } else {
            await this.startVoiceControl();
        }
    }
    
    // Audio functions
    async playBeep() {
        return new Promise((resolve, reject) => {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(this.beepVolume, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.3);
                
                oscillator.onended = () => {
                    audioContext.close();
                    resolve();
                };
                
                if (audioContext.state === 'suspended') {
                    audioContext.resume();
                }
                
            } catch (error) {
                reject(error);
            }
        });
    }
    
    async playWrongAnswerBeep() {
        return new Promise((resolve, reject) => {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(this.beepVolume, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.8);
                
                oscillator.onended = () => {
                    audioContext.close();
                    resolve();
                };
                
                if (audioContext.state === 'suspended') {
                    audioContext.resume();
                }
                
            } catch (error) {
                reject(error);
            }
        });
    }
    
    async playConfirmationBeep() {
        return new Promise((resolve, reject) => {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                
                // First beep
                const oscillator1 = audioContext.createOscillator();
                const gainNode1 = audioContext.createGain();
                
                oscillator1.frequency.setValueAtTime(800, audioContext.currentTime);
                oscillator1.type = 'sine';
                
                gainNode1.gain.setValueAtTime(this.beepVolume, audioContext.currentTime);
                gainNode1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
                
                oscillator1.connect(gainNode1);
                gainNode1.connect(audioContext.destination);
                
                oscillator1.start(audioContext.currentTime);
                oscillator1.stop(audioContext.currentTime + 0.1);
                
                // Second beep
                const oscillator2 = audioContext.createOscillator();
                const gainNode2 = audioContext.createGain();
                
                oscillator2.frequency.setValueAtTime(800, audioContext.currentTime);
                oscillator2.type = 'sine';
                
                gainNode2.gain.setValueAtTime(this.beepVolume, audioContext.currentTime);
                gainNode2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
                
                oscillator2.connect(gainNode2);
                gainNode2.connect(audioContext.destination);
                
                oscillator2.start(audioContext.currentTime + 0.15);
                oscillator2.stop(audioContext.currentTime + 0.25);
                
                // Third beep
                const oscillator3 = audioContext.createOscillator();
                const gainNode3 = audioContext.createGain();
                
                oscillator3.frequency.setValueAtTime(800, audioContext.currentTime);
                oscillator3.type = 'sine';
                
                gainNode3.gain.setValueAtTime(this.beepVolume, audioContext.currentTime);
                gainNode3.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
                
                oscillator3.connect(gainNode3);
                gainNode3.connect(audioContext.destination);
                
                oscillator3.start(audioContext.currentTime + 0.3);
                oscillator3.stop(audioContext.currentTime + 0.4);
                
                oscillator3.onended = () => {
                    audioContext.close();
                    resolve();
                };
                
                if (audioContext.state === 'suspended') {
                    audioContext.resume();
                }
                
            } catch (error) {
                reject(error);
            }
        });
    }
    
    async speak(text, options = {}) {
        return new Promise((resolve, reject) => {
            if ('speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.volume = options.volume || 0.8;
                utterance.rate = options.rate || 1;
                utterance.pitch = options.pitch || 1;
                
                utterance.onend = () => {
                    console.log(`✅ Finished speaking: "${text}"`);
                    if (options.onend) options.onend();
                    resolve();
                };
                
                utterance.onerror = (error) => {
                    console.log(`❌ Speech error: ${error}`);
                    reject(error);
                };
                
                speechSynthesis.speak(utterance);
                console.log(`🔊 Speaking: "${text}"`);
            } else {
                console.log('❌ Speech synthesis not supported');
                reject('Speech synthesis not supported');
            }
        });
    }
    
    // Utility methods
    isSupported() {
        return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    }
    
    getStatus() {
        return this.isListening ? 'listening' : 'stopped';
    }
    
    setValidCommands(commands) {
        this.validCommands = commands;
    }
    
    addValidCommand(command) {
        this.validCommands.push(command);
    }
}

// Export for use in different environments
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VoiceUIService;
} else if (typeof window !== 'undefined') {
    window.VoiceUIService = VoiceUIService;
}
