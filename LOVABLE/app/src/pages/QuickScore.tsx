import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Plus, Minus, Save, Users, Target, Calendar, Play, Pause, Square, Edit3, Trash2 } from 'lucide-react';
import { getEventTypesForPage } from '@/utils/eventTypes';
import { UnifiedEvent, Player, createQuickScoreEvent } from '@/types/unifiedEvent';
import { setEventOwner, computeEventPermissions } from '@/utils/eventPermissions';
import { useAuth } from '@/contexts/AuthContext';

// Use UnifiedEvent as the main type for Quick Game sessions
type ScoringSession = UnifiedEvent;

const QuickScore: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<ScoringSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ScoringSession | null>(null);
  const [showNewSessionForm, setShowNewSessionForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'unlinked' | 'linked'>('active');

  // Get event types for Play page (Casual, Practice)
  const playEventTypes = getEventTypesForPage('play');

  // Helper function to get display type from unified event type
  const getDisplayType = (eventType: string) => {
    switch (eventType) {
      case 'quick-game': return 'casual';
      case 'league': return 'league';
      case 'practice': return 'practice';
      case 'tournament': return 'tournament';
      case 'casual': return 'casual';
      default: return 'casual';
    }
  };

  // Load sessions from localStorage on component mount
  useEffect(() => {
    const savedSessions = localStorage.getItem('scoringSessions');
    if (savedSessions) {
      const rawSessions = JSON.parse(savedSessions);
      // Convert old format sessions to unified format
      const unifiedSessions = rawSessions.map((session: any) => {
        // Check if it's already in unified format
        if (session.eventType) {
          // Compute permissions for existing sessions
          return computeEventPermissions(session, user?.id || 'anonymous-user');
        }
        // Convert old format to unified
        const unifiedSession = createQuickScoreEvent(session);
        return computeEventPermissions(unifiedSession, user?.id || 'anonymous-user');
      });
      setSessions(unifiedSessions);
    }
  }, [user?.id]);

  // Save sessions to localStorage whenever sessions change
  useEffect(() => {
    localStorage.setItem('scoringSessions', JSON.stringify(sessions));
  }, [sessions]);

  // Session management functions
  const createNewSession = (name: string, type: string, maxGames: number) => {
    // Create a raw session object that matches the old format
    const rawSession = {
      id: `quick-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      type,
      status: 'active' as const,
      players: [],
      currentGame: 1,
      maxGames,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Convert to unified format
    const newSession = createQuickScoreEvent(rawSession);
    
    // Set the current user as the owner
    const userId = user?.id || 'anonymous-user';
    const userName = user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : 'Anonymous User';
    const sessionWithOwner = setEventOwner(newSession, userId, userName);
    
    // Compute permissions for the current user
    const sessionWithPermissions = computeEventPermissions(sessionWithOwner, user?.id);
    
    console.log('QuickScore Debug - Creating new session:', {
      userId: user?.id,
      eventId: sessionWithPermissions.id,
      eventOwnerId: sessionWithPermissions.ownerId,
      isOwner: sessionWithPermissions.isOwner,
      isAdmin: sessionWithPermissions.isAdmin,
      canEdit: sessionWithPermissions.canEdit,
      canDelete: sessionWithPermissions.canDelete
    });
    
    // Add default player "You"
    sessionWithPermissions.players = [
      {
        id: 'you',
        name: 'You',
        scores: [],
        total: 0,
        average: 0,
        isMember: true
      }
    ];
    
    setSessions([...sessions, sessionWithPermissions]);
    setCurrentSession(sessionWithPermissions);
    setShowNewSessionForm(false);
  };

  const startSession = (session: ScoringSession) => {
    setCurrentSession(session);
    setActiveTab('active');
  };

  const pauseSession = () => {
    if (currentSession) {
      updateSession({ ...currentSession, status: 'paused' });
      setCurrentSession(null);
    }
  };

  const completeSession = () => {
    if (currentSession) {
      updateSession({ ...currentSession, status: 'completed' });
      setCurrentSession(null);
    }
  };

  const updateSession = (updatedSession: ScoringSession) => {
    setSessions(sessions.map(s => 
      s.id === updatedSession.id ? { ...updatedSession, updatedAt: new Date().toISOString() } : s
    ));
    if (currentSession?.id === updatedSession.id) {
      setCurrentSession(updatedSession);
    }
  };

  const deleteSession = (sessionId: string) => {
    setSessions(sessions.filter(s => s.id !== sessionId));
    if (currentSession?.id === sessionId) {
      setCurrentSession(null);
    }
  };

  // Player management functions
  const addPlayer = () => {
    if (!currentSession) return;
    
    const newPlayer: Player = {
      id: `player-${Date.now()}`,
      name: `Player ${currentSession.players.length + 1}`,
      scores: [],
      total: 0,
      average: 0
    };
    
    const updatedSession = {
      ...currentSession,
      players: [...currentSession.players, newPlayer]
    };
    updateSession(updatedSession);
  };

  const removePlayer = (playerId: string) => {
    if (!currentSession) return;
    
    const updatedSession = {
      ...currentSession,
      players: currentSession.players.filter(p => p.id !== playerId)
    };
    updateSession(updatedSession);
  };

  const updatePlayerName = (playerId: string, name: string) => {
    if (!currentSession) return;
    
    const updatedSession = {
      ...currentSession,
      players: currentSession.players.map(p => 
        p.id === playerId ? { ...p, name } : p
      )
    };
    updateSession(updatedSession);
  };

  const addScore = (playerId: string, score: number) => {
    if (!currentSession) return;
    
    const updatedSession = {
      ...currentSession,
      players: currentSession.players.map(p => {
        if (p.id === playerId) {
          const newScores = [...p.scores, score];
          const total = newScores.reduce((sum, s) => sum + s, 0);
          const average = newScores.length > 0 ? total / newScores.length : 0;
          return { ...p, scores: newScores, total, average };
        }
        return p;
      })
    };
    updateSession(updatedSession);
  };

  const removeLastScore = (playerId: string) => {
    if (!currentSession) return;
    
    const updatedSession = {
      ...currentSession,
      players: currentSession.players.map(p => {
        if (p.id === playerId && p.scores.length > 0) {
          const newScores = p.scores.slice(0, -1);
          const total = newScores.reduce((sum, s) => sum + s, 0);
          const average = newScores.length > 0 ? total / newScores.length : 0;
          return { ...p, scores: newScores, total, average };
        }
        return p;
      })
    };
    updateSession(updatedSession);
  };

  // Filter sessions by type
  const getFilteredSessions = () => {
    switch (activeTab) {
      case 'active':
        return sessions.filter(s => s.status === 'active');
      case 'unlinked':
        return sessions.filter(s => !s.linkedEventId);
      case 'linked':
        return sessions.filter(s => s.linkedEventId);
      default:
        return sessions;
    }
  };

  const getSessionTypeInfo = (type: string) => {
    return playEventTypes.find(t => t.id.toString() === type);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/play')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Play
        </Button>
        
        <h1 className="text-3xl font-bold mb-2">Quick Score</h1>
        <p className="text-muted-foreground">Start scoring immediately - organize later!</p>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">Active Sessions</TabsTrigger>
          <TabsTrigger value="unlinked">Unlinked Sessions</TabsTrigger>
          <TabsTrigger value="linked">Linked Sessions</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Active Sessions</h2>
            <Button onClick={() => setShowNewSessionForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Session
            </Button>
          </div>
          
          {getFilteredSessions().length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Active Sessions</h3>
                <p className="text-muted-foreground mb-4">
                  Start a new scoring session to begin tracking scores
                </p>
                <Button onClick={() => setShowNewSessionForm(true)}>
                  Create New Session
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getFilteredSessions().map((session) => (
                <Card key={session.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getSessionTypeInfo(getDisplayType(session.eventType))?.icon}</span>
                        <div>
                          <CardTitle className="text-lg">{session.name}</CardTitle>
                          <CardDescription>{getSessionTypeInfo(getDisplayType(session.eventType))?.name}</CardDescription>
                        </div>
                      </div>
                      <Badge variant={session.status === 'active' ? 'default' : 'secondary'}>
                        {session.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex justify-between">
                        <span>Players:</span>
                        <span>{session.players.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Games:</span>
                        <span>{session.currentGame}/{session.maxGames}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Created:</span>
                        <span>{new Date(session.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button 
                        size="sm" 
                        onClick={() => startSession(session)}
                        className="flex-1"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        {currentSession?.id === session.id ? 'Continue' : 'Start'}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => deleteSession(session.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="unlinked" className="space-y-4">
          <h2 className="text-xl font-semibold">Unlinked Sessions</h2>
          <p className="text-muted-foreground">Sessions not yet connected to events</p>
          
          {getFilteredSessions().length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Unlinked Sessions</h3>
                <p className="text-muted-foreground">
                  All your sessions are connected to events
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getFilteredSessions().map((session) => (
                <Card key={session.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getSessionTypeInfo(getDisplayType(session.eventType))?.icon}</span>
                        <div>
                          <CardTitle className="text-lg">{session.name}</CardTitle>
                          <CardDescription>{getSessionTypeInfo(getDisplayType(session.eventType))?.name}</CardDescription>
                        </div>
                      </div>
                      <Badge variant="outline">Unlinked</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex justify-between">
                        <span>Players:</span>
                        <span>{session.players.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status:</span>
                        <span className="capitalize">{session.status}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Updated:</span>
                        <span>{new Date(session.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button 
                        size="sm" 
                        onClick={() => startSession(session)}
                        className="flex-1"
                      >
                        <Edit3 className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => deleteSession(session.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="linked" className="space-y-4">
          <h2 className="text-xl font-semibold">Linked Sessions</h2>
          <p className="text-muted-foreground">Sessions connected to events</p>
          
          {getFilteredSessions().length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Linked Sessions</h3>
                <p className="text-muted-foreground">
                  Link your sessions to events to see them here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getFilteredSessions().map((session) => (
                <Card key={session.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getSessionTypeInfo(getDisplayType(session.eventType))?.icon}</span>
                        <div>
                          <CardTitle className="text-lg">{session.name}</CardTitle>
                          <CardDescription>{session.linkedEventName}</CardDescription>
                        </div>
                      </div>
                      <Badge variant="default">Linked</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex justify-between">
                        <span>Players:</span>
                        <span>{session.players.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status:</span>
                        <span className="capitalize">{session.status}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Event:</span>
                        <span className="truncate">{session.linkedEventName}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button 
                        size="sm" 
                        onClick={() => startSession(session)}
                        className="flex-1"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* New Session Form Modal */}
      {showNewSessionForm && (
        <NewSessionForm 
          onClose={() => setShowNewSessionForm(false)}
          onCreate={createNewSession}
          eventTypes={playEventTypes}
        />
      )}

      {/* Active Session Scoring Interface */}
      {currentSession && (
        <ActiveSessionInterface 
          session={currentSession}
          onUpdate={updateSession}
          onPause={pauseSession}
          onComplete={completeSession}
          onAddPlayer={addPlayer}
          onRemovePlayer={removePlayer}
          onUpdatePlayerName={updatePlayerName}
          onAddScore={addScore}
          onRemoveLastScore={removeLastScore}
        />
      )}
    </div>
  );
};

// New Session Form Component
const NewSessionForm: React.FC<{
  onClose: () => void;
  onCreate: (name: string, type: string, maxGames: number) => void;
  eventTypes: any[];
}> = ({ onClose, onCreate, eventTypes }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [maxGames, setMaxGames] = useState(3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && type) {
      onCreate(name, type, maxGames);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <CardHeader>
          <CardTitle>Create New Session</CardTitle>
          <CardDescription>Set up a new scoring session</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Session Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Tuesday Night Practice"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label>Session Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {eventTypes.map((eventType) => (
                    <SelectItem key={eventType.id} value={eventType.id.toString()}>
                      <span className="mr-2">{eventType.icon}</span>
                      {eventType.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Max Games</Label>
              <Select value={maxGames.toString()} onValueChange={(v) => setMaxGames(parseInt(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Game</SelectItem>
                  <SelectItem value="3">3 Games</SelectItem>
                  <SelectItem value="5">5 Games</SelectItem>
                  <SelectItem value="10">10 Games</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={!name || !type}>
                Create Session
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

// Active Session Interface Component
const ActiveSessionInterface: React.FC<{
  session: ScoringSession;
  onUpdate: (session: ScoringSession) => void;
  onPause: () => void;
  onComplete: () => void;
  onAddPlayer: () => void;
  onRemovePlayer: (playerId: string) => void;
  onUpdatePlayerName: (playerId: string, name: string) => void;
  onAddScore: (playerId: string, score: number) => void;
  onRemoveLastScore: (playerId: string) => void;
}> = ({ 
  session, 
  onUpdate, 
  onPause, 
  onComplete, 
  onAddPlayer, 
  onRemovePlayer, 
  onUpdatePlayerName, 
  onAddScore, 
  onRemoveLastScore 
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                {session.name}
              </CardTitle>
              <CardDescription>
                Game {session.currentGame} of {session.maxGames}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onPause}>
                <Pause className="h-4 w-4 mr-2" />
                Pause
              </Button>
              <Button variant="outline" onClick={onComplete}>
                <Square className="h-4 w-4 mr-2" />
                Complete
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Players & Scoring</h3>
              <Button onClick={onAddPlayer} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Player
              </Button>
            </div>

            {session.players.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No players added yet</p>
                <p className="text-sm">Click "Add Player" to get started</p>
              </div>
            ) : (
              <div className="space-y-4">
                {session.players.map((player) => (
                  <div key={player.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Input
                          value={player.name}
                          onChange={(e) => onUpdatePlayerName(player.id, e.target.value)}
                          className="font-medium"
                        />
                        <Badge variant="outline">
                          {player.scores.length} games
                        </Badge>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onRemovePlayer(player.id)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <Label className="text-xs text-muted-foreground">Total</Label>
                        <div className="text-2xl font-bold">{player.total}</div>
                      </div>
                      <div className="text-center">
                        <Label className="text-xs text-muted-foreground">Average</Label>
                        <div className="text-2xl font-bold">{player.average.toFixed(1)}</div>
                      </div>
                      <div className="text-center">
                        <Label className="text-xs text-muted-foreground">Last Score</Label>
                        <div className="text-2xl font-bold">
                          {player.scores.length > 0 ? player.scores[player.scores.length - 1] : '-'}
                        </div>
                      </div>
                      <div className="text-center">
                        <Label className="text-xs text-muted-foreground">High Game</Label>
                        <div className="text-2xl font-bold">
                          {player.scores.length > 0 ? Math.max(...player.scores) : '-'}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        onClick={() => onAddScore(player.id, 100)}
                      >
                        100
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onAddScore(player.id, 150)}
                      >
                        150
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onAddScore(player.id, 200)}
                      >
                        200
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onAddScore(player.id, 250)}
                      >
                        250
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onAddScore(player.id, 300)}
                      >
                        300
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onRemoveLastScore(player.id)}
                      >
                        Undo
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default QuickScore;
