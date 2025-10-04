import React, { useState, useEffect } from 'react';
import './Scoresheet.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Trophy, Medal, TrendingUp, TrendingDown, Minus, Plus, Crown, Star, Target, User } from 'lucide-react';
import VoiceUI from '@/components/ui/VoiceUI';
import { 
  ScoresheetEvent, 
  ScoresheetPlayer, 
  convertUnifiedEventToScoresheet, 
  updateUnifiedEventFromScoresheet 
} from '@/utils/scoresheetDataConverter';
import { UnifiedEvent } from '@/types/unifiedEvent';

interface ScoresheetComponentProps {
  event: UnifiedEvent;
  onEventUpdate: (updatedEvent: UnifiedEvent) => void;
  className?: string;
  tableOptions?: {
    showHdcp: boolean;
    showPlusMinus200: boolean;
    showRank: boolean;
    showAvg: boolean;
    showName: boolean;
    showHdcpPersonal: boolean;
    showGames: boolean;
    showScratch: boolean;
    showHdcpTotal: boolean;
    showTotal: boolean;
    showBottomTotal: boolean;
    showBottomHandicap: boolean;
    showBottomHdcpTotal: boolean;
    allowAlias: boolean;
  };
}

const ScoresheetComponent: React.FC<ScoresheetComponentProps> = ({ 
  event, 
  onEventUpdate, 
  className = "",
  tableOptions = {
    showHdcp: false,
    showPlusMinus200: false,
    showRank: false,
    showAvg: false,
    showName: false,
    showHdcpPersonal: false,
    showGames: false,
    showScratch: false,
    showHdcpTotal: false,
    showTotal: false,
    showBottomTotal: true,
    showBottomHandicap: true,
    showBottomHdcpTotal: true,
    allowAlias: false,
  }
}) => {
  // Convert UnifiedEvent to Scoresheet format
  const [scoresheetEvent, setScoresheetEvent] = useState<ScoresheetEvent>(() => 
    convertUnifiedEventToScoresheet(event)
  );

  // UI state
  const [editingCell, setEditingCell] = useState<{ playerId: string; gameIndex: number } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ playerId: string; gameIndex: number } | null>(null);
  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  // Disable HDCP when in Scratch mode
  const [showHandicap, setShowHandicap] = useState(event.matchType === 'handicap' ? false : false);
  const [showPlusMinus200, setShowPlusMinus200] = useState(false);
  const [activeBottomTab, setActiveBottomTab] = useState<'player' | 'admin'>('player');
  const [currentGameSet, setCurrentGameSet] = useState(0);
  const [sortField, setSortField] = useState<'position' | 'average' | 'scratch' | 'hdcpTotal'>('position');
  const [sortDirection, setSortDirection] = useState<'default' | 'asc' | 'desc'>('default');
  
  // Voice UI state
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [selectedGameIndex, setSelectedGameIndex] = useState<number>(0);
  
  // Profile modal state
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedProfilePlayer, setSelectedProfilePlayer] = useState<ScoresheetPlayer | null>(null);

  // Update scoresheet when event prop changes
  useEffect(() => {
    console.log('🔄 Converting UnifiedEvent to Scoresheet:', event);
    console.log('🔄 Event players:', event.players);
    const converted = convertUnifiedEventToScoresheet(event);
    console.log('🔄 Converted scoresheet players:', converted.players);
    setScoresheetEvent(converted);

    // Reset HDCP toggles when in scratch mode (but keep +/- 200)
    if (event.matchType === 'scratch') {
      setShowHandicap(false);
      // Keep +/- 200 as it's useful in scratch mode
    } else if (event.matchType === 'handicap' && tableOptions.showHdcp) {
      // When switching to handicap mode and HDCP is enabled in options, show the toggle
      setShowHandicap(true);
    }
  }, [event, tableOptions.showHdcp]);

  // Ensure currentGameSet doesn't go beyond valid range
  const maxGameSet = Math.floor((scoresheetEvent.totalGames - 1) / 3);
  const validCurrentGameSet = Math.min(currentGameSet, maxGameSet);

  // Calculate totals for current 3-game set
  const getCurrentGameRange = () => {
    const start = validCurrentGameSet * 3;
    const end = Math.min(start + 3, scoresheetEvent.totalGames);
    return { start, end };
  };

  const currentRange = getCurrentGameRange();
  
  // Calculate totals for current 3-game set only
  const totals = {
    games: [
      (scoresheetEvent.players || []).reduce((sum, player) => sum + (player.games[currentRange.start] || 0), 0),
      (scoresheetEvent.players || []).reduce((sum, player) => sum + (player.games[currentRange.start + 1] || 0), 0),
      (scoresheetEvent.players || []).reduce((sum, player) => sum + (player.games[currentRange.start + 2] || 0), 0)
    ],
    scratch: (scoresheetEvent.players || []).reduce((sum, player) => {
      const currentGames = player.games.slice(currentRange.start, currentRange.end);
      return sum + currentGames.reduce((gameSum, score) => gameSum + score, 0);
    }, 0),
    handicap: event.matchType === 'scratch' ? 0 : (scoresheetEvent.players || []).reduce((sum, player) => sum + (player.handicap || 0), 0),
    hdcpTotal: (scoresheetEvent.players || []).reduce((sum, player) => {
      const currentGames = player.games.slice(currentRange.start, currentRange.end);
      const currentScratch = currentGames.reduce((gameSum, score) => gameSum + score, 0);
      const hdcp = event.matchType === 'scratch' ? 0 : (player.handicap || 0);
      return sum + currentScratch + hdcp;
    }, 0),
    average: Math.round((scoresheetEvent.players || []).reduce((sum, player) => sum + (player.average || 0), 0) / (scoresheetEvent.players || []).length)
  };

  // Calculate FULL SERIES totals (all games) for Results columns
  const totalPlayerHandicap = event.matchType === 'scratch' ? 0 : (scoresheetEvent.players || []).reduce((sum, player) => sum + (player.handicap || 0), 0);
  const fullSeriesTotals = {
    scratch: (scoresheetEvent.players || []).reduce((sum, player) => {
      return sum + (player.games || []).reduce((playerSum, score) => playerSum + (score || 0), 0);
    }, 0),
    handicap: event.matchType === 'scratch' ? 0 : (totalPlayerHandicap * scoresheetEvent.totalGames), // Total handicap for all players x total games
    total: 0 // Will be calculated below
  };
  fullSeriesTotals.total = fullSeriesTotals.scratch + fullSeriesTotals.handicap;

  // Sorting function
  const sortedPlayers = [...(scoresheetEvent.players || [])].sort((a, b) => {
    let aValue: number, bValue: number;
    
    switch (sortField) {
      case 'average':
        aValue = (showHandicap && event.matchType !== 'scratch') ? (a.average || 0) + (a.handicap || 0) : (a.average || 0);
        bValue = (showHandicap && event.matchType !== 'scratch') ? (b.average || 0) + (b.handicap || 0) : (b.average || 0);
        break;
      case 'scratch':
        aValue = (a.games || []).reduce((sum, score) => sum + (score || 0), 0);
        bValue = (b.games || []).reduce((sum, score) => sum + (score || 0), 0);
        break;
      case 'hdcpTotal':
        const aScratch = (a.games || []).reduce((sum, score) => sum + (score || 0), 0);
        const bScratch = (b.games || []).reduce((sum, score) => sum + (score || 0), 0);
        aValue = aScratch + ((a.handicap || 0) * scoresheetEvent.totalGames);
        bValue = bScratch + ((b.handicap || 0) * scoresheetEvent.totalGames);
        break;
      default:
        aValue = a.position || 0;
        bValue = b.position || 0;
    }
    
    if (sortDirection === 'asc') {
      return aValue - bValue;
    } else if (sortDirection === 'desc') {
      return bValue - aValue;
    } else {
      return aValue - bValue; // Default ascending
    }
  });

  // Update position after sorting
  const playersWithUpdatedPosition = sortedPlayers.map((player, index) => ({
    ...player,
    position: index + 1
  }));

  const handleSort = (field: 'position' | 'average' | 'scratch' | 'hdcpTotal') => {
    if (sortField === field) {
      setSortDirection(prev => 
        prev === 'default' ? 'asc' : prev === 'asc' ? 'desc' : 'default'
      );
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) return <Minus className="h-3 w-3" />;
    
    switch (sortDirection) {
      case 'asc': return <TrendingUp className="h-3 w-3" />;
      case 'desc': return <TrendingDown className="h-3 w-3" />;
      default: return <Minus className="h-3 w-3" />;
    }
  };

  const navigateToGameSet = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && validCurrentGameSet > 0) {
      setCurrentGameSet(validCurrentGameSet - 1);
    } else if (direction === 'next' && validCurrentGameSet < maxGameSet) {
      setCurrentGameSet(validCurrentGameSet + 1);
    }
  };

  const handleGameNavigation = (direction: 'prev' | 'next') => {
    navigateToGameSet(direction);
  };

  const handleTotalGamesChange = (change: number) => {
    const newTotalGames = scoresheetEvent.totalGames + change;
    
    if (newTotalGames < 1) return; // Can't have less than 1 game
    
    // Check if we're trying to reduce games that have scores
    if (change < 0) {
      const hasScoresInGamesToRemove = (scoresheetEvent.players || []).some(player => {
        for (let i = newTotalGames; i < scoresheetEvent.totalGames; i++) {
          if (player.games[i] !== undefined && player.games[i] !== null && player.games[i] > 0) {
            return true;
          }
        }
        return false;
      });

      if (hasScoresInGamesToRemove) {
        const confirmed = window.confirm(
          `Warning: You are about to remove games that contain scores. This action cannot be undone.\n\nAre you sure you want to reduce the total games from ${scoresheetEvent.totalGames} to ${newTotalGames}?`
        );
        if (!confirmed) return;
      }
    }

    // Update the scoresheet event
    const updatedPlayers = (scoresheetEvent.players || []).map(player => {
      let newGames = [...player.games];
      
      if (change > 0) {
        // Adding games - pad with undefined
        while (newGames.length < newTotalGames) {
          newGames.push(undefined);
        }
    } else {
        // Removing games - truncate array
        newGames = newGames.slice(0, newTotalGames);
      }
      
      // Recalculate totals
      const newScratch = newGames.reduce((sum, score) => sum + (score || 0), 0);
      const hdcp = event.matchType === 'scratch' ? 0 : (player.handicap || 0);
      const newHdcpTotal = newScratch + (hdcp * newTotalGames);
      const newAverage = newGames.filter(s => s && s > 0).length > 0 
        ? Math.round(newScratch / newGames.filter(s => s && s > 0).length) 
        : 0;

      return {
        ...player,
        games: newGames,
        scratch: newScratch,
        hdcpTotal: newHdcpTotal,
        average: newAverage
      };
    });

    const updatedScoresheetEvent = {
      ...scoresheetEvent,
      totalGames: newTotalGames,
      players: updatedPlayers
    };

    setScoresheetEvent(updatedScoresheetEvent);

    // Adjust current game set if needed
    const newMaxGameSet = Math.floor((newTotalGames - 1) / 3);
    if (currentGameSet > newMaxGameSet) {
      setCurrentGameSet(newMaxGameSet);
    }

    // Update the original event
    const updatedUnifiedEvent = updateUnifiedEventFromScoresheet(event, updatedScoresheetEvent);
    onEventUpdate(updatedUnifiedEvent);

    console.log('Total games changed to:', newTotalGames);
  };

  const handleCellClick = (playerId: string, gameIndex: number) => {
    const player = scoresheetEvent.players?.find(p => p.id === playerId);
    if (!player) return;
    
    setEditingCell({ playerId, gameIndex });
    setEditValue(player.games[gameIndex]?.toString() || '');
  };

  const handleInlineEdit = (value: string, playerId: string, gameIndex: number) => {
    setEditValue(value);
    
    // Auto-save after typing stops for 500ms
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
    }

    const timer = setTimeout(() => {
      const score = parseInt(value);
      if (!isNaN(score) && score >= 0 && score <= 300) {
        saveScore(playerId, gameIndex, score);
      }
    }, 500);

    setAutoSaveTimer(timer);
  };

  const saveScore = (playerId: string, gameIndex: number, score: number) => {
    const updatedPlayers = (scoresheetEvent.players || []).map(player => {
      if (player.id === playerId) {
        const newGames = [...(player.games || [])];
        newGames[gameIndex] = score;
        const newScratch = newGames.reduce((sum, s) => sum + (s || 0), 0);
        const hdcp = event.matchType === 'scratch' ? 0 : (player.handicap || 0);
        const newHdcpTotal = newScratch + (hdcp * scoresheetEvent.totalGames);
        const newAverage = newGames.filter(s => s && s > 0).length > 0 
          ? Math.round(newScratch / newGames.filter(s => s && s > 0).length) 
          : 0;
        
        return {
          ...player,
          games: newGames,
          scratch: newScratch,
          hdcpTotal: newHdcpTotal,
          average: newAverage
        };
      }
      return player;
    });
    
    const updatedScoresheetEvent = {
      ...scoresheetEvent,
      players: updatedPlayers
    };
    
    setScoresheetEvent(updatedScoresheetEvent);
    
    // Convert back to UnifiedEvent and notify parent
    const updatedUnifiedEvent = updateUnifiedEventFromScoresheet(event, updatedScoresheetEvent);
    onEventUpdate(updatedUnifiedEvent);
  };


  const handleKeyDown = (e: React.KeyboardEvent, playerId: string, gameIndex: number) => {
    const players = scoresheetEvent.players || [];
    const currentPlayerIndex = players.findIndex(p => p.id === playerId);
    
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      
      // Save current score
      const score = parseInt(editValue);
      if (!isNaN(score) && score >= 0 && score <= 300) {
        saveScore(playerId, gameIndex, score);
      }
      
      // Move to next cell (next player, same game)
      const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
      const nextPlayerId = players[nextPlayerIndex].id;
      
      setEditingCell({ playerId: nextPlayerId, gameIndex });
      setEditValue(players[nextPlayerIndex].games[gameIndex]?.toString() || '');
      
      // Focus the new input after state update
      setTimeout(() => {
        const nextInput = document.querySelector(`[data-cell="${nextPlayerId}-${gameIndex}"]`) as HTMLInputElement;
        nextInput?.focus();
        nextInput?.select();
      }, 0);
    }
    
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextGameIndex = Math.min(gameIndex + 1, scoresheetEvent.totalGames - 1);
      if (nextGameIndex !== gameIndex) {
        setEditingCell({ playerId, gameIndex: nextGameIndex });
        setEditValue(players[currentPlayerIndex].games[nextGameIndex]?.toString() || '');
      }
    }
    
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevGameIndex = Math.max(gameIndex - 1, 0);
      if (prevGameIndex !== gameIndex) {
        setEditingCell({ playerId, gameIndex: prevGameIndex });
        setEditValue(players[currentPlayerIndex].games[prevGameIndex]?.toString() || '');
      }
    }
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextPlayerIndex = Math.min(currentPlayerIndex + 1, players.length - 1);
      if (nextPlayerIndex !== currentPlayerIndex) {
        const nextPlayerId = players[nextPlayerIndex].id;
        setEditingCell({ playerId: nextPlayerId, gameIndex });
        setEditValue(players[nextPlayerIndex].games[gameIndex]?.toString() || '');
      }
    }
    
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevPlayerIndex = Math.max(currentPlayerIndex - 1, 0);
      if (prevPlayerIndex !== currentPlayerIndex) {
        const prevPlayerId = players[prevPlayerIndex].id;
        setEditingCell({ playerId: prevPlayerId, gameIndex });
        setEditValue(players[prevPlayerIndex].games[gameIndex]?.toString() || '');
      }
    }
    
    if (e.key === 'Escape') {
      e.preventDefault();
      setEditingCell(null);
      setEditValue('');
    }
  };

  const handleSaveScore = () => {
    if (selectedCell) {
      const newScore = parseInt(editValue);
      if (!isNaN(newScore) && newScore >= 0 && newScore <= 300) {
        // Update the player's game score
        const updatedPlayers = (scoresheetEvent.players || []).map(player => {
          if (player.id === selectedCell.playerId) {
            const newGames = [...(player.games || [])];
            newGames[selectedCell.gameIndex] = newScore;
        const newScratch = newGames.reduce((sum, score) => sum + (score || 0), 0);
            const hdcp = event.matchType === 'scratch' ? 0 : (player.handicap || 0);
            const newHdcpTotal = newScratch + (hdcp * scoresheetEvent.totalGames);
        const newAverage = Math.round(newScratch / newGames.length);
        
        return {
          ...player,
          games: newGames,
          scratch: newScratch,
          hdcpTotal: newHdcpTotal,
          average: newAverage
        };
      }
      return player;
    });
    
        // Update scoresheet event
        const updatedScoresheetEvent = {
          ...scoresheetEvent,
      players: updatedPlayers
        };
        
        setScoresheetEvent(updatedScoresheetEvent);
        
        // Convert back to UnifiedEvent and notify parent
        const updatedUnifiedEvent = updateUnifiedEventFromScoresheet(event, updatedScoresheetEvent);
        onEventUpdate(updatedUnifiedEvent);
        
        console.log('Updated players:', updatedPlayers);
      }
    }
    // Don't close the modal - keep it open for continuous editing
    // setShowEditModal(false);
    // setSelectedCell(null);
    // setEditValue('');
  };

  const handleNewGame = () => {
    // Add a new game to all players
    const updatedPlayers = (scoresheetEvent.players || []).map(player => ({
      ...player,
      games: [...player.games, undefined] // Add a new empty game (undefined = no score entered)
    }));

    const updatedScoresheetEvent = {
      ...scoresheetEvent,
      totalGames: scoresheetEvent.totalGames + 1,
      players: updatedPlayers
    };

    setScoresheetEvent(updatedScoresheetEvent);

    // Navigate to the new game set if needed
    const newMaxGameSet = Math.floor((updatedScoresheetEvent.totalGames - 1) / 3);
    if (currentGameSet < newMaxGameSet) {
      setCurrentGameSet(newMaxGameSet);
    }

    // Convert back to UnifiedEvent and notify parent
    const updatedUnifiedEvent = updateUnifiedEventFromScoresheet(event, updatedScoresheetEvent);
    onEventUpdate(updatedUnifiedEvent);

    console.log('Added new game. Total games:', updatedScoresheetEvent.totalGames, 'Current game set:', newMaxGameSet);
  };

  const handleCancelEdit = () => {
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      setAutoSaveTimer(null);
    }
    setShowEditModal(false);
    setSelectedCell(null);
    setEditValue('');
  };

  // Auto-save functionality
  useEffect(() => {
    if (selectedCell && editValue && editValue !== '') {
      // Clear existing timer
      if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
      }

      // Set new timer for auto-save after 2 seconds of inactivity
      const timer = setTimeout(() => {
        const score = parseInt(editValue);
        if (!isNaN(score) && score >= 0 && score <= 300) {
          handleSaveScore();
        }
      }, 2000);

      setAutoSaveTimer(timer);
    }

    // Cleanup timer on unmount or when dependencies change
    return () => {
      if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
      }
    };
  }, [editValue, selectedCell, autoSaveTimer]);

  const navigatePlayer = (direction: number) => {
    if (!selectedCell) return;
    
    const currentPlayerIndex = (scoresheetEvent.players || []).findIndex(p => p.id === selectedCell.playerId);
    const newPlayerIndex = (currentPlayerIndex + direction + (scoresheetEvent.players || []).length) % (scoresheetEvent.players || []).length;
    const newPlayer = (scoresheetEvent.players || [])[newPlayerIndex];
    
    setSelectedCell({ 
      playerId: newPlayer.id, 
      gameIndex: selectedCell.gameIndex 
    });
    setEditValue((newPlayer.games[selectedCell.gameIndex] || 0).toString());
  };

  const getGameClassName = (score: number, gameIndex: number) => {
    const maxScore = Math.max(...(scoresheetEvent.players || []).map(p => p.games[gameIndex] || 0));
    if (score === maxScore && score > 0) {
      return 'bg-green-500 text-white font-bold';
    }
    return 'text-orange-500 font-semibold';
  };

  const getPositionIcon = (position: number) => {
    switch (position) {
      case 1: return <Trophy className="h-3 w-3 text-yellow-500" />;
      case 2: return <Medal className="h-3 w-3 text-gray-400" />;
      case 3: return <Medal className="h-3 w-3 text-amber-600" />;
      default: return <span className="text-xs">#{position}</span>;
    }
  };

  const areAllScoresEntered = () => {
    // Check if all players have scores for all games (not just current range)
    return (scoresheetEvent.players || []).every(player => {
      return (player.games || []).every(score => score !== undefined && score !== null && score >= 0);
    });
  };

  // Voice UI handlers
  const handleVoiceCommand = (command: string, confidence: number) => {
    console.log('Voice command received:', command, 'Confidence:', confidence);
    
    // Parse voice commands for scoring
    const lowerCommand = command.toLowerCase();
    
    // Handle score entry
    const scoreMatch = lowerCommand.match(/(\d+)\s+(?:pins?|points?)/);
    if (scoreMatch && selectedPlayerId && selectedGameIndex !== null) {
      const score = parseInt(scoreMatch[1]);
      if (score >= 0 && score <= 300) {
        handleVoiceScoreUpdate(selectedPlayerId, selectedGameIndex, score);
      }
    }
    
    // Handle strike
    if (lowerCommand.includes('strike') && selectedPlayerId && selectedGameIndex !== null) {
      handleVoiceScoreUpdate(selectedPlayerId, selectedGameIndex, 10);
    }
    
    // Handle spare
    if (lowerCommand.includes('spare') && selectedPlayerId && selectedGameIndex !== null) {
      handleVoiceScoreUpdate(selectedPlayerId, selectedGameIndex, 10);
    }
    
    // Handle miss
    if ((lowerCommand.includes('miss') || lowerCommand.includes('gutter') || lowerCommand.includes('zero')) && selectedPlayerId && selectedGameIndex !== null) {
      handleVoiceScoreUpdate(selectedPlayerId, selectedGameIndex, 0);
    }
  };

  const handleVoiceScoreUpdate = (playerId: string, gameIndex: number, score: number) => {
    console.log(`🎤 Voice score update: ${playerId} game ${gameIndex + 1} = ${score}`);
    
    // Find the player by ID first, then by name if ID doesn't match
    let player = (scoresheetEvent.players || []).find(p => p.id === playerId);
    
    // If not found by ID, try to find by name (handle cases where VoiceUI passes name instead of ID)
    if (!player) {
      console.log(`🔍 Player not found by ID, trying to find by name: ${playerId}`);
      player = (scoresheetEvent.players || []).find(p => {
        const playerNameLower = p.name.toLowerCase();
        const searchNameLower = playerId.toLowerCase();
        
        // Try exact match first
        if (playerNameLower === searchNameLower) return true;
        
        // Try partial match - check if search terms are contained in player name
        const searchTerms = searchNameLower.split(' ');
        return searchTerms.every(term => 
          term.length > 1 && playerNameLower.includes(term)
        );
      });
    }
    
    if (!player) {
      console.error(`❌ Player not found: ${playerId}`);
      console.error(`Available players:`, (scoresheetEvent.players || []).map(p => ({ id: p.id, name: p.name })));
      return;
    }
    
    console.log(`✅ Found player: ${player.name} (ID: ${player.id})`);
    
    // Update the player's game score
    const updatedPlayers = (scoresheetEvent.players || []).map(p => {
      if (p.id === player.id) {
        const newGames = [...(p.games || [])];
        newGames[gameIndex] = score;
        const newScratch = newGames.reduce((sum, score) => sum + (score || 0), 0);
        const newHdcpTotal = newScratch + ((p.handicap || 0) * scoresheetEvent.totalGames);
        const newAverage = Math.round(newScratch / newGames.length);
        
        return {
          ...p,
          games: newGames,
          scratch: newScratch,
          hdcpTotal: newHdcpTotal,
          average: newAverage
        };
      }
      return p;
    });
    
    // Update scoresheet event
    const updatedScoresheetEvent = {
      ...scoresheetEvent,
      players: updatedPlayers
    };
    
    setScoresheetEvent(updatedScoresheetEvent);
    
    // Convert back to UnifiedEvent and notify parent
    const updatedUnifiedEvent = updateUnifiedEventFromScoresheet(event, updatedScoresheetEvent);
    onEventUpdate(updatedUnifiedEvent);
    
    console.log(`✅ Updated ${player.name}'s game ${gameIndex + 1} to ${score}`);
  };

  const handleVoicePlayerSelect = (playerName: string) => {
    console.log('🎤 handleVoicePlayerSelect called with:', playerName);
    console.log('🎤 Available players:', (scoresheetEvent.players || []).map(p => p.name));
    
    if (!playerName) {
      // Deselect player
      setSelectedPlayerId(null);
      console.log('Voice player deselected');
      return;
    }
    
    // Find player by name (more flexible matching)
    const player = (scoresheetEvent.players || []).find(p => {
      const playerNameLower = p.name.toLowerCase();
      const searchNameLower = playerName.toLowerCase();
      
      // Try exact match first
      if (playerNameLower === searchNameLower) return true;
      
      // Try partial match (first name or last name)
      const nameParts = playerNameLower.split(' ');
      const searchParts = searchNameLower.split(' ');
      
      // Check if any part of the search matches any part of the player name
      return nameParts.some(part => 
        searchParts.some(searchPart => 
          part.includes(searchPart) || searchPart.includes(part)
        )
      );
    });
    
    if (player) {
      setSelectedPlayerId(player.id);
      setSelectedGameIndex(currentRange.start);
      console.log('✅ Voice player selected:', player.name, 'ID:', player.id);
    } else {
      console.log('❌ Voice player not found:', playerName);
      console.log('Available players:', (scoresheetEvent.players || []).map(p => p.name));
    }
  };

  return (
    <div className={`scoresheet-container ${className}`}>
      <Card>
        <CardHeader>
      <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <CardTitle className="text-lg font-semibold">{scoresheetEvent.name}</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline">
                  {scoresheetEvent.totalGames} {scoresheetEvent.totalGames === 1 ? 'Game' : 'Games'}
                </Badge>
                <Badge variant="outline" className="text-xs text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600">
                  {(() => {
                    // Extract date from ISO string to match the input format exactly
                    const dateStr = event.startDate;
                    if (dateStr && dateStr.includes('T')) {
                      const datePart = dateStr.split('T')[0]; // Get YYYY-MM-DD part
                      const [year, month, day] = datePart.split('-');
                      return `${month}/${day}/${year}`;
                    }
                    // Fallback for non-ISO dates
                    return dateStr || 'No date set';
                  })()}
                  {event.startTime && (
                    <span className="ml-1 opacity-75">
                      {event.startTime}
                    </span>
                  )}
                </Badge>
              </div>
              {/* Match Type Indicator */}
              <Badge 
                variant={event.matchType === 'scratch' ? 'secondary' : 'default'}
                className={`flex items-center gap-1 ${
                  event.matchType === 'scratch' 
                    ? 'bg-blue-100 text-blue-800 border-blue-200' 
                    : 'bg-green-100 text-green-800 border-green-200'
                }`}
              >
                {event.matchType === 'scratch' ? (
                  <>
                    <Target className="w-3 h-3" />
                    <span>Scratch</span>
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-3 h-3" />
                    <span>Handicap</span>
                  </>
                )}
              </Badge>
        </div>
        
            {/* Controls */}
            <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
                {/* Selected Player Indicator */}
                {selectedPlayerId && (
                  <div className="flex items-center gap-2 bg-primary/10 border border-primary rounded-lg p-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">
                      Selected: {(scoresheetEvent.players || []).find(p => p.id === selectedPlayerId)?.name || 'Unknown'}
                    </span>
                  </div>
                )}
          </div>
          
              <div className="flex items-center gap-2">
                {/* Game Navigation Controls */}
                {Math.floor((scoresheetEvent.totalGames - 1) / 3) > 0 && (
                  <div className="flex items-center gap-1 mr-2">
              <Button
                variant="outline"
                size="sm"
                      onClick={() => handleGameNavigation('prev')}
                      disabled={currentGameSet === 0}
                      className="px-2"
                    >
                      <ChevronLeft className="h-4 w-4" />
              </Button>
                    <span className="text-sm font-medium px-2">
                      Games {currentRange.start + 1}-{Math.min(currentRange.start + 3, scoresheetEvent.totalGames)}
              </span>
              <Button
                variant="outline"
                size="sm"
                      onClick={() => handleGameNavigation('next')}
                      disabled={currentGameSet >= Math.floor((scoresheetEvent.totalGames - 1) / 3)}
                      className="px-2"
                    >
                      <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}

                {/* New Game Button */}
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => {
                    handleNewGame();
                  }}
                  disabled={!areAllScoresEntered()}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  New Game
                </Button>
        </div>
      </div>
        </div>
        </CardHeader>
        
        <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
              <thead className="bg-muted/50">
              <tr>
                  {tableOptions.showRank && (
                <th 
                  onClick={() => handleSort('position')}
                      className="text-left p-2 cursor-pointer hover:bg-muted/70 text-sm font-medium"
                >
                      <div className="flex items-center gap-1">
                        Rank {getSortIcon('position')}
                  </div>
                </th>
                  )}
                  {tableOptions.showAvg && (
                <th 
                  onClick={() => handleSort('average')}
                      className="text-left p-2 cursor-pointer hover:bg-muted/70 text-sm font-medium"
                >
                      <div className="flex items-center gap-1">
                        Avg {getSortIcon('average')}
                  </div>
                </th>
                  )}
                  {tableOptions.showName && (
                    <th className="text-left p-2 text-sm font-medium">Name</th>
                  )}
                  {tableOptions.showHdcpPersonal && (
                    <th className="text-center p-2 text-sm font-medium">HDCP</th>
                  )}
                  {tableOptions.showGames && (
                    <>
                      <th className="text-center p-2 text-sm font-medium bg-muted">G{currentRange.start + 1}</th>
                      <th className="text-center p-2 text-sm font-medium bg-muted">G{currentRange.start + 2}</th>
                      <th className="text-center p-2 text-sm font-medium bg-muted">G{currentRange.start + 3}</th>
                    </>
                  )}
                  {tableOptions.showScratch && (
                    <th 
                  onClick={() => handleSort('scratch')}
                      className="text-center p-2 cursor-pointer hover:bg-muted/70 text-sm font-medium"
                >
                      <div className="flex items-center justify-center gap-1">
                        SCRATCH {getSortIcon('scratch')}
                  </div>
                </th>
                  )}
                  {tableOptions.showHdcpTotal && (
                    <th className="text-center p-2 text-sm font-medium">HDCP</th>
                  )}
                  {tableOptions.showTotal && (
                    <th 
                  onClick={() => handleSort('hdcpTotal')}
                      className="text-center p-2 cursor-pointer hover:bg-muted/70 text-sm font-medium"
                >
                      <div className="flex items-center justify-center gap-1">
                        TOTAL {getSortIcon('hdcpTotal')}
                  </div>
                </th>
                  )}
              </tr>
            </thead>
            <tbody>
                {playersWithUpdatedPosition.map((player, index) => {
                  // Calculate current 3-game view
                  const currentGames = (player.games || []).slice(currentRange.start, currentRange.end);
                  
                  // Calculate full series totals
                  const fullScratch = (player.games || []).reduce((sum, score) => sum + (score || 0), 0);
                  const playerHdcp = event.matchType === 'scratch' ? 0 : (player.handicap || 0);
                  const fullHdcpTotal = fullScratch + (playerHdcp * scoresheetEvent.totalGames);
                
                return (
                  <tr 
                    key={player.id}
                    onClick={() => {
                      setSelectedPlayerId(player.id);
                      setSelectedGameIndex(currentRange.start);
                    }}
                      className={`hover:bg-muted/30 transition-colors cursor-pointer ${
                        index % 2 === 0 ? 'bg-muted/20' : 'bg-background'
                      } ${
                        selectedPlayerId === player.id ? 'ring-2 ring-primary bg-primary/20 border-l-4 border-l-primary' : ''
                      }`}
                    >
                      {tableOptions.showRank && (
                        <td className="p-2">
                          <div className="flex items-center gap-1">
                            {getPositionIcon(player.position || 0)}
                          </div>
                    </td>
                      )}
                      
                      {tableOptions.showAvg && (
                        <td className="p-2 text-sm">
                          {(showHandicap && event.matchType !== 'scratch') ? (player.average || 0) + (player.handicap || 0) : (player.average || 0)}
                    </td>
                      )}
                      
                      {tableOptions.showName && (
                        <td className="p-2">
                      <div className="flex items-center gap-2">
                            {tableOptions.allowAlias && player.alias ? (
                              // Square with alias letter when alias mode is enabled
                              <div className="h-6 w-6 bg-primary text-primary-foreground rounded flex items-center justify-center text-xs font-bold">
                                {player.alias}
                              </div>
                            ) : (
                              // Circle with initials when alias mode is disabled
                              <Avatar className="h-6 w-6">
                                <AvatarImage src="" />
                                <AvatarFallback className="text-xs">
                                  {player.initials || '??'}
                                </AvatarFallback>
                              </Avatar>
                            )}
                            <span className="text-sm">{player.name}</span>
                        {player.isRegistered && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0 hover:bg-muted"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedProfilePlayer(player);
                                  setShowProfileModal(true);
                                }}
                                title={`View ${player.name}'s profile`}
                              >
                                <User className="h-3 w-3 text-primary" />
                              </Button>
                            )}
                      </div>
                    </td>
                      )}
                      
                      {tableOptions.showHdcpPersonal && (
                        <td className="text-center p-2 text-sm">{event.matchType === 'scratch' ? 0 : (player.handicap || 0)}</td>
                      )}
                      
                      {/* Fixed 3 game score cells */}
                      {tableOptions.showGames && [0, 1, 2].map((i) => {
                        const gameIndex = currentRange.start + i;
                        const score = (player.games || [])[gameIndex];
                        const isHighScore = score && score > 0 && score === Math.max(...(scoresheetEvent.players || []).map(p => (p.games || [])[gameIndex] || 0));
                        const isGameInRange = gameIndex < scoresheetEvent.totalGames;
                      
                      return (
                        <td 
                          key={gameIndex}
                          className={`text-center p-1 text-sm ${
                            isGameInRange 
                              ? `${isHighScore && score > 0 ? 'bg-green-100 dark:bg-green-900/20' : ''}`
                              : 'cursor-not-allowed opacity-50'
                          }`}
                        >
                          {isGameInRange && editingCell?.playerId === player.id && editingCell?.gameIndex === gameIndex ? (
                            <input
                              type="number"
                              min="0"
                              max="300"
                              value={editValue}
                              onChange={(e) => handleInlineEdit(e.target.value, player.id, gameIndex)}
                              onKeyDown={(e) => handleKeyDown(e, player.id, gameIndex)}
                              onBlur={() => {
                                const score = parseInt(editValue);
                                if (!isNaN(score) && score >= 0 && score <= 300) {
                                  saveScore(player.id, gameIndex, score);
                                }
                                setEditingCell(null);
                              }}
                              className="w-full text-center bg-transparent border-2 border-primary rounded px-1 py-0 text-sm font-mono focus:outline-none"
                              autoFocus
                              data-cell={`${player.id}-${gameIndex}`}
                            />
                          ) : (
                            <div
                              onClick={isGameInRange ? () => handleCellClick(player.id, gameIndex) : undefined}
                              className={`cursor-pointer hover:bg-muted/50 rounded px-1 py-1 transition-colors ${
                                (() => {
                                  if (!isGameInRange || score === undefined || score === null) return 'text-orange-500';
                                  
                                  let displayScore = score;
                                  
                                  // Apply HDCP if enabled and in handicap mode
                                  if (showHandicap && event.matchType !== 'scratch') {
                                    const hdcp = player.handicap || 0;
                                    displayScore = score + hdcp;
                                  }
                                  
                                  if (showPlusMinus200) {
                                    return displayScore > 200 ? 'text-green-600 dark:text-green-400' : 
                                           displayScore < 200 && displayScore > 0 ? 'text-red-600 dark:text-red-400' : 
                                           'text-orange-500';
                                  } else {
                                    return (isHighScore && score > 0) ? 'text-green-600 dark:text-green-400' : 'text-orange-500';
                                  }
                                })()
                              }`}
                            >
                              {(() => {
                                if (!isGameInRange || score === undefined || score === null) return '-';
                                
                                let displayScore = score;
                                
                                // Apply HDCP if enabled and in handicap mode
                                if (showHandicap && event.matchType !== 'scratch') {
                                  const hdcp = player.handicap || 0;
                                  displayScore = score + hdcp;
                                }
                                
                                // Apply +/- 200 if enabled
                                if (showPlusMinus200) {
                                  const diff = displayScore - 200;
                                  return diff > 0 ? `+${diff}` : `${diff}`;
                                } else {
                                  // Show score (with HDCP applied if enabled)
                                  return displayScore;
                                }
                              })()}
                            </div>
                          )}
                        </td>
                      );
                    })}
                      
                      {tableOptions.showScratch && (
                        <td className="text-center p-2 text-sm text-orange-500">
                          {(() => {
                            let displayTotal = fullScratch;
                            
                            // Apply HDCP if enabled and in handicap mode
                            if (showHandicap && event.matchType !== 'scratch') {
                              const hdcp = player.handicap || 0;
                              displayTotal = fullScratch + (hdcp * scoresheetEvent.totalGames);
                            }
                            
                            // Apply +/- 200 if enabled
                            if (showPlusMinus200) {
                              // Sum individual game +/- 200 differences
                              let totalDiff = 0;
                              (player.games || []).forEach(score => {
                                if (score > 0) {
                                  let gameScore = score;
                                  // Apply HDCP to individual game if enabled
                                  if (showHandicap && event.matchType !== 'scratch') {
                                    const hdcp = player.handicap || 0;
                                    gameScore = score + hdcp;
                                  }
                                  totalDiff += (gameScore - 200);
                                }
                              });
                              return totalDiff > 0 ? `+${totalDiff}` : `${totalDiff}`;
                            } else {
                              // Show total (with HDCP applied if enabled)
                              return displayTotal;
                            }
                          })()}
                    </td>
                      )}
                      {tableOptions.showHdcpTotal && (
                        <td className="text-center p-2 text-sm">
                          {event.matchType === 'scratch' ? 0 : ((player.handicap || 0) * scoresheetEvent.totalGames)}
                    </td>
                      )}
                      {tableOptions.showTotal && (
                        <td className="text-center p-2 text-sm text-orange-500">
                          {(() => {
                            let displayTotal = fullHdcpTotal;
                            
                            // Apply +/- 200 if enabled
                            if (showPlusMinus200) {
                              // Sum individual game +/- 200 differences plus handicap
                              let totalDiff = 0;
                              (player.games || []).forEach(score => {
                                if (score > 0) {
                                  let gameScore = score;
                                  // Apply HDCP to individual game if enabled
                                  if (showHandicap && event.matchType !== 'scratch') {
                                    const hdcp = player.handicap || 0;
                                    gameScore = score + hdcp;
                                  }
                                  totalDiff += (gameScore - 200);
                                }
                              });
                              return totalDiff > 0 ? `+${totalDiff}` : `${totalDiff}`;
                            } else {
                              // Show HDCP total (already includes handicap if in handicap mode)
                              return displayTotal;
                            }
                          })()}
                    </td>
                      )}
                  </tr>
                );
              })}
              
                {/* Summary Rows - Conditionally rendered based on table options */}
                {tableOptions.showBottomTotal && (
                  <tr className="bg-red-50 dark:bg-red-900/20 border-t-2 border-red-200 dark:border-red-700">
                    {tableOptions.showRank && (
                      <td className="p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showAvg && (
                      <td className="p-2 font-semibold text-sm">{totals.average} avg</td>
                    )}
                    {tableOptions.showName && (
                      <td className="p-2 font-semibold text-sm">Total</td>
                    )}
                    {tableOptions.showHdcpPersonal && (
                      <td className="text-center p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showGames && [0, 1, 2].map((i) => {
                      const gameIndex = currentRange.start + i;
                      const total = totals.games[i] || 0;
                      const isGameInRange = gameIndex < scoresheetEvent.totalGames;
                  return (
                        <td key={i} className={`text-center p-2 font-semibold text-sm ${isGameInRange ? 'bg-muted/50' : 'opacity-50'}`}>
                          {(() => {
                            if (!isGameInRange) return '-';
                            if (showPlusMinus200 && total > 0) {
                              // Calculate sum of +/- 200 differences for this game across all players
                              let gameDiff = 0;
                              (scoresheetEvent.players || []).forEach(player => {
                                const score = player.games[currentRange.start + i];
                                if (score > 0) {
                                  let gameScore = score;
                                  // Apply HDCP to individual game if enabled
                                  if (showHandicap && event.matchType !== 'scratch') {
                                    const hdcp = player.handicap || 0;
                                    gameScore = score + hdcp;
                                  }
                                  gameDiff += (gameScore - 200);
                                }
                              });
                              return gameDiff > 0 ? `+${gameDiff}` : `${gameDiff}`;
                            } else if (showHandicap && total > 0 && event.matchType !== 'scratch') {
                              // Show total + total handicap for this game
                              const gameHandicap = totals.handicap;
                              return total + gameHandicap;
                            } else {
                              return total || '-';
                            }
                          })()}
                    </td>
                  );
                })}
                    {tableOptions.showScratch && (
                      <td className="text-center p-2 font-semibold text-orange-500 text-sm">
                        {(() => {
                          let displayTotal = fullSeriesTotals.scratch;
                          
                          // Apply HDCP if enabled and in handicap mode
                          if (showHandicap && event.matchType !== 'scratch') {
                            displayTotal = fullSeriesTotals.scratch + fullSeriesTotals.handicap;
                          }
                          
                          // Apply +/- 200 if enabled
                          if (showPlusMinus200) {
                            // Sum all individual game +/- 200 differences
                            let totalDiff = 0;
                            (scoresheetEvent.players || []).forEach(player => {
                              (player.games || []).forEach(score => {
                                if (score > 0) {
                                  let gameScore = score;
                                  // Apply HDCP to individual game if enabled
                                  if (showHandicap && event.matchType !== 'scratch') {
                                    const hdcp = player.handicap || 0;
                                    gameScore = score + hdcp;
                                  }
                                  totalDiff += (gameScore - 200);
                                }
                              });
                            });
                            return totalDiff > 0 ? `+${totalDiff}` : `${totalDiff}`;
                          } else {
                            // Show total (with HDCP applied if enabled)
                            return displayTotal;
                          }
                        })()}
                      </td>
                    )}
                    {tableOptions.showHdcpTotal && (
                      <td className="text-center p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showTotal && (
                      <td className="text-center p-2 font-semibold text-sm"></td>
                    )}
              </tr>
                )}
                
                {tableOptions.showBottomHandicap && (
                  <tr className="bg-red-50 dark:bg-red-900/20 border-t border-muted">
                    {tableOptions.showRank && (
                      <td className="p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showAvg && (
                      <td className="p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showName && (
                      <td className="p-2 font-semibold text-sm">Handicap</td>
                    )}
                    {tableOptions.showHdcpPersonal && (
                      <td className="text-center p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showGames && [0, 1, 2].map((i) => {
                      const gameIndex = currentRange.start + i;
                      const total = totals.games[i] || 0;
                      const isGameInRange = gameIndex < scoresheetEvent.totalGames;
                      // Calculate total handicap for all players for this game
                      const gameHandicap = event.matchType === 'scratch' ? 0 : (scoresheetEvent.players || []).reduce((sum, player) => sum + (player.handicap || 0), 0);
                  return (
                        <td key={i} className={`text-center p-2 font-semibold text-sm ${isGameInRange ? 'bg-muted/50' : 'opacity-50'}`}>
                          {!isGameInRange ? '-' : (total ? gameHandicap : '-')}
                    </td>
                  );
                })}
                    {tableOptions.showScratch && (
                      <td className="text-center p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showHdcpTotal && (
                      <td className="text-center p-2 font-semibold text-sm">
                        {event.matchType === 'scratch' ? 0 : (totalPlayerHandicap * scoresheetEvent.totalGames)}
                      </td>
                    )}
                    {tableOptions.showTotal && (
                      <td className="text-center p-2 font-semibold text-sm"></td>
                    )}
              </tr>
                )}
                
                {tableOptions.showBottomHdcpTotal && (
                  <tr className="bg-red-50 dark:bg-red-900/20 border-t border-muted">
                    {tableOptions.showRank && (
                      <td className="p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showAvg && (
                      <td className="p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showName && (
                      <td className="p-2 font-semibold text-sm">HDCP Total</td>
                    )}
                    {tableOptions.showHdcpPersonal && (
                      <td className="text-center p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showGames && [0, 1, 2].map((i) => {
                      const gameIndex = currentRange.start + i;
                      const total = totals.games[i] || 0;
                      const isGameInRange = gameIndex < scoresheetEvent.totalGames;
                      // Calculate total handicap for all players for this game
                      const gameHandicap = event.matchType === 'scratch' ? 0 : (scoresheetEvent.players || []).reduce((sum, player) => sum + (player.handicap || 0), 0);
                  return (
                        <td key={i} className={`text-center p-2 font-semibold text-orange-500 text-sm ${isGameInRange ? '' : 'opacity-50'}`}>
                          {(() => {
                            if (!isGameInRange) return '-';
                            if (showPlusMinus200 && total > 0) {
                              // Calculate sum of +/- 200 differences for this game across all players, plus handicap
                              let gameDiff = 0;
                              (scoresheetEvent.players || []).forEach(player => {
                                const score = player.games[currentRange.start + i];
                                if (score > 0) {
                                  let gameScore = score;
                                  // Apply HDCP to individual game if enabled
                                  if (showHandicap && event.matchType !== 'scratch') {
                                    const hdcp = player.handicap || 0;
                                    gameScore = score + hdcp;
                                  }
                                  gameDiff += (gameScore - 200);
                                }
                              });
                              return gameDiff > 0 ? `+${gameDiff}` : `${gameDiff}`;
                            } else if (showHandicap && total > 0 && event.matchType !== 'scratch') {
                              // Show total + handicap for this game
                              return total + gameHandicap;
                            } else {
                              return total ? total + gameHandicap : '-';
                            }
                          })()}
                    </td>
                  );
                })}
                    {tableOptions.showScratch && (
                      <td className="text-center p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showHdcpTotal && (
                      <td className="text-center p-2 font-semibold text-sm"></td>
                    )}
                    {tableOptions.showTotal && (
                      <td className="text-center p-2 font-semibold text-orange-500 text-sm">
                        {(() => {
                          if (showPlusMinus200) {
                            // Sum individual game +/- 200 differences for all players
                            let totalDiff = 0;
                            (scoresheetEvent.players || []).forEach(player => {
                              (player.games || []).forEach(score => {
                                if (score > 0) {
                                  let gameScore = score;
                                  // Apply HDCP to individual game if enabled
                                  if (showHandicap && event.matchType !== 'scratch') {
                                    const hdcp = player.handicap || 0;
                                    gameScore = score + hdcp;
                                  }
                                  totalDiff += (gameScore - 200);
                                }
                              });
                            });
                            return totalDiff > 0 ? `+${totalDiff}` : `${totalDiff}`;
                          } else {
                            // Show sum of player HDCP totals
                            return scoresheetEvent.players?.reduce((sum, player) => sum + player.hdcpTotal, 0);
                          }
                        })()}
                      </td>
                    )}
              </tr>
                )}                        
            </tbody>
          </table>
        </div>
        </CardContent>
      </Card>

      {/* Bottom Control Row - Dropdown Interface */}
      <div className={`mt-4 rounded-lg border p-4 transition-colors ${
        activeBottomTab === 'admin' 
          ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200 dark:from-amber-900/20 dark:to-yellow-900/20 dark:border-amber-700' 
          : 'bg-muted/30'
      }`}>
        {/* Inline Controls */}
        <div className="flex items-center gap-4">
          {/* Mode Selector */}
          <div className="flex items-center gap-2">
            <Label htmlFor="mode-selector" className="text-sm font-medium">Mode</Label>
            <Select value={activeBottomTab} onValueChange={(value: 'player' | 'admin') => setActiveBottomTab(value)}>
              <SelectTrigger id="mode-selector" className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="player">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Player
                  </div>
                </SelectItem>
                <SelectItem value="admin">
                  <div className="flex items-center gap-2">
                    <Crown className="h-4 w-4" />
                    Admin
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
      </div>

          {/* Divider */}
          <div className={`w-px h-6 ${
            activeBottomTab === 'admin' 
              ? 'bg-amber-300 dark:bg-amber-600' 
              : 'bg-border'
          }`}></div>

          {/* Player Mode Controls */}
          {activeBottomTab === 'player' && (
            <div className="flex items-center gap-4">
              {/* HDCP Toggle - Only show if enabled in table options AND not in scratch mode */}
              {tableOptions.showHdcp && event.matchType !== 'scratch' && (
                <div className="flex items-center gap-2">
                  <Label htmlFor="handicap-toggle" className="text-sm font-medium">HDCP</Label>
                  <input
                    id="handicap-toggle"
                    type="checkbox"
                    checked={showHandicap}
                    onChange={(e) => setShowHandicap(e.target.checked)}
                    className="w-4 h-4 accent-primary"
                  />
                </div>
              )}

              {/* +/- 200 Toggle - Show if enabled in table options (works in both modes) */}
              {tableOptions.showPlusMinus200 && (
                <div className="flex items-center gap-2">
                  <Label htmlFor="plus-minus-toggle" className="text-sm font-medium">+/- 200</Label>
                  <input
                    id="plus-minus-toggle"
                    type="checkbox"
                    checked={showPlusMinus200}
                    onChange={(e) => setShowPlusMinus200(e.target.checked)}
                    className="w-4 h-4 accent-primary"
                  />
                </div>
              )}
            </div>
          )}

          {/* Admin Mode Controls */}
          {activeBottomTab === 'admin' && (
            <div className="flex items-center gap-4">
              {/* Game Verification */}
                <Button
                  variant="outline"
                  size="sm"
                onClick={() => {
                  // TODO: Implement game verification
                  console.log('Verify game clicked');
                }}
                disabled={!areAllScoresEntered()}
                className="border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-600 dark:text-amber-300 dark:hover:bg-amber-900/20"
              >
                <Target className="h-4 w-4 mr-2" />
                Verify Game
                </Button>
                
              {/* Tournament Controls */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  // TODO: Implement series management
                  console.log('Series management clicked');
                }}
                className="border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-600 dark:text-amber-300 dark:hover:bg-amber-900/20"
              >
                <Trophy className="h-4 w-4 mr-2" />
                Series
              </Button>
              
              {/* Advanced Settings */}
                <Button
                  variant="outline"
                  size="sm"
                onClick={() => {
                  setShowSettingsModal(true);
                }}
                className="border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-600 dark:text-amber-300 dark:hover:bg-amber-900/20"
              >
                <Star className="h-4 w-4 mr-2" />
                Settings
                </Button>
              </div>
          )}

          {/* Voice UI Integration - Integrated with mode controls */}
          <div className="flex items-center gap-2 ml-auto border-l border-muted pl-4">
            <VoiceUI
              onCommand={handleVoiceCommand}
              onScoreUpdate={handleVoiceScoreUpdate}
              onPlayerSelect={handleVoicePlayerSelect}
              availablePlayers={(scoresheetEvent.players || []).map(player => player.name)}
              playerData={(scoresheetEvent.players || []).map(player => ({
                id: player.id,
                name: player.name
              }))}
            />
          </div>
        </div>
      </div>


      {/* Edit Score Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Score</DialogTitle>
          </DialogHeader>
          
          {selectedCell && (() => {
            const currentPlayer = scoresheetEvent.players?.find(p => p.id === selectedCell.playerId);
            const currentPlayerIndex = scoresheetEvent.players?.findIndex(p => p.id === selectedCell.playerId) ?? 0;
            const totalPlayers = scoresheetEvent.players?.length ?? 0;
            
            return (
            <div className="space-y-6">
              {/* Player Navigation */}
                <div className="flex items-center justify-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                    onClick={() => {
                      const prevIndex = currentPlayerIndex === 0 ? totalPlayers - 1 : currentPlayerIndex - 1;
                      const prevPlayer = scoresheetEvent.players?.[prevIndex];
                      if (prevPlayer) {
                        setSelectedCell({ playerId: prevPlayer.id, gameIndex: selectedCell.gameIndex });
                        setEditValue(prevPlayer.games[selectedCell.gameIndex]?.toString() || '');
                      }
                    }}
                  >
                    &lt;
                </Button>
                  <h3 className="text-lg font-semibold text-center min-w-[200px]">
                    {currentPlayer?.name || 'Unknown Player'}
                  </h3>
                <Button
                  variant="outline"
                  size="sm"
                    onClick={() => {
                      const nextIndex = currentPlayerIndex === totalPlayers - 1 ? 0 : currentPlayerIndex + 1;
                      const nextPlayer = scoresheetEvent.players?.[nextIndex];
                      if (nextPlayer) {
                        setSelectedCell({ playerId: nextPlayer.id, gameIndex: selectedCell.gameIndex });
                        setEditValue(nextPlayer.games[selectedCell.gameIndex]?.toString() || '');
                      }
                    }}
                  >
                    &gt;
                </Button>
              </div>
              
                {/* Score Input */}
                <div className="space-y-2">
                  <Label className="text-2xl font-bold">Enter Score</Label>
                <Input
                  type="number"
                  min="0"
                  max="300"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="text-center text-5xl font-mono font-bold h-20"
                  autoFocus
                />
              </div>
              
              {/* Game Selection */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold">Select Game</Label>
                <div className="flex gap-2 overflow-x-auto pb-2 game-selection-scroll">
                  {(scoresheetEvent.players?.find(p => p.id === selectedCell.playerId)?.games || []).map((score, index) => (
                    <Button
                      key={index}
                      variant={index === selectedCell.gameIndex ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setSelectedCell({ playerId: selectedCell.playerId, gameIndex: index });
                        setEditValue(score?.toString() || '');
                      }}
                      className={`min-w-[80px] flex-shrink-0 flex flex-col gap-1 ${
                        index === selectedCell.gameIndex 
                          ? "bg-primary hover:bg-primary/90" 
                          : "hover:bg-muted"
                      }`}
                    >
                      <span className="text-xs font-bold">{index + 1}</span>
                      <span className="text-sm font-mono">
                        {score || '-'}
                      </span>
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Total Display */}
              <div className="text-center p-4 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/30 dark:to-blue-900/30 rounded-lg border">
                <Label className="text-sm text-muted-foreground">Series Total</Label>
                <div className="text-2xl font-mono font-bold text-green-600 dark:text-green-400">
                  {showHandicap 
                    ? (scoresheetEvent.players?.find(p => p.id === selectedCell.playerId)?.hdcpTotal || 0)
                    : (scoresheetEvent.players?.find(p => p.id === selectedCell.playerId)?.scratch || 0)
                  }
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button variant="outline" onClick={handleCancelEdit} className="flex-1">
                  Close
                </Button>
                <Button onClick={handleSaveScore} className="flex-1">
                  Save & Continue
                </Button>
              </div>
            </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Scoresheet Settings Modal */}
      <Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Scoresheet Settings
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Total Games Section */}
            <div className="space-y-3">
              <Label className="text-lg font-semibold">Total Games</Label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleTotalGamesChange(-1)}
                  disabled={scoresheetEvent.totalGames <= 1}
                  className="px-3"
                >
                  −
                </Button>
                <div className="flex-1 text-center">
                  <div className="text-2xl font-bold">{scoresheetEvent.totalGames}</div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleTotalGamesChange(1)}
                  className="px-3"
                >
                  +
                </Button>
                <span className="text-sm text-muted-foreground min-w-[60px]">
                  {scoresheetEvent.totalGames === 1 ? '1 game' : `${scoresheetEvent.totalGames} games`}
                </span>
              </div>
            </div>

            {/* Table Options Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                <Label className="text-lg font-semibold">Table Options</Label>
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Toggles</Label>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Show Rank</span>
                    <input type="checkbox" checked={tableOptions.showRank} onChange={(e) => {
                      // TODO: Implement table option toggles
                      console.log('Show Rank:', e.target.checked);
                    }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Show Average</span>
                    <input type="checkbox" checked={tableOptions.showAvg} onChange={(e) => {
                      console.log('Show Average:', e.target.checked);
                    }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Show HDCP</span>
                    <input type="checkbox" checked={tableOptions.showHdcpPersonal} onChange={(e) => {
                      console.log('Show HDCP:', e.target.checked);
                    }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Show Total</span>
                    <input type="checkbox" checked={tableOptions.showTotal} onChange={(e) => {
                      console.log('Show Total:', e.target.checked);
                    }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowSettingsModal(false)} className="flex-1">
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Player Profile Modal */}
      <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Player Profile
            </DialogTitle>
          </DialogHeader>
          
          {selectedProfilePlayer && (
            <div className="space-y-6">
              {/* Player Header */}
              <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 rounded-lg border">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold">{selectedProfilePlayer.initials}</span>
                </div>
                <h3 className="text-lg font-semibold">{selectedProfilePlayer.name}</h3>
                <p className="text-sm text-muted-foreground">League Member</p>
              </div>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-500">{selectedProfilePlayer.average}</div>
                  <div className="text-xs text-muted-foreground">Average</div>
                </div>
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-500">{selectedProfilePlayer.handicap}</div>
                  <div className="text-xs text-muted-foreground">Handicap</div>
                </div>
              </div>
              
              {/* Recent Performance */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">Recent Games</h4>
                <div className="grid grid-cols-3 gap-2">
                  {(selectedProfilePlayer.games || []).slice(-3).map((score, index) => (
                    <div key={index} className="text-center p-2 bg-muted/30 rounded">
                      <div className="text-sm font-mono text-orange-500">
                        {score || '-'}
                      </div>
                      <div className="text-xs text-muted-foreground">Game {(selectedProfilePlayer.games || []).length - 2 + index}</div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Placeholder for future features */}
              <div className="text-center p-4 bg-muted/30 rounded-lg border border-dashed">
                <p className="text-sm text-muted-foreground">
                  Equipment, social media, and detailed stats coming soon!
                </p>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  variant="outline" 
                  onClick={() => setShowProfileModal(false)} 
                  className="flex-1"
                >
                  Close
                </Button>
                <Button className="flex-1">
                  View Full Profile
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ScoresheetComponent;
