import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trophy, Medal, TrendingUp, TrendingDown, Minus, Plus, Edit3, Play, Save, X, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import Breadcrumb from '@/components/ui/breadcrumb';

interface Player {
  id: string;
  name: string;
  game1: number;
  game2: number;
  game3: number;
  series: number;
  average: number;
  rank: number;
  previousRank?: number;
}

interface Event {
  id: string;
  name: string;
  type: 'league' | 'practice' | 'tournament' | 'casual';
  status: 'live' | 'completed';
  playerCount: number;
  date: string;
  location: string;
}

const Scores: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const tableRef = useRef<HTMLTableElement>(null);
  
  const [event, setEvent] = useState<Event>({
    id: eventId || '',
    name: 'Monday Night League',
    type: 'league',
    status: 'live',
    playerCount: 24,
    date: '2025-08-20',
    location: 'Arlington Lanes'
  });

  const [players, setPlayers] = useState<Player[]>([
    {
      id: '1',
      name: 'John Smith',
      game1: 156,
      game2: 189,
      game3: 142,
      series: 487,
      average: 162.3,
      rank: 1,
      previousRank: 2
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      game1: 178,
      game2: 165,
      game3: 192,
      series: 535,
      average: 178.3,
      rank: 2,
      previousRank: 1
    },
    {
      id: '3',
      name: 'Mike Davis',
      game1: 145,
      game2: 167,
      game3: 189,
      series: 501,
      average: 167.0,
      rank: 3,
      previousRank: 3
    },
    {
      id: '4',
      name: 'Lisa Wilson',
      game1: 134,
      game2: 156,
      game3: 178,
      series: 468,
      average: 156.0,
      rank: 4,
      previousRank: 5
    },
    {
      id: '5',
      name: 'Tom Brown',
      game1: 167,
      game2: 145,
      game3: 156,
      series: 468,
      average: 156.0,
      rank: 5,
      previousRank: 4
    }
  ]);

  // Score editing state
  const [editingCell, setEditingCell] = useState<{ playerId: string; game: 'game1' | 'game2' | 'game3' } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number }>({ row: 0, col: 0 });

  // Remove real-time updates as requested
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     // Simulate score updates - DISABLED
  //   }, 5000);
  //   return () => clearInterval(interval);
  // }, []);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Trophy className="h-4 w-4 text-yellow-500" />;
      case 2: return <Medal className="h-4 w-4 text-gray-400" />;
      case 3: return <Medal className="h-4 w-4 text-amber-600" />;
      default: return <span className="text-sm font-medium">{rank}</span>;
    }
  };

  const getRankChange = (player: Player) => {
    if (!player.previousRank) return null;
    if (player.rank < player.previousRank) {
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    } else if (player.rank > player.previousRank) {
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    }
    return <Minus className="h-4 w-4 text-gray-400" />;
  };

  const handleCellClick = (playerId: string, game: 'game1' | 'game2' | 'game3', currentValue: number) => {
    setEditingCell({ playerId, game });
    setEditValue(currentValue.toString());
    setShowEditModal(true);
  };

  const handleSaveScore = () => {
    if (!editingCell) return;
    
    const newValue = parseInt(editValue) || 0;
    if (newValue < 0 || newValue > 300) return;

    setPlayers(prevPlayers => {
      const updatedPlayers = prevPlayers.map(player => {
        if (player.id === editingCell.playerId) {
          const updatedPlayer = { ...player, [editingCell.game]: newValue };
          const series = updatedPlayer.game1 + updatedPlayer.game2 + updatedPlayer.game3;
          const average = Math.round((series / 3) * 10) / 10;
          return { ...updatedPlayer, series, average };
        }
        return player;
      });

      // Re-sort by series and update ranks
      return updatedPlayers
        .sort((a, b) => b.series - a.series)
        .map((player, index) => ({ ...player, rank: index + 1 }));
    });

    setShowEditModal(false);
    setEditingCell(null);
    setEditValue('');
  };

  const handleCancelEdit = () => {
    setShowEditModal(false);
    setEditingCell(null);
    setEditValue('');
  };

  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (!tableRef.current) return;

    const rows = players.length;
    const cols = 3; // game1, game2, game3

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        setSelectedCell(prev => ({
          row: Math.max(0, prev.row - 1),
          col: prev.col
        }));
        break;
      case 'ArrowDown':
        e.preventDefault();
        setSelectedCell(prev => ({
          row: Math.min(rows - 1, prev.row + 1),
          col: prev.col
        }));
        break;
      case 'ArrowLeft':
        e.preventDefault();
        setSelectedCell(prev => ({
          row: prev.row,
          col: Math.max(0, prev.col - 1)
        }));
        break;
      case 'ArrowRight':
        e.preventDefault();
        setSelectedCell(prev => ({
          row: prev.row,
          col: Math.min(cols - 1, prev.col + 1)
        }));
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        const player = players[selectedCell.row];
        const game = ['game1', 'game2', 'game3'][selectedCell.col] as 'game1' | 'game2' | 'game3';
        handleCellClick(player.id, game, player[game]);
        break;
    }
  };

  const getGameDisplay = (value: number) => {
    return value === 0 ? '---' : value.toString();
  };

  const getCellClassName = (rowIndex: number, colIndex: number, value: number) => {
    const isSelected = selectedCell.row === rowIndex && selectedCell.col === colIndex;
    const baseClass = "p-3 text-center font-mono cursor-pointer transition-all duration-200";
    const selectedClass = isSelected ? "bg-primary text-primary-foreground ring-2 ring-primary" : "";
    const emptyClass = value === 0 ? "text-muted-foreground" : "";
    
    return `${baseClass} ${selectedClass} ${emptyClass}`;
  };

  return (
    <div className="container mx-auto p-6 space-y-6" onKeyDown={handleKeyNavigation} tabIndex={0}>
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: "Play!", href: "/play", icon: <Play className="h-4 w-4" /> },
          { label: event.name }
        ]}
        className="mb-4"
      />

      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">Scores - {event.name}</h1>
            <Badge variant="destructive" className="animate-pulse">LIVE</Badge>
          </div>
          <p className="text-muted-foreground">
            {event.location} • {new Date(event.date).toLocaleDateString()} • {event.playerCount} players
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate(`/entry/${eventId}`)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Player
          </Button>
        </div>
      </div>

      {/* Live Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Players</p>
                <p className="text-2xl font-bold">{players.length}</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-semibold">{players.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Highest Series</p>
                <p className="text-2xl font-bold">{Math.max(...players.map(p => p.series))}</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <Trophy className="h-4 w-4 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average Score</p>
                <p className="text-2xl font-bold">
                  {Math.round(players.reduce((sum, p) => sum + p.average, 0) / players.length)}
                </p>
              </div>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 font-semibold">Ø</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Games Completed</p>
                <p className="text-2xl font-bold">
                  {players.filter(p => p.game1 > 0 && p.game2 > 0 && p.game3 > 0).length}
                </p>
              </div>
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 font-semibold">✓</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-blue-800">
            <div className="flex gap-1">
              <ArrowUp className="h-4 w-4" />
              <ArrowDown className="h-4 w-4" />
              <ArrowLeft className="h-4 w-4" />
              <ArrowRight className="h-4 w-4" />
            </div>
            <span className="text-sm font-medium">Use arrow keys to navigate • Press Enter or Space to edit scores</span>
          </div>
        </CardContent>
      </Card>

      {/* Scores Table */}
      <Card>
        <CardHeader>
          <CardTitle>Live Scores</CardTitle>
          <CardDescription>Click any score to edit • Use arrow keys for quick navigation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table ref={tableRef} className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-medium">Rank</th>
                  <th className="text-left p-3 font-medium">Player</th>
                  <th className="text-center p-3 font-medium">Game 1</th>
                  <th className="text-center p-3 font-medium">Game 2</th>
                  <th className="text-center p-3 font-medium">Game 3</th>
                  <th className="text-center p-3 font-medium">Series</th>
                  <th className="text-center p-3 font-medium">Average</th>
                </tr>
              </thead>
              <tbody>
                {players.map((player, rowIndex) => (
                  <tr key={player.id} className="border-b hover:bg-muted/50 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {getRankIcon(player.rank)}
                        {getRankChange(player)}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {player.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{player.name}</span>
                      </div>
                    </td>
                    <td 
                      className={getCellClassName(rowIndex, 0, player.game1)}
                      onClick={() => handleCellClick(player.id, 'game1', player.game1)}
                    >
                      {getGameDisplay(player.game1)}
                    </td>
                    <td 
                      className={getCellClassName(rowIndex, 1, player.game2)}
                      onClick={() => handleCellClick(player.id, 'game2', player.game2)}
                    >
                      {getGameDisplay(player.game2)}
                    </td>
                    <td 
                      className={getCellClassName(rowIndex, 2, player.game3)}
                      onClick={() => handleCellClick(player.id, 'game3', player.game3)}
                    >
                      {getGameDisplay(player.game3)}
                    </td>
                    <td className="p-3 text-center">
                      <span className="font-mono font-bold text-lg">
                        {player.series}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className="font-mono text-sm">
                        {player.average}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="flex justify-center gap-4">
        <Button onClick={() => navigate(`/entry/${eventId}`)}>
          <Plus className="h-4 w-4 mr-2" />
          Add New Player
        </Button>
      </div>

      {/* Score Edit Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Score</DialogTitle>
            <DialogDescription>
              {editingCell && (
                <>
                  Update score for {players.find(p => p.id === editingCell.playerId)?.name} - 
                  Game {editingCell.game === 'game1' ? '1' : editingCell.game === 'game2' ? '2' : '3'}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="score-input">Score (0-300)</Label>
              <Input
                id="score-input"
                type="number"
                min="0"
                max="300"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                placeholder="Enter score"
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={handleCancelEdit}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSaveScore}>
                <Save className="h-4 w-4 mr-2" />
                Save Score
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Scores;