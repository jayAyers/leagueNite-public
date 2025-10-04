import { useState, useEffect, useCallback } from 'react';
import OfflineScoreManager from '@/services/offlineScoreManager';

interface UseOfflineScoringReturn {
  // Connection status
  isOnline: boolean;
  syncStatus: {
    isOnline: boolean;
    queuedItems: number;
    unsyncedScores: number;
    unsyncedGames: number;
  };
  
  // Scoring functions
  saveScore: (eventId: string, playerId: string, gameNumber: number, frameNumber: number, rollNumber: number, pins: number) => Promise<string>;
  saveGameState: (gameState: any) => Promise<void>;
  getGameState: (eventId: string, playerId: string, gameNumber: number) => any;
  
  // Sync functions
  forceSync: () => Promise<void>;
  clearOfflineData: () => void;
  
  // Data summary
  offlineDataSummary: {
    totalScores: number;
    totalGames: number;
    oldestUnsyncedScore?: string;
    newestUnsyncedScore?: string;
  };
}

export const useOfflineScoring = (): UseOfflineScoringReturn => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState(OfflineScoreManager.getSyncStatus());
  const [offlineDataSummary, setOfflineDataSummary] = useState(OfflineScoreManager.getOfflineDataSummary());

  // Update connection status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      updateSyncStatus();
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      updateSyncStatus();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Update sync status periodically
  const updateSyncStatus = useCallback(() => {
    setSyncStatus(OfflineScoreManager.getSyncStatus());
    setOfflineDataSummary(OfflineScoreManager.getOfflineDataSummary());
  }, []);

  useEffect(() => {
    const interval = setInterval(updateSyncStatus, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, [updateSyncStatus]);

  // Scoring functions
  const saveScore = useCallback(async (eventId: string, playerId: string, gameNumber: number, frameNumber: number, rollNumber: number, pins: number) => {
    const scoreId = await OfflineScoreManager.saveScore(eventId, playerId, gameNumber, frameNumber, rollNumber, pins);
    updateSyncStatus();
    return scoreId;
  }, [updateSyncStatus]);

  const saveGameState = useCallback(async (gameState: any) => {
    await OfflineScoreManager.saveGameState(gameState);
    updateSyncStatus();
  }, [updateSyncStatus]);

  const getGameState = useCallback((eventId: string, playerId: string, gameNumber: number) => {
    return OfflineScoreManager.getGameState(eventId, playerId, gameNumber);
  }, []);

  // Sync functions
  const forceSync = useCallback(async () => {
    await OfflineScoreManager.forcSync();
    updateSyncStatus();
  }, [updateSyncStatus]);

  const clearOfflineData = useCallback(() => {
    OfflineScoreManager.clearOfflineData();
    updateSyncStatus();
  }, [updateSyncStatus]);

  return {
    isOnline,
    syncStatus,
    saveScore,
    saveGameState,
    getGameState,
    forceSync,
    clearOfflineData,
    offlineDataSummary
  };
};

export default useOfflineScoring;
