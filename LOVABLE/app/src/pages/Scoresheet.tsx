import React, { useState, useEffect } from 'react';
import './Scoresheet.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Trophy, Medal, TrendingUp, TrendingDown, Minus, Crown, Star, Target, User } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import VoiceUI from '@/components/ui/VoiceUI';
import { loadMatchData, type MatchData, type Player as MatchPlayer } from '@/data/matchDataLoader';

interface Player {
  id: string;
  name: string;
  initials: string;
  games: number[];
  handicap: number;
  scratch: number;
  hdcpTotal: number;
  average: number;
  position: number; // For sorting
  isRegistered?: boolean; // For profile icon display
}

interface Event {
  id: string;
  name: string;
  totalGames: number;
  players: Player[];
}

const Scoresheet: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  
  // Load fresh league match data
  const freshMatchData = loadMatchData('fresh-league');
  
  const [event, setEvent] = useState<Event>({
    id: eventId || freshMatchData.matchId,
    name: freshMatchData.league || 'Monday Night Mixed',
    totalGames: freshMatchData.totalGames,
    players: freshMatchData.players.map((player, index) => ({
      id: player.id,
      name: player.name,
      initials: player.initials,
      games: player.games.map(game => game || 0), // Convert null to 0 for display
      handicap: player.handicap,
      scratch: player.scratch,
      hdcpTotal: player.hdcpTotal,
      average: player.average,
      position: index + 1,
      isRegistered: player.isRegistered
    }))
  });

  const [editingScore, setEditingScore] = useState<{ playerId: string; gameIndex: number } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ playerId: string; gameIndex: number } | null>(null);
  const [showHandicap, setShowHandicap] = useState(false);
  const [currentGameSet, setCurrentGameSet] = useState(0);
  
  // Ensure currentGameSet doesn't go beyond valid range
  const maxGameSet = Math.floor((event.totalGames - 1) / 3);
  const validCurrentGameSet = Math.min(currentGameSet, maxGameSet);
  const [sortField, setSortField] = useState<'position' | 'average' | 'scratch' | 'hdcpTotal'>('position');
  const [sortDirection, setSortDirection] = useState<'default' | 'asc' | 'desc'>('default');
  
  // Voice UI state
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [selectedGameIndex, setSelectedGameIndex] = useState<number>(0);
  
  // Profile modal state
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedProfilePlayer, setSelectedProfilePlayer] = useState<Player | null>(null);

  // Calculate totals for current 3-game set
  // With 12 games: Set 0 (G1-3), Set 1 (G4-6), Set 2 (G7-9), Set 3 (G10-12)
  const getCurrentGameRange = () => {
    const start = validCurrentGameSet * 3;
    const end = Math.min(start + 3, event.totalGames);
    return { start, end };
  };

  const currentRange = getCurrentGameRange();
  
  // Calculate totals for current 3-game set only
  const totals = {
    games: [
      event.players.reduce((sum, player) => sum + (player.games[currentRange.start] || 0), 0),
      event.players.reduce((sum, player) => sum + (player.games[currentRange.start + 1] || 0), 0),
      event.players.reduce((sum, player) => sum + (player.games[currentRange.start + 2] || 0), 0)
    ],
    scratch: event.players.reduce((sum, player) => {
      const currentGames = player.games.slice(currentRange.start, currentRange.end);
      return sum + currentGames.reduce((gameSum, score) => gameSum + score, 0);
    }, 0),
    handicap: event.players.reduce((sum, player) => sum + player.handicap, 0),
    hdcpTotal: event.players.reduce((sum, player) => {
      const currentGames = player.games.slice(currentRange.start, currentRange.end);
      const currentScratch = currentGames.reduce((gameSum, score) => gameSum + score, 0);
      return sum + currentScratch + player.handicap;
    }, 0),
    average: Math.round(event.players.reduce((sum, player) => sum + player.average, 0) / event.players.length)
  };

  // Calculate FULL SERIES totals (all 10 games) for Results columns
  const fullSeriesTotals = {
    scratch: event.players.reduce((sum, player) => {
      return sum + player.games.reduce((playerSum, score) => playerSum + score, 0);
    }, 0),
    handicap: event.players.reduce((sum, player) => sum + (player.handicap || 0), 0) * event.totalGames,
    total: 0 // Will be calculated below
  };
  fullSeriesTotals.total = fullSeriesTotals.scratch + fullSeriesTotals.handicap;

  // Sorting function
  const sortedPlayers = [...event.players].sort((a, b) => {
    // Default sorting - return to original order
    if (sortDirection === 'default') {
      return a.position - b.position;
    }
    
    let aValue: number, bValue: number;
    
    switch (sortField) {
      case 'position':
        aValue = a.position;
        bValue = b.position;
        break;
      case 'average':
        aValue = showHandicap ? a.average + a.handicap : a.average;
        bValue = showHandicap ? b.average + b.handicap : b.average;
        break;
      case 'scratch':
        // Calculate scratch for ALL games in series
        aValue = a.games.reduce((sum, score) => sum + score, 0);
        bValue = b.games.reduce((sum, score) => sum + score, 0);
        break;
      case 'hdcpTotal':
        // Calculate hdcp total for ALL games in series
        const aScratch = a.games.reduce((sum, score) => sum + score, 0);
        const bScratch = b.games.reduce((sum, score) => sum + score, 0);
        aValue = aScratch + (a.handicap * event.totalGames);
        bValue = bScratch + (b.handicap * event.totalGames);
        break;
      default:
        aValue = a.position;
        bValue = b.position;
    }
    
    return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
  });

  const navigateToGameSet = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && validCurrentGameSet > 0) {
      setCurrentGameSet(validCurrentGameSet - 1);
    } else if (direction === 'next' && (validCurrentGameSet + 1) * 3 <= event.totalGames) {
      setCurrentGameSet(validCurrentGameSet + 1);
    }
  };

  const handleSort = (field: 'position' | 'average' | 'scratch' | 'hdcpTotal') => {
    if (sortField === field) {
      // Cycle through: default -> asc -> desc -> default
      if (sortDirection === 'default') {
        setSortDirection('asc');
      } else if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortDirection('default');
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: 'position' | 'average' | 'scratch' | 'hdcpTotal') => {
    if (sortField !== field) return null;
    if (sortDirection === 'default') return <Minus className="w-3 h-3" />;
    return sortDirection === 'asc' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />;
  };

  const handleCellClick = (playerId: string, gameIndex: number) => {
    const player = event.players.find(p => p.id === playerId);
    if (player) {
      setSelectedCell({ playerId, gameIndex });
      setEditValue(player.games[gameIndex].toString());
      setShowEditModal(true);
    }
  };

  const handleSaveScore = () => {
    if (selectedCell && editValue) {
      const newScore = parseInt(editValue);
      if (!isNaN(newScore) && newScore >= 0 && newScore <= 300) {
        // Update the player's game score
        const updatedPlayers = event.players.map(player => {
          if (player.id === selectedCell.playerId) {
            const newGames = [...player.games];
            newGames[selectedCell.gameIndex] = newScore;
            const newScratch = newGames.reduce((sum, score) => sum + score, 0);
            const newHdcpTotal = newScratch + (player.handicap * event.totalGames);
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
        
        // Update event with new players data
        setEvent({
          ...event,
          players: updatedPlayers
        });
        
        console.log('Updated players:', updatedPlayers);
      }
    }
    setShowEditModal(false);
    setSelectedCell(null);
    setEditValue('');
  };

  const handleCancelEdit = () => {
    setShowEditModal(false);
    setSelectedCell(null);
    setEditValue('');
  };

  const navigatePlayer = (direction: number) => {
    if (!selectedCell) return;
    
    const currentPlayerIndex = event.players.findIndex(p => p.id === selectedCell.playerId);
    const newPlayerIndex = (currentPlayerIndex + direction + event.players.length) % event.players.length;
    const newPlayer = event.players[newPlayerIndex];
    
    setSelectedCell({ 
      playerId: newPlayer.id, 
      gameIndex: selectedCell.gameIndex 
    });
    setEditValue(newPlayer.games[selectedCell.gameIndex].toString());
  };

  const getGameClassName = (score: number, gameIndex: number) => {
    const maxScore = Math.max(...event.players.map(p => p.games[gameIndex]));
    if (score === maxScore && score > 0) {
      return 'bg-green-500 text-white font-bold';
    }
    return 'text-orange-500 font-semibold';
  };

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1: return <Trophy className="w-4 h-4 text-yellow-500" />;
      case 2: return <Medal className="w-4 h-4 text-gray-400" />;
      case 3: return <Medal className="w-4 h-4 text-amber-600" />;
      default: return <span className="text-sm font-bold">{position}</span>;
    }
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

  const handleVoiceScoreUpdate = (playerName: string, gameIndex: number, score: number) => {
    console.log(`🎤 Voice score update: ${playerName} game ${gameIndex + 1} = ${score}`);
    
    // Find the player by name
    const player = event.players.find(p => 
      p.name.toLowerCase() === playerName.toLowerCase()
    );
    
    if (!player) {
      console.error(`❌ Player not found: ${playerName}`);
      return;
    }
    
    // Update the player's game score
    const updatedPlayers = event.players.map(p => {
      if (p.id === player.id) {
        const newGames = [...p.games];
        newGames[gameIndex] = score;
        const newScratch = newGames.reduce((sum, score) => sum + score, 0);
        const newHdcpTotal = newScratch + p.handicap;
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
    
    // Update the event state
    setEvent(prevEvent => ({
      ...prevEvent,
      players: updatedPlayers
    }));
    
    console.log(`✅ Updated ${player.name}'s game ${gameIndex + 1} to ${score}`);
  };

  const handleVoicePlayerSelect = (playerName: string) => {
    if (!playerName) {
      // Deselect player
      setSelectedPlayerId(null);
      console.log('Voice player deselected');
      return;
    }
    
    // Find player by name
    const player = event.players.find(p => 
      p.name.toLowerCase() === playerName.toLowerCase()
    );
    
    if (player) {
      setSelectedPlayerId(player.id);
      console.log('Voice player selected:', player.name);
    } else {
      console.log('Voice player not found:', playerName);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6 bg-gradient-to-br from-slate-900 to-slate-800 min-h-screen">
      {/* Header with controls */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Scoresheet
          </h1>
          <p className="text-slate-400 mt-1">{event.totalGames} Game Series</p>
        </div>
        
        {/* Controls moved to top right */}
        <div className="flex items-center gap-4">
          {/* HDCP Toggle */}
          <div className="flex items-center gap-2 bg-slate-700 rounded-lg p-2">
            <Label htmlFor="handicap-toggle" className="text-sm font-medium text-slate-300">HDCP</Label>
            <input
              id="handicap-toggle"
              type="checkbox"
              checked={showHandicap}
              onChange={(e) => setShowHandicap(e.target.checked)}
              className="w-4 h-4 accent-blue-400"
            />
          </div>
          
          {/* Game Navigation - only show if more than 3 games */}
          {event.totalGames > 3 && (
            <div className="flex items-center gap-2 bg-slate-700 border border-slate-600 rounded-lg p-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateToGameSet('prev')}
                disabled={validCurrentGameSet === 0}
                className="hover:bg-slate-600 border-slate-600 text-slate-300"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm font-medium min-w-[80px] text-center text-slate-300">
                Games {currentRange.start + 1}-{currentRange.end}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateToGameSet('next')}
                disabled={(validCurrentGameSet + 1) * 3 >= event.totalGames}
                className="hover:bg-slate-600 border-slate-600 text-slate-300"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Voice UI Status */}
      {selectedPlayerId && (
        <Card className="bg-gradient-to-r from-blue-900/50 to-indigo-900/50 border-blue-700 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-blue-800/50 text-blue-300 border-blue-600">
                🎤 Voice Active
              </Badge>
              <span className="text-sm font-medium text-blue-200">
                Selected: {event.players.find(p => p.id === selectedPlayerId)?.name}
                {selectedGameIndex !== null && ` - Game ${selectedGameIndex + 1}`}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Scoresheet Table - ENHANCED STYLING */}
      <Card className="shadow-xl border-0 overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-slate-700 to-slate-800 text-white">
                  <th 
                    onClick={() => handleSort('position')}
                    className="px-3 py-2 text-left font-semibold cursor-pointer hover:bg-slate-600 transition-colors border-r border-slate-600 text-sm"
                  >
                    <div className="flex items-center gap-1">
                      Rank {getSortIcon('position')}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('average')}
                    className="px-3 py-2 text-left font-semibold cursor-pointer hover:bg-slate-600 transition-colors border-r border-slate-600 text-sm"
                  >
                    <div className="flex items-center gap-1">
                      Avg {getSortIcon('average')}
                    </div>
                  </th>
                  <th className="px-3 py-2 text-left font-semibold border-r border-slate-600 text-sm">Name</th>
                  <th className="px-3 py-2 text-center font-semibold border-r border-slate-600 text-sm">HDCP</th>
                                     <th className="px-3 py-2 text-center font-semibold border-r border-slate-600 text-sm bg-slate-600">G{currentRange.start + 1}</th>
                   <th className="px-3 py-2 text-center font-semibold border-r border-slate-600 text-sm bg-slate-600">G{currentRange.start + 2}</th>
                   <th className="px-3 py-2 text-center font-semibold border-r border-slate-600 text-sm bg-slate-600">G{currentRange.start + 3}</th>
                  <th 
                    onClick={() => handleSort('scratch')}
                    className="px-3 py-2 text-center font-semibold cursor-pointer hover:bg-slate-600 transition-colors border-r border-slate-600 text-sm"
                  >
                    <div className="flex items-center justify-center gap-1">
                      SCRATCH {getSortIcon('scratch')}
                    </div>
                  </th>
                  <th className="px-3 py-2 text-center font-semibold border-r border-slate-600 text-sm">HDCP</th>
                  <th 
                    onClick={() => handleSort('hdcpTotal')}
                    className="px-3 py-2 text-center font-semibold cursor-pointer hover:bg-slate-600 transition-colors text-sm"
                  >
                    <div className="flex items-center justify-center gap-1">
                      TOTAL {getSortIcon('hdcpTotal')}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                                 {sortedPlayers.map((player, index) => {
                   // Calculate current 3-game view
                   const currentGames = player.games.slice(currentRange.start, currentRange.end);
                   
                   // Calculate full series totals
                   const fullScratch = player.games.reduce((sum, score) => sum + score, 0);
                   const fullHdcpTotal = fullScratch + (player.handicap * event.totalGames);
                  
                  return (
                    <tr 
                      key={player.id}
                      onClick={() => {
                        setSelectedPlayerId(player.id);
                        setSelectedGameIndex(currentRange.start);
                      }}
                      className={`hover:bg-slate-700 transition-colors cursor-pointer ${
                        index % 2 === 0 ? 'bg-slate-800' : 'bg-slate-750'
                      } ${
                        selectedPlayerId === player.id ? 'ring-2 ring-blue-500 bg-blue-900/20' : ''
                      }`}
                    >
                      <td className="px-3 py-2 border-r border-slate-600">
                        <div className="flex items-center gap-2">
                          {getRankIcon(player.position)}
                          <span className="text-sm font-medium text-slate-400">#{player.position}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 border-r border-slate-600">
                        <span className="text-sm text-white">
                          {showHandicap ? player.average + player.handicap : player.average}
                        </span>
                      </td>
                      <td className="px-3 py-2 border-r border-slate-600">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-slate-600 rounded-full flex items-center justify-center">
                            <span className="text-xs font-bold text-white">{player.initials}</span>
                          </div>
                          <span className="text-sm text-white">{player.name}</span>
                          {player.isRegistered && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0 hover:bg-slate-700"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProfilePlayer(player);
                                setShowProfileModal(true);
                              }}
                              title={`View ${player.name}'s profile`}
                            >
                              <User className="h-3 w-3 text-blue-400" />
                            </Button>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-center border-r border-slate-600">
                        <span className="text-sm text-white">{player.handicap}</span>
                      </td>
                                             {/* Fixed 3 game score cells */}
                       {/* Always render exactly 3 game columns to maintain table structure */}
                       {[0, 1, 2].map((i) => {
                         const gameIndex = currentRange.start + i;
                         const score = player.games[gameIndex];
                         const isHighScore = score && score === Math.max(...event.players.map(p => p.games[gameIndex] || 0));
                         
                         return (
                           <td 
                             key={gameIndex}
                             onClick={(e) => {
                               e.stopPropagation();
                               setSelectedPlayerId(player.id);
                               setSelectedGameIndex(gameIndex);
                               handleCellClick(player.id, gameIndex);
                             }}
                             className={`px-3 py-2 text-center border-r border-slate-600 cursor-pointer transition-all hover:bg-slate-700 bg-slate-750 ${
                               isHighScore && score > 0 ? 'bg-green-900/20' : ''
                             }`}
                           >
                             <span className={`text-sm ${
                               isHighScore && score > 0 ? 'text-green-400' : 'text-orange-400'
                             }`}>
                               {score || '-'}
                             </span>
                           </td>
                         );
                       })}
                                             <td className="px-3 py-2 text-center border-r border-slate-600">
                         <span className="text-sm text-orange-400">{fullScratch}</span>
                       </td>
                       <td className="px-3 py-2 text-center border-r border-slate-600">
                         <span className="text-sm text-white">{player.handicap * event.totalGames}</span>
                       </td>
                       <td className="px-3 py-2 text-center">
                         <span className="text-sm text-orange-400">{fullHdcpTotal}</span>
                       </td>
                    </tr>
                  );
                })}
                
                {/* Summary Rows */}
                <tr className="bg-red-900/20 border-t-2 border-red-700">
                  <td className="px-3 py-2 border-r border-slate-600 font-semibold text-white text-sm">Total</td>
                  <td className="px-3 py-2 border-r border-slate-600 font-semibold text-white text-sm">{totals.average} avg</td>
                  <td className="px-3 py-2 border-r border-slate-600"></td>
                  <td className="px-3 py-2 border-r border-slate-600 text-center font-semibold text-white text-sm"></td>
                  {/* Always render exactly 3 game columns to maintain table structure */}
                  {[0, 1, 2].map((i) => {
                    const gameIndex = currentRange.start + i;
                    const total = totals.games[i] || 0;
                    return (
                      <td key={i} className="px-3 py-2 text-center border-r border-slate-600 font-semibold text-white text-sm bg-slate-750">
                        {total || '-'}
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 text-center border-r border-slate-600 font-semibold text-orange-400 text-sm">{fullSeriesTotals.scratch}</td>
                  <td className="px-3 py-2 text-center border-r border-slate-600 font-semibold text-white text-sm"></td>
                  <td className="px-3 py-2 text-center font-semibold text-white text-sm"></td>
                </tr>
                
                <tr className="bg-red-900/20 border-t border-slate-600">
                  <td className="px-3 py-2 border-r border-slate-600 font-semibold text-white text-sm">Handicap</td>
                  <td className="px-3 py-2 border-r border-slate-600 font-semibold text-white text-sm"></td>
                  <td className="px-3 py-2 border-r border-slate-600"></td>
                  <td className="px-3 py-2 border-r border-slate-600 text-center font-semibold text-white text-sm"></td>
                  {/* Always render exactly 3 game columns to maintain table structure */}
                  {[0, 1, 2].map((i) => {
                    const gameIndex = currentRange.start + i;
                    const total = totals.games[i] || 0;
                    return (
                      <td key={i} className="px-3 py-2 text-center border-r border-slate-600 font-semibold text-white text-sm">
                        {total ? 90 : '-'}
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 text-center border-r border-slate-600 font-semibold text-white text-sm"></td>
                  <td className="px-3 py-2 text-center border-r border-slate-600 font-semibold text-white text-sm"></td>
                  <td className="px-3 py-2 text-center font-semibold text-white text-sm"></td>
                </tr>
                
                <tr className="bg-red-900/20 border-t border-slate-600">
                  <td className="px-3 py-2 border-r border-slate-600 font-semibold text-white text-sm">HDCP Total</td>
                  <td className="px-3 py-2 border-r border-slate-600 font-semibold text-white text-sm"></td>
                  <td className="px-3 py-2 border-r border-slate-600"></td>
                  <td className="px-3 py-2 border-r border-slate-600 text-center font-semibold text-white text-sm"></td>
                  {/* Always render exactly 3 game columns to maintain table structure */}
                  {[0, 1, 2].map((i) => {
                    const gameIndex = currentRange.start + i;
                    const total = totals.games[i] || 0;
                    return (
                      <td key={i} className="px-3 py-2 text-center border-r border-slate-600 font-semibold text-orange-400 text-sm">
                        {total ? total + 90 : '-'}
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 text-center border-r border-slate-600 font-semibold text-white text-sm"></td>
                  <td className="px-3 py-2 text-center border-r border-slate-600 font-semibold text-white text-sm"></td>
                  <td className="px-3 py-2 text-center font-semibold text-orange-400 text-sm"></td>
                </tr>                        
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Score Edit Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="sm:max-w-xl bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Edit Score
            </DialogTitle>
          </DialogHeader>
          
          {selectedCell && (
            <div className="space-y-6">
              {/* Player Navigation */}
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-lg border border-slate-600">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigatePlayer(-1)}
                  className="hover:bg-slate-700 border-slate-600 text-slate-300"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                
                <div className="text-center">
                  <h3 className="font-bold text-lg text-slate-200">
                    {event.players.find(p => p.id === selectedCell.playerId)?.name}
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">
                    Game {selectedCell.gameIndex + 1}
                  </p>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigatePlayer(1)}
                  className="hover:bg-slate-700 border-slate-600 text-slate-300"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              
              {/* Score Input - Bigger */}
              <div className="space-y-3">
                <Label htmlFor="score-input" className="text-sm font-semibold text-slate-300">Score</Label>
                <Input
                  id="score-input"
                  type="number"
                  min="0"
                  max="300"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="text-center text-5xl font-mono font-bold border-2 border-slate-600 focus:border-blue-500 focus:ring-blue-500 bg-slate-700 text-slate-200 h-20"
                  autoFocus
                />
              </div>
              
              {/* Game Selection - Improved */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-slate-300">Select Game</Label>
                <div className="flex gap-2 overflow-x-auto pb-2 game-selection-scroll" style={{
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#475569 #1e293b',
                  width: '400px'
                }}>
                  {event.players.find(p => p.id === selectedCell.playerId)?.games.map((score, index) => (
                    <Button
                      key={index}
                      variant={index === selectedCell.gameIndex ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setSelectedCell({ playerId: selectedCell.playerId, gameIndex: index });
                        setEditValue(score.toString());
                      }}
                      className={`min-w-[80px] flex-shrink-0 flex flex-col gap-1 ${
                        index === selectedCell.gameIndex 
                          ? "bg-blue-600 hover:bg-blue-700" 
                          : "hover:bg-slate-700 border-slate-600 text-slate-300"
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
              <div className="text-center p-4 bg-gradient-to-r from-green-900/30 to-blue-900/30 rounded-lg border border-slate-600">
                <Label className="text-sm text-slate-400">Series Total</Label>
                <div className="text-2xl font-mono font-bold text-green-400">
                  {showHandicap 
                    ? (event.players.find(p => p.id === selectedCell.playerId)?.hdcpTotal || 0)
                    : (event.players.find(p => p.id === selectedCell.playerId)?.scratch || 0)
                  }
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button variant="outline" onClick={handleCancelEdit} className="flex-1 hover:bg-slate-700 border-slate-600 text-slate-300">
                  Cancel
                </Button>
                <Button onClick={handleSaveScore} className="flex-1 bg-blue-600 hover:bg-blue-700">
                  Save Score
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Player Profile Modal */}
      <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
        <DialogContent className="sm:max-w-md bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Player Profile
            </DialogTitle>
          </DialogHeader>
          
          {selectedProfilePlayer && (
            <div className="space-y-6">
              {/* Player Header */}
              <div className="text-center p-4 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-lg border border-slate-600">
                <div className="w-16 h-16 bg-slate-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-white">{selectedProfilePlayer.initials}</span>
                </div>
                <h3 className="text-lg font-semibold text-white">{selectedProfilePlayer.name}</h3>
                <p className="text-sm text-slate-400">League Member</p>
              </div>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-400">{selectedProfilePlayer.average}</div>
                  <div className="text-xs text-slate-400">Average</div>
                </div>
                <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-400">{selectedProfilePlayer.handicap}</div>
                  <div className="text-xs text-slate-400">Handicap</div>
                </div>
              </div>
              
              {/* Recent Performance */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-300">Recent Games</h4>
                <div className="grid grid-cols-3 gap-2">
                  {selectedProfilePlayer.games.slice(-3).map((score, index) => (
                    <div key={index} className="text-center p-2 bg-slate-700/30 rounded">
                      <div className="text-sm font-mono text-orange-400">
                        {score || '-'}
                      </div>
                      <div className="text-xs text-slate-500">Game {selectedProfilePlayer.games.length - 2 + index}</div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Placeholder for future features */}
              <div className="text-center p-4 bg-slate-700/30 rounded-lg border border-dashed border-slate-600">
                <p className="text-sm text-slate-400">
                  Equipment, social media, and detailed stats coming soon!
                </p>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setShowProfileModal(false)} 
                  className="flex-1 hover:bg-slate-700 border-slate-600 text-slate-300"
                >
                  Close
                </Button>
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
                  View Full Profile
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Voice UI Component */}
      <VoiceUI
        onCommand={handleVoiceCommand}
        onScoreUpdate={handleVoiceScoreUpdate}
        onPlayerSelect={handleVoicePlayerSelect}
        availablePlayers={event.players.map(player => {
          console.log('🎤 Player from event:', player.name);
          return player.name;
        })}
      />
    </div>
  );
};

export default Scoresheet;