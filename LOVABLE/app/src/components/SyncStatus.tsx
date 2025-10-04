import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Database, 
  Clock, 
  CheckCircle,
  AlertTriangle,
  Trash2
} from 'lucide-react';
import { useOfflineScoring } from '@/hooks/useOfflineScoring';
import { QuickEventSyncService } from '@/services/quickEventSyncService';

interface SyncStatusProps {
  compact?: boolean;
  showDetails?: boolean;
}

export const SyncStatus: React.FC<SyncStatusProps> = ({ 
  compact = false, 
  showDetails = false 
}) => {
  const { 
    isOnline, 
    syncStatus, 
    forceSync, 
    clearOfflineData, 
    offlineDataSummary 
  } = useOfflineScoring();

  // Get Quick Events sync status
  const quickEventSyncService = QuickEventSyncService.getInstance();
  const quickEventSyncStatus = quickEventSyncService.getSyncStatus();

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {isOnline ? (
          <Badge variant="default" className="bg-green-500">
            <Wifi className="w-3 h-3 mr-1" />
            Online
          </Badge>
        ) : (
          <Badge variant="destructive">
            <WifiOff className="w-3 h-3 mr-1" />
            Offline
          </Badge>
        )}
        
        {syncStatus.queuedItems > 0 && (
          <Badge variant="outline" className="text-orange-600">
            <Database className="w-3 h-3 mr-1" />
            {syncStatus.queuedItems} pending
          </Badge>
        )}
        
        {quickEventSyncStatus.queuedItems > 0 && (
          <Badge variant="outline" className="text-blue-600">
            <Database className="w-3 h-3 mr-1" />
            {quickEventSyncStatus.queuedItems} Quick Events
          </Badge>
        )}
      </div>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          {isOnline ? (
            <Wifi className="w-4 h-4 text-green-500" />
          ) : (
            <WifiOff className="w-4 h-4 text-red-500" />
          )}
          Connection Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Connection Status */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Network</span>
          {isOnline ? (
            <Badge variant="default" className="bg-green-500">
              <Wifi className="w-3 h-3 mr-1" />
              Online
            </Badge>
          ) : (
            <Badge variant="destructive">
              <WifiOff className="w-3 h-3 mr-1" />
              Offline
            </Badge>
          )}
        </div>

        {/* Sync Queue Status */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Sync Queue</span>
          <div className="flex items-center gap-2">
            {syncStatus.queuedItems > 0 ? (
              <Badge variant="outline" className="text-orange-600">
                <Clock className="w-3 h-3 mr-1" />
                {syncStatus.queuedItems} pending
              </Badge>
            ) : (
              <Badge variant="outline" className="text-green-600">
                <CheckCircle className="w-3 h-3 mr-1" />
                Synced
              </Badge>
            )}
          </div>
        </div>

        {/* Quick Events Sync Status */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Quick Events</span>
          <div className="flex items-center gap-2">
            {quickEventSyncStatus.queuedItems > 0 ? (
              <Badge variant="outline" className="text-blue-600">
                <Database className="w-3 h-3 mr-1" />
                {quickEventSyncStatus.queuedItems} pending
              </Badge>
            ) : (
              <Badge variant="outline" className="text-green-600">
                <CheckCircle className="w-3 h-3 mr-1" />
                Synced
              </Badge>
            )}
          </div>
        </div>

        {/* Offline Data Summary */}
        {showDetails && (
          <div className="space-y-2 pt-2 border-t">
            <h4 className="text-sm font-medium">Offline Data</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Scores:</span>
                <span>{offlineDataSummary.totalScores}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Games:</span>
                <span>{offlineDataSummary.totalGames}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Unsynced Scores:</span>
                <span className={syncStatus.unsyncedScores > 0 ? "text-orange-600" : "text-green-600"}>
                  {syncStatus.unsyncedScores}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Unsynced Games:</span>
                <span className={syncStatus.unsyncedGames > 0 ? "text-orange-600" : "text-green-600"}>
                  {syncStatus.unsyncedGames}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button 
            size="sm" 
            variant="outline" 
            onClick={forceSync}
            disabled={!isOnline || syncStatus.queuedItems === 0}
            className="flex-1"
          >
            <RefreshCw className="w-3 h-3 mr-1" />
            Sync Scores
          </Button>
          
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => quickEventSyncService.forceSync()}
            disabled={!isOnline || quickEventSyncStatus.queuedItems === 0}
            className="flex-1"
          >
            <Database className="w-3 h-3 mr-1" />
            Sync Quick Events
          </Button>
          
          {showDetails && (
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => {
                if (confirm('Clear all offline data? This cannot be undone.')) {
                  clearOfflineData();
                }
              }}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          )}
        </div>

        {/* Offline Mode Message */}
        {!isOnline && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">Offline Mode</span>
            </div>
            <p className="text-xs text-yellow-700">
              Scores are being saved locally and will sync when connection is restored.
            </p>
          </div>
        )}

        {/* Sync Pending Message */}
        {isOnline && syncStatus.queuedItems > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Database className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">Sync Pending</span>
            </div>
            <p className="text-xs text-blue-700">
              {syncStatus.queuedItems} items waiting to sync to the server.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SyncStatus;
