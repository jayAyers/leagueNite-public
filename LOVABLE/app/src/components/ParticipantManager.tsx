import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  UserPlus, 
  UserMinus, 
  Edit3, 
  Save, 
  X, 
  Calculator,
  User,
  Target,
  AlertCircle
} from 'lucide-react';
import { Player } from '@/types/unifiedEvent';
import { 
  calculatePlayerHandicap, 
  isMember, 
  DEFAULT_HANDICAP_CONFIG 
} from '@/utils/handicapCalculations';

interface ParticipantManagerProps {
  players: Player[];
  onPlayersUpdate: (players: Player[]) => void;
  isHandicapMatch: boolean;
  isAdmin: boolean;
  className?: string;
}

const ParticipantManager: React.FC<ParticipantManagerProps> = ({
  players,
  onPlayersUpdate,
  isHandicapMatch,
  isAdmin,
  className = ""
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [newPlayer, setNewPlayer] = useState({
    name: '',
    email: '',
    phone: '',
    baseAverage: 0,
    handicap: 0,
    isMember: false
  });

  // Calculate handicap when base average changes
  useEffect(() => {
    if (newPlayer.baseAverage > 0) {
      const handicapData = calculatePlayerHandicap({
        baseAverage: newPlayer.baseAverage,
        isMember: newPlayer.isMember
      });
      setNewPlayer(prev => ({
        ...prev,
        handicap: handicapData.handicap
      }));
    }
  }, [newPlayer.baseAverage, newPlayer.isMember]);

  const handleAddPlayer = () => {
    if (!newPlayer.name.trim()) return;

    const player: Player = {
      id: `player-${Date.now()}`,
      name: newPlayer.name.trim(),
      email: newPlayer.email.trim() || undefined,
      phone: newPlayer.phone.trim() || undefined,
      scores: [],
      total: 0,
      average: 0,
      baseAverage: newPlayer.baseAverage || undefined,
      handicap: isHandicapMatch ? newPlayer.handicap : undefined,
      isMember: newPlayer.isMember,
      isHandicapCalculated: isHandicapMatch,
      handicapSource: isHandicapMatch ? getHandicapSource(newPlayer) : undefined,
      participantType: 1
    };

    onPlayersUpdate([...players, player]);
    setNewPlayer({
      name: '',
      email: '',
      phone: '',
      baseAverage: 0,
      handicap: 0,
      isMember: false
    });
  };

  const handleEditPlayer = (player: Player) => {
    setEditingPlayer(player);
    setNewPlayer({
      name: player.name,
      email: player.email || '',
      phone: player.phone || '',
      baseAverage: player.baseAverage || 0,
      handicap: player.handicap || 0,
      isMember: player.isMember || false
    });
  };

  const handleUpdatePlayer = () => {
    if (!editingPlayer) return;

    const updatedPlayer: Player = {
      ...editingPlayer,
      name: newPlayer.name.trim(),
      email: newPlayer.email.trim() || undefined,
      phone: newPlayer.phone.trim() || undefined,
      baseAverage: newPlayer.baseAverage || undefined,
      handicap: isHandicapMatch ? newPlayer.handicap : undefined,
      isMember: newPlayer.isMember,
      isHandicapCalculated: isHandicapMatch,
      handicapSource: isHandicapMatch ? getHandicapSource(newPlayer) : undefined
    };

    onPlayersUpdate(players.map(p => p.id === editingPlayer.id ? updatedPlayer : p));
    setEditingPlayer(null);
    setNewPlayer({
      name: '',
      email: '',
      phone: '',
      baseAverage: 0,
      handicap: 0,
      isMember: false
    });
  };

  const handleRemovePlayer = (playerId: string) => {
    onPlayersUpdate(players.filter(p => p.id !== playerId));
  };

  const getHandicapSource = (player: any): 'member' | 'manual' | 'calculated' => {
    if (player.isMember && player.baseAverage > 0) return 'member';
    if (player.handicap > 0 && !player.isMember) return 'manual';
    return 'calculated';
  };

  const getHandicapBadgeColor = (source: string) => {
    switch (source) {
      case 'member': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'manual': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'calculated': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!isAdmin) return null;

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)} 
        variant="outline" 
        size="sm" 
        className={`gap-2 ${className}`}
      >
        <UserPlus className="w-4 h-4" />
        Manage Participants ({players.length})
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              {editingPlayer ? 'Edit Participant' : 'Add Participant'}
            </DialogTitle>
            <DialogDescription>
              {isHandicapMatch 
                ? 'Add participants with handicap information for handicap match'
                : 'Add participants for scratch match'
              }
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Participant Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="player-name">Name *</Label>
                <Input
                  id="player-name"
                  value={newPlayer.name}
                  onChange={(e) => setNewPlayer(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter player name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="player-email">Email</Label>
                <Input
                  id="player-email"
                  type="email"
                  value={newPlayer.email}
                  onChange={(e) => setNewPlayer(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Enter email address"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="player-phone">Phone</Label>
                <Input
                  id="player-phone"
                  value={newPlayer.phone}
                  onChange={(e) => setNewPlayer(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="is-member">Member Status</Label>
                <Select
                  value={newPlayer.isMember ? 'member' : 'non-member'}
                  onValueChange={(value) => setNewPlayer(prev => ({ 
                    ...prev, 
                    isMember: value === 'member' 
                  }))}
                >
                  <SelectTrigger id="is-member">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member">Member</SelectItem>
                    <SelectItem value="non-member">Non-Member</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {isHandicapMatch && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="base-average">Base Average</Label>
                    <Input
                      id="base-average"
                      type="number"
                      min="0"
                      max="300"
                      value={newPlayer.baseAverage}
                      onChange={(e) => setNewPlayer(prev => ({ 
                        ...prev, 
                        baseAverage: parseInt(e.target.value) || 0 
                      }))}
                      placeholder="Enter base average"
                    />
                    <p className="text-xs text-muted-foreground">
                      {newPlayer.isMember 
                        ? 'Member\'s established average'
                        : 'Current average for handicap calculation'
                      }
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="handicap">Handicap</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="handicap"
                        type="number"
                        min="0"
                        max="100"
                        value={newPlayer.handicap}
                        onChange={(e) => setNewPlayer(prev => ({ 
                          ...prev, 
                          handicap: parseInt(e.target.value) || 0 
                        }))}
                        placeholder="Auto-calculated"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (newPlayer.baseAverage > 0) {
                            const handicapData = calculatePlayerHandicap({
                              baseAverage: newPlayer.baseAverage,
                              isMember: newPlayer.isMember
                            });
                            setNewPlayer(prev => ({ ...prev, handicap: handicapData.handicap }));
                          }
                        }}
                        className="gap-1"
                      >
                        <Calculator className="w-3 h-3" />
                        Calc
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Formula: (220 - average) × 0.9
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Current Participants */}
            <div className="space-y-4">
              <h4 className="font-medium">Current Participants ({players.length})</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {players.map((player) => (
                  <div key={player.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="font-medium">{player.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {player.email && `${player.email} • `}
                          {player.isMember ? 'Member' : 'Non-Member'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {isHandicapMatch && player.handicap !== undefined && (
                        <Badge className={getHandicapBadgeColor(player.handicapSource || 'calculated')}>
                          HDCP: {player.handicap}
                        </Badge>
                      )}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditPlayer(player)}
                        className="gap-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemovePlayer(player.id)}
                        className="gap-1 text-red-600 hover:text-red-700"
                      >
                        <UserMinus className="w-3 h-3" />
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Close
            </Button>
            <Button 
              onClick={editingPlayer ? handleUpdatePlayer : handleAddPlayer}
              disabled={!newPlayer.name.trim()}
              className="gap-2"
            >
              <Save className="w-4 h-4" />
              {editingPlayer ? 'Update Participant' : 'Add Participant'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ParticipantManager;

