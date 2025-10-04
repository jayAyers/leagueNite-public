// Offline-First Scoring System
// Handles score entry with or without internet connection

interface ScoreEntry {
  id: string;
  eventId: string;
  playerId: string;
  gameNumber: number;
  frameNumber: number;
  rollNumber: number;
  pins: number;
  timestamp: string;
  synced: boolean;
  localId: string; // For tracking before sync
}

interface GameState {
  eventId: string;
  playerId: string;
  gameNumber: number;
  frames: Frame[];
  totalScore: number;
  isComplete: boolean;
  lastUpdated: string;
  synced: boolean;
}

interface Frame {
  frameNumber: number;
  roll1: number | null;
  roll2: number | null;
  roll3: number | null; // Only for 10th frame
  score: number;
  isStrike: boolean;
  isSpare: boolean;
  isComplete: boolean;
}

interface SyncQueueItem {
  id: string;
  type: 'score' | 'game' | 'event';
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: string;
  retryCount: number;
  lastAttempt?: string;
}

export class OfflineScoreManager {
  private static readonly STORAGE_KEYS = {
    SCORES: 'offline_scores',
    GAMES: 'offline_games', 
    SYNC_QUEUE: 'sync_queue',
    CONNECTION_STATUS: 'connection_status'
  };

  private static syncQueue: SyncQueueItem[] = [];
  private static isOnline: boolean = navigator.onLine;
  private static syncInProgress: boolean = false;

  // Initialize the offline score manager
  static initialize() {
    console.log('🔧 OfflineScoreManager: Initializing...');
    
    // Load sync queue from storage
    this.loadSyncQueue();
    
    // Set up connection monitoring
    window.addEventListener('online', this.handleOnline.bind(this));
    window.addEventListener('offline', this.handleOffline.bind(this));
    
    // Set up periodic sync attempts
    setInterval(this.attemptSync.bind(this), 30000); // Try every 30 seconds
    
    console.log('🔧 OfflineScoreManager: Initialized successfully');
  }

  // Save score entry (works offline)
  static async saveScore(eventId: string, playerId: string, gameNumber: number, frameNumber: number, rollNumber: number, pins: number): Promise<string> {
    const scoreId = `score-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const scoreEntry: ScoreEntry = {
      id: scoreId,
      eventId,
      playerId,
      gameNumber,
      frameNumber,
      rollNumber,
      pins,
      timestamp: new Date().toISOString(),
      synced: false,
      localId: scoreId
    };

    // Save to local storage immediately
    const scores = this.getOfflineScores();
    scores.push(scoreEntry);
    localStorage.setItem(this.STORAGE_KEYS.SCORES, JSON.stringify(scores));
    
    // Add to sync queue
    this.addToSyncQueue('score', 'create', scoreEntry);
    
    console.log('🔧 OfflineScoreManager: Score saved locally:', scoreEntry);
    
    // Try to sync immediately if online
    if (this.isOnline) {
      this.attemptSync();
    }
    
    return scoreId;
  }

  // Save complete game state (works offline)
  static async saveGameState(gameState: GameState): Promise<void> {
    const games = this.getOfflineGames();
    const existingIndex = games.findIndex(g => g.eventId === gameState.eventId && g.playerId === gameState.playerId && g.gameNumber === gameState.gameNumber);
    
    gameState.lastUpdated = new Date().toISOString();
    gameState.synced = false;
    
    if (existingIndex >= 0) {
      games[existingIndex] = gameState;
      this.addToSyncQueue('game', 'update', gameState);
    } else {
      games.push(gameState);
      this.addToSyncQueue('game', 'create', gameState);
    }
    
    localStorage.setItem(this.STORAGE_KEYS.GAMES, JSON.stringify(games));
    console.log('🔧 OfflineScoreManager: Game state saved locally:', gameState);
    
    // Try to sync immediately if online
    if (this.isOnline) {
      this.attemptSync();
    }
  }

  // Get offline scores
  static getOfflineScores(): ScoreEntry[] {
    try {
      const scores = localStorage.getItem(this.STORAGE_KEYS.SCORES);
      return scores ? JSON.parse(scores) : [];
    } catch (error) {
      console.error('🔧 OfflineScoreManager: Error loading offline scores:', error);
      return [];
    }
  }

  // Get offline games
  static getOfflineGames(): GameState[] {
    try {
      const games = localStorage.getItem(this.STORAGE_KEYS.GAMES);
      return games ? JSON.parse(games) : [];
    } catch (error) {
      console.error('🔧 OfflineScoreManager: Error loading offline games:', error);
      return [];
    }
  }

  // Get game state for specific event/player/game
  static getGameState(eventId: string, playerId: string, gameNumber: number): GameState | null {
    const games = this.getOfflineGames();
    return games.find(g => g.eventId === eventId && g.playerId === playerId && g.gameNumber === gameNumber) || null;
  }

  // Add item to sync queue
  private static addToSyncQueue(type: 'score' | 'game' | 'event', action: 'create' | 'update' | 'delete', data: any) {
    const queueItem: SyncQueueItem = {
      id: `sync-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      action,
      data,
      timestamp: new Date().toISOString(),
      retryCount: 0
    };
    
    this.syncQueue.push(queueItem);
    this.saveSyncQueue();
    
    console.log('🔧 OfflineScoreManager: Added to sync queue:', queueItem);
  }

  // Load sync queue from storage
  private static loadSyncQueue() {
    try {
      const queue = localStorage.getItem(this.STORAGE_KEYS.SYNC_QUEUE);
      this.syncQueue = queue ? JSON.parse(queue) : [];
      console.log('🔧 OfflineScoreManager: Loaded sync queue:', this.syncQueue.length, 'items');
    } catch (error) {
      console.error('🔧 OfflineScoreManager: Error loading sync queue:', error);
      this.syncQueue = [];
    }
  }

  // Save sync queue to storage
  private static saveSyncQueue() {
    localStorage.setItem(this.STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(this.syncQueue));
  }

  // Handle online event
  private static handleOnline() {
    console.log('🔧 OfflineScoreManager: Connection restored - starting sync');
    this.isOnline = true;
    this.attemptSync();
  }

  // Handle offline event
  private static handleOffline() {
    console.log('🔧 OfflineScoreManager: Connection lost - switching to offline mode');
    this.isOnline = false;
  }

  // Attempt to sync queued items
  private static async attemptSync() {
    if (this.syncInProgress || !this.isOnline || this.syncQueue.length === 0) {
      return;
    }

    this.syncInProgress = true;
    console.log('🔧 OfflineScoreManager: Starting sync process...', this.syncQueue.length, 'items');

    const itemsToSync = [...this.syncQueue];
    
    for (const item of itemsToSync) {
      try {
        const success = await this.syncItem(item);
        
        if (success) {
          // Remove from queue
          this.syncQueue = this.syncQueue.filter(qi => qi.id !== item.id);
          console.log('🔧 OfflineScoreManager: Synced successfully:', item.id);
        } else {
          // Increment retry count
          item.retryCount++;
          item.lastAttempt = new Date().toISOString();
          
          // Remove if too many retries
          if (item.retryCount > 5) {
            this.syncQueue = this.syncQueue.filter(qi => qi.id !== item.id);
            console.warn('🔧 OfflineScoreManager: Max retries reached, removing:', item.id);
          }
        }
      } catch (error) {
        console.error('🔧 OfflineScoreManager: Sync error for item:', item.id, error);
        item.retryCount++;
        item.lastAttempt = new Date().toISOString();
      }
    }

    this.saveSyncQueue();
    this.syncInProgress = false;
    
    console.log('🔧 OfflineScoreManager: Sync process complete. Remaining items:', this.syncQueue.length);
  }

  // Sync individual item
  private static async syncItem(item: SyncQueueItem): Promise<boolean> {
    try {
      let apiUrl = '';
      let method = 'POST';
      let body = null;

      switch (item.type) {
        case 'score':
          apiUrl = `/api/scores`;
          method = item.action === 'create' ? 'POST' : item.action === 'update' ? 'PUT' : 'DELETE';
          body = item.action !== 'delete' ? JSON.stringify(item.data) : null;
          break;
          
        case 'game':
          apiUrl = `/api/games`;
          method = item.action === 'create' ? 'POST' : item.action === 'update' ? 'PUT' : 'DELETE';
          body = item.action !== 'delete' ? JSON.stringify(item.data) : null;
          break;
          
        case 'event':
          apiUrl = `/api/events`;
          method = item.action === 'create' ? 'POST' : item.action === 'update' ? 'PUT' : 'DELETE';
          body = item.action !== 'delete' ? JSON.stringify(item.data) : null;
          break;
          
        default:
          console.warn('🔧 OfflineScoreManager: Unknown sync item type:', item.type);
          return false;
      }

      const response = await fetch(`https://leaguenite-api-staging-ffg6htaxdzcubkfc.eastus-01.azurewebsites.net${apiUrl}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
        },
        body
      });

      if (response.ok) {
        // Mark as synced in local storage
        this.markAsSynced(item);
        return true;
      } else {
        console.warn('🔧 OfflineScoreManager: API call failed:', response.status, response.statusText);
        return false;
      }
    } catch (error) {
      console.error('🔧 OfflineScoreManager: Network error during sync:', error);
      return false;
    }
  }

  // Mark item as synced in local storage
  private static markAsSynced(item: SyncQueueItem) {
    if (item.type === 'score') {
      const scores = this.getOfflineScores();
      const scoreIndex = scores.findIndex(s => s.localId === item.data.localId);
      if (scoreIndex >= 0) {
        scores[scoreIndex].synced = true;
        localStorage.setItem(this.STORAGE_KEYS.SCORES, JSON.stringify(scores));
      }
    } else if (item.type === 'game') {
      const games = this.getOfflineGames();
      const gameIndex = games.findIndex(g => 
        g.eventId === item.data.eventId && 
        g.playerId === item.data.playerId && 
        g.gameNumber === item.data.gameNumber
      );
      if (gameIndex >= 0) {
        games[gameIndex].synced = true;
        localStorage.setItem(this.STORAGE_KEYS.GAMES, JSON.stringify(games));
      }
    }
  }

  // Get sync status
  static getSyncStatus(): { 
    isOnline: boolean; 
    queuedItems: number; 
    unsyncedScores: number; 
    unsyncedGames: number;
  } {
    const scores = this.getOfflineScores();
    const games = this.getOfflineGames();
    
    return {
      isOnline: this.isOnline,
      queuedItems: this.syncQueue.length,
      unsyncedScores: scores.filter(s => !s.synced).length,
      unsyncedGames: games.filter(g => !g.synced).length
    };
  }

  // Force sync attempt
  static async forcSync(): Promise<void> {
    console.log('🔧 OfflineScoreManager: Force sync requested');
    await this.attemptSync();
  }

  // Clear all offline data (use with caution)
  static clearOfflineData(): void {
    localStorage.removeItem(this.STORAGE_KEYS.SCORES);
    localStorage.removeItem(this.STORAGE_KEYS.GAMES);
    localStorage.removeItem(this.STORAGE_KEYS.SYNC_QUEUE);
    this.syncQueue = [];
    console.log('🔧 OfflineScoreManager: All offline data cleared');
  }

  // Get offline data summary
  static getOfflineDataSummary(): {
    totalScores: number;
    totalGames: number;
    oldestUnsyncedScore?: string;
    newestUnsyncedScore?: string;
  } {
    const scores = this.getOfflineScores();
    const unsyncedScores = scores.filter(s => !s.synced);
    
    return {
      totalScores: scores.length,
      totalGames: this.getOfflineGames().length,
      oldestUnsyncedScore: unsyncedScores.length > 0 ? 
        unsyncedScores.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())[0].timestamp : undefined,
      newestUnsyncedScore: unsyncedScores.length > 0 ? 
        unsyncedScores.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0].timestamp : undefined
    };
  }
}

// Initialize when module loads
OfflineScoreManager.initialize();

export default OfflineScoreManager;
